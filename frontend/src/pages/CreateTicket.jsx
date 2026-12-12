import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Loader2, Sparkles } from 'lucide-react';
import api, { errMsg } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { PageHeader, Field, Badge } from '../components/ui.jsx';
import { CATEGORIES } from '../utils/format.js';

export default function CreateTicket() {
  const nav = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ subject: '', description: '', category: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [dups, setDups] = useState([]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Duplicate check: runs shortly after the customer stops typing. It only warns; nothing is blocked or merged.
  useEffect(() => {
    if (form.subject.trim().length < 5 || form.description.trim().length < 10) { setDups([]); return; }
    const t = setTimeout(() => api.post('/tickets/duplicates', form).then((r) => setDups(r.data.duplicates)).catch(() => setDups([])), 700);
    return () => clearTimeout(t);
  }, [form.subject, form.description]); // eslint-disable-line

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const payload = { ...form }; if (!payload.category) delete payload.category;
      const { data } = await api.post('/tickets', payload);
      toast.success(`Ticket ${data.ticket.ticketId} created`);
      nav(`/tickets/${data.ticket.id}`);
    } catch (err) { setError(errMsg(err)); setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Create ticket" subtitle="Describe your problem and our team will respond as soon as possible." />
      <form onSubmit={submit} className="card max-w-3xl space-y-5 p-6">
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <Field label="Subject"><input className="input" required minLength={5} maxLength={150} placeholder="Short summary of the problem" value={form.subject} onChange={set('subject')} /></Field>
        <Field label="Description"><textarea className="input min-h-[160px]" required minLength={10} maxLength={5000} placeholder="What happened? What did you expect? Include any error messages or order numbers." value={form.description} onChange={set('description')} /></Field>
        <Field label="Category (optional)">
          <select className="input sm:w-64" value={form.category} onChange={set('category')}><option value="">Let AI decide</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
        {dups.length > 0 && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4" role="alert">
            <p className="flex items-center gap-2 text-sm font-medium text-amber-800"><AlertTriangle size={16} />You may already have an open ticket about this</p>
            <ul className="mt-2 space-y-1.5">{dups.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-2 text-sm"><Link to={`/tickets/${d.id}`} target="_blank" className="font-medium text-accent hover:underline">{d.ticketId}: {d.subject}</Link><Badge value={d.status} /><span className="text-xs text-amber-700">{d.similarity}% similar</span></li>))}</ul>
            <p className="mt-2 text-xs text-amber-700">You can still submit a new ticket if this is a different problem.</p>
          </div>
        )}
        <p className="flex items-center gap-2 text-xs text-muted"><Sparkles size={14} />Our AI suggests a category and priority to help us respond faster. Our agents review it.</p>
        <div className="flex justify-end gap-2">
          <Link to="/tickets" className="btn-secondary">Cancel</Link>
          <button className="btn-primary" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />}Submit ticket</button>
        </div>
      </form>
    </>
  );
}
