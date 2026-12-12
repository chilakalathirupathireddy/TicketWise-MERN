import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Send, Sparkles, Loader2, Trash2, AlertTriangle, XCircle, RefreshCw, FileText, MessageSquareText } from 'lucide-react';
import api, { errMsg } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, ModeBadge, Spinner, ErrorState, ConfirmDialog } from '../components/ui.jsx';
import { fmtDateTime, initials, STATUSES, PRIORITIES, CATEGORIES, SENTIMENTS } from '../utils/format.js';

export default function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const isStaff = user.role !== 'customer';
  const isAdmin = user.role === 'admin';

  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [dups, setDups] = useState([]);
  const [agents, setAgents] = useState([]);
  const [error, setError] = useState('');
  const [reply, setReply] = useState('');
  const [aiDraft, setAiDraft] = useState(false);
  const [sending, setSending] = useState(false);
  const [busy, setBusy] = useState({});
  const [confirm, setConfirm] = useState(null); // 'delete' | 'close'
  const endRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const [t, m] = await Promise.all([api.get(`/tickets/${id}`), api.get(`/tickets/${id}/messages`)]);
      setTicket(t.data.ticket); setMessages(m.data.messages); setError('');
      if (isStaff) api.get(`/tickets/${id}/duplicates`).then((r) => setDups(r.data.duplicates)).catch(() => {});
      if (isAdmin) api.get('/admin/users?role=agent&limit=100').then((r) => setAgents(r.data.users.filter((a) => a.isActive))).catch(() => {});
    } catch (e) { setError(errMsg(e)); }
  }, [id, isStaff, isAdmin]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [messages.length]);

  const patch = async (body, okMsg) => {
    try { const { data } = await api.put(`/tickets/${id}`, body); setTicket((t) => ({ ...t, ...data.ticket })); if (okMsg) toast.success(okMsg); return true; }
    catch (e) { toast.error(errMsg(e)); return false; }
  };
  const assign = async (agentId) => {
    try { const { data } = await api.put('/admin/assign-agent', { ticketId: id, agentId: agentId || null }); setTicket((t) => ({ ...t, ...data.ticket })); toast.success(agentId ? 'Ticket assigned' : 'Ticket unassigned'); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const send = async (e) => {
    e.preventDefault(); if (!reply.trim()) return;
    setSending(true);
    try {
      const { data } = await api.post(`/tickets/${id}/messages`, { message: reply });
      setMessages((m) => [...m, data.message]); setTicket((t) => ({ ...t, status: data.ticketStatus }));
      setReply(''); setAiDraft(false); toast.success('Reply sent');
    } catch (err) { toast.error(errMsg(err)); } finally { setSending(false); }
  };
  const ai = async (kind) => {
    setBusy((b) => ({ ...b, [kind]: true }));
    try {
      if (kind === 'analyze') { await api.post('/ai/analyze', { ticketId: id }); await load(); toast.success('Analysis refreshed'); }
      if (kind === 'summarize') { const { data } = await api.post('/ai/summarize', { ticketId: id }); setTicket((t) => ({ ...t, aiSummary: data.summary })); if (data.mode === 'demo') toast.success('Summary generated (demo mode)'); }
      if (kind === 'reply') { const { data } = await api.post('/ai/reply', { ticketId: id }); setTicket((t) => ({ ...t, suggestedReply: data.reply })); setReply(data.reply); setAiDraft(true); toast.success(data.mode === 'demo' ? 'Draft generated (demo mode). Review before sending.' : 'Draft generated. Review before sending.'); }
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy((b) => ({ ...b, [kind]: false })); }
  };
  const doConfirm = async () => {
    setBusy((b) => ({ ...b, confirm: true }));
    if (confirm === 'delete') {
      try { await api.delete(`/tickets/${id}`); toast.success('Ticket deleted'); nav('/tickets'); } catch (e) { toast.error(errMsg(e)); }
    } else if (await patch({ status: 'Closed' }, 'Ticket closed')) { setConfirm(null); }
    setBusy((b) => ({ ...b, confirm: false })); setConfirm(null);
  };

  if (error) return <div className="card"><ErrorState message={error} onRetry={load} /></div>;
  if (!ticket) return <Spinner />;
  const closed = ticket.status === 'Closed';
  const sug = ticket.ai;

  const triage = (field, options) => (
    <div key={field}>
      <label className="label capitalize">{field}</label>
      <select className="input" value={ticket[field]} onChange={(e) => patch({ [field]: e.target.value }, `${field[0].toUpperCase() + field.slice(1)} updated`)}>{options.map((o) => <option key={o}>{o}</option>)}</select>
      {sug && sug[field] !== ticket[field] && (
        <p className="mt-1 text-xs text-muted">AI suggested <strong>{sug[field]}</strong>. <button className="font-medium text-accent hover:underline" onClick={() => patch({ [field]: sug[field] }, 'AI suggestion applied')}>Apply</button></p>
      )}
    </div>
  );

  return (
    <>
      <Link to="/tickets" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink"><ArrowLeft size={16} />Back to tickets</Link>
      <div className="card mb-5 p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted"><span className="font-mono font-medium">{ticket.ticketId}</span>{ticket.isDemo && <span className="rounded bg-amber-50 px-1.5 py-0.5 text-amber-700">demo data</span>}</div>
        <h1 className="mt-1 text-xl font-semibold tracking-tight">{ticket.subject}</h1>
        <div className="mt-3 flex flex-wrap gap-2"><Badge value={ticket.status} /><Badge value={ticket.priority} /><Badge value={ticket.category} /><Badge value={ticket.sentiment} />{ticket.aiOverridden && isStaff && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">AI suggestion overridden</span>}</div>
      </div>

      {isStaff && dups.length > 0 && (
        <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4" role="alert">
          <p className="flex items-center gap-2 text-sm font-medium text-amber-800"><AlertTriangle size={16} />Possible duplicate tickets</p>
          <ul className="mt-2 space-y-1">{dups.map((d) => <li key={d.id} className="text-sm"><Link className="font-medium text-accent hover:underline" to={`/tickets/${d.id}`}>{d.ticketId}: {d.subject}</Link> <span className="text-xs text-amber-700">({d.similarity}% similar, {d.status})</span></li>)}</ul>
          <p className="mt-2 text-xs text-amber-700">For your review only. Nothing is merged or deleted automatically.</p>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section className="card" aria-label="Conversation">
            <h2 className="border-b border-line px-5 py-3.5 text-sm font-semibold">Conversation</h2>
            <ul className="max-h-[560px] space-y-4 overflow-y-auto p-5">
              {messages.map((m) => {
                const mine = m.sender?.id === user.id, staff = m.sender?.role !== 'customer';
                return (
                  <li key={m.id} className={`flex gap-3 ${mine ? 'flex-row-reverse' : ''}`}>
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${staff ? 'bg-primary text-white' : 'bg-light-blue text-accent'}`}>{initials(m.sender?.name)}</span>
                    <div className={`max-w-[85%] rounded-xl border px-4 py-3 ${staff ? 'border-blue-100 bg-light-blue' : 'border-line bg-white'}`}>
                      <p className="text-xs text-muted"><span className="font-medium text-ink">{m.sender?.name || 'Unknown'}</span> · {staff ? 'Support' : 'Customer'} · {fmtDateTime(m.createdAt)}</p>
                      <p className="mt-1 whitespace-pre-wrap text-sm">{m.message}</p>
                    </div>
                  </li>);
              })}
              <div ref={endRef} />
            </ul>
            <form onSubmit={send} className="border-t border-line p-4">
              {closed ? <p className="text-center text-sm text-muted">This ticket is closed. Create a new ticket if you need more help.</p> : (
                <>
                  {aiDraft && <p className="mb-2 flex items-center gap-1.5 text-xs text-amber-700"><Sparkles size={14} />AI-generated draft. Review and edit before sending.</p>}
                  <textarea className="input min-h-[110px]" placeholder={isStaff ? 'Write a reply to the customer…' : 'Write a reply…'} value={reply} onChange={(e) => setReply(e.target.value)} maxLength={4000} aria-label="Reply" />
                  <div className="mt-3 flex justify-end"><button className="btn-primary" disabled={sending || !reply.trim()}>{sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}Send reply</button></div>
                </>)}
            </form>
          </section>
        </div>

        <div className="space-y-5">
          <section className="card space-y-4 p-5" aria-label="Details">
            <h2 className="text-sm font-semibold">Details</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-2"><dt className="text-muted">Customer</dt><dd className="text-right font-medium">{ticket.customer?.name || '-'}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-muted">Agent</dt><dd className="text-right font-medium">{ticket.assignedAgent?.name || 'Unassigned'}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-muted">Created</dt><dd>{fmtDateTime(ticket.createdAt)}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-muted">Updated</dt><dd>{fmtDateTime(ticket.updatedAt)}</dd></div>
            </dl>
            {isStaff ? (
              <div className="space-y-3 border-t border-line pt-4">
                <div><label className="label">Status</label><select className="input" value={ticket.status} onChange={(e) => patch({ status: e.target.value }, 'Status updated')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></div>
                {triage('category', CATEGORIES)}{triage('priority', PRIORITIES)}{triage('sentiment', SENTIMENTS)}
                {isAdmin && (
                  <div><label className="label">Assigned agent</label>
                    <select className="input" value={ticket.assignedAgentId || ''} onChange={(e) => assign(e.target.value)}><option value="">Unassigned</option>{agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>)}
                {isAdmin && <button className="btn-secondary w-full text-red-600" onClick={() => setConfirm('delete')}><Trash2 size={16} />Delete ticket</button>}
              </div>
            ) : !closed && <button className="btn-secondary w-full" onClick={() => setConfirm('close')}><XCircle size={16} />Close ticket</button>}
          </section>

          {isStaff && (
            <section className="card space-y-4 p-5" aria-label="AI assistant">
              <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={16} className="text-accent" />AI assistant</h2>{sug && <ModeBadge mode={sug.mode} />}</div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted">Classification</p>
                <p className="mt-1 text-sm">{sug?.explanation || 'No analysis yet.'}</p>
                <button className="btn-secondary mt-2 py-1.5 text-xs" onClick={() => ai('analyze')} disabled={busy.analyze}>{busy.analyze ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}Re-analyze</button>
              </div>
              <div className="border-t border-line pt-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted">Summary</p>
                {ticket.aiSummary ? <p className="mt-1 whitespace-pre-wrap text-sm">{ticket.aiSummary}</p> : <p className="mt-1 text-sm text-muted">Not generated yet.</p>}
                <button className="btn-secondary mt-2 py-1.5 text-xs" onClick={() => ai('summarize')} disabled={busy.summarize}>{busy.summarize ? <Loader2 size={14} className="animate-spin" /> : <FileText size={14} />}{ticket.aiSummary ? 'Regenerate' : 'Generate summary'}</button>
              </div>
              <div className="border-t border-line pt-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted">Suggested reply</p>
                <p className="mt-1 text-sm text-muted">Fills the reply box so you can edit it before sending.</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button className="btn-primary py-1.5 text-xs" onClick={() => ai('reply')} disabled={busy.reply || closed}>{busy.reply ? <Loader2 size={14} className="animate-spin" /> : <MessageSquareText size={14} />}Generate reply</button>
                  {ticket.suggestedReply && <button className="btn-secondary py-1.5 text-xs" onClick={() => { setReply(ticket.suggestedReply); setAiDraft(true); }} disabled={closed}>Use saved draft</button>}
                </div>
              </div>
              <p className="border-t border-line pt-3 text-xs text-muted">AI output is a suggestion. You can edit or override anything.</p>
            </section>
          )}
        </div>
      </div>
      <ConfirmDialog open={!!confirm} danger={confirm === 'delete'} busy={busy.confirm} onCancel={() => setConfirm(null)} onConfirm={doConfirm}
        title={confirm === 'delete' ? 'Delete this ticket?' : 'Close this ticket?'} confirmLabel={confirm === 'delete' ? 'Delete' : 'Close ticket'}
        message={confirm === 'delete' ? 'The ticket and its conversation will be permanently removed. This cannot be undone.' : 'You will not be able to send more replies on a closed ticket.'} />
    </>
  );
}
