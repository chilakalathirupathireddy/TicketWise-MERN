import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, X, Loader2 } from 'lucide-react';
import api, { errMsg } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { PageHeader, Spinner, ErrorState, EmptyState, Pagination, Badge, ConfirmDialog, Field } from '../components/ui.jsx';
import { fmtDate } from '../utils/format.js';

export default function Team() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [q, setQ] = useState(''); const [debounced, setDebounced] = useState('');
  const [role, setRole] = useState(''); const [page, setPage] = useState(1);
  const [data, setData] = useState(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false); const [toggle, setToggle] = useState(null);

  useEffect(() => { const t = setTimeout(() => { setDebounced(q); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);
  const load = useCallback(() => {
    setLoading(true);
    api.get('/admin/users', { params: { search: debounced || undefined, role: role || undefined, page, limit: 10 } }).then((r) => { setData(r.data); setError(''); }).catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  }, [debounced, role, page]);
  useEffect(load, [load]);

  const update = async (u, body, msg) => { try { await api.put(`/admin/users/${u.id}`, body); toast.success(msg); load(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <>
      <PageHeader title="Team Management" subtitle="Manage customers, support agents and administrators." actions={<button className="btn-primary" onClick={() => setCreating(true)}><Plus size={16} />Add user</button>} />
      <div className="card overflow-hidden">
        <div className="flex flex-wrap gap-2 border-b border-line p-4">
          <div className="relative min-w-[200px] flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input className="input pl-9" placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search users" /></div>
          <select className="input w-auto" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} aria-label="Role"><option value="">All roles</option><option value="customer">Customers</option><option value="agent">Agents</option><option value="admin">Admins</option></select>
        </div>
        {loading && !data ? <Spinner /> : error ? <ErrorState message={error} onRetry={load} /> : data.users.length === 0 ? <EmptyState title="No users found" text="Try a different search or filter." /> : (
          <>
            <div className="overflow-x-auto"><table className="w-full min-w-[640px]">
              <thead className="border-b border-line bg-slate-50/70"><tr><th className="th">User</th><th className="th">Role</th><th className="th">Status</th><th className="th">Joined</th><th className="th text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-line">{data.users.map((u) => {
                const self = u.id === me.id;
                return (
                  <tr key={u.id}>
                    <td className="td"><span className="font-medium">{u.name}</span>{self && <span className="ml-2 text-xs text-muted">(you)</span>}<div className="text-xs text-muted">{u.email}</div></td>
                    <td className="td"><select className="input w-32 py-1.5" disabled={self} value={u.role} onChange={(e) => update(u, { role: e.target.value }, `${u.name} is now ${e.target.value}`)} aria-label={`Role for ${u.name}`}><option value="customer">customer</option><option value="agent">agent</option><option value="admin">admin</option></select></td>
                    <td className="td">{u.isActive ? <Badge value="Resolved" className="!normal-case">Active</Badge> : <Badge value="Closed">Inactive</Badge>}</td>
                    <td className="td text-muted">{fmtDate(u.createdAt)}</td>
                    <td className="td text-right"><button className="btn-secondary py-1.5 text-xs" disabled={self} onClick={() => setToggle(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</button></td>
                  </tr>);
              })}</tbody></table></div>
            <Pagination pagination={data.pagination} onPage={setPage} />
          </>)}
      </div>
      {creating && <CreateUser onClose={() => setCreating(false)} onCreated={() => { setCreating(false); load(); }} />}
      <ConfirmDialog open={!!toggle} title={toggle?.isActive ? 'Deactivate this user?' : 'Activate this user?'} danger={toggle?.isActive} confirmLabel={toggle?.isActive ? 'Deactivate' : 'Activate'}
        message={toggle?.isActive ? `${toggle?.name} will be signed out and unable to log in. Any tickets assigned to them become unassigned.` : `${toggle?.name} will be able to log in again.`}
        onCancel={() => setToggle(null)} onConfirm={async () => { await update(toggle, { isActive: !toggle.isActive }, `${toggle.name} ${toggle.isActive ? 'deactivated' : 'activated'}`); setToggle(null); }} />
    </>
  );
}

function CreateUser({ onClose, onCreated }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'agent' });
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try { await api.post('/admin/users', form); toast.success(`${form.name} added`); onCreated(); } catch (err) { setError(errMsg(err)); setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-primary/50 p-4" onClick={onClose}>
      <form onSubmit={submit} role="dialog" aria-modal="true" aria-label="Add user" className="card w-full max-w-md space-y-4 p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">Add user</h2><button type="button" onClick={onClose} aria-label="Close" className="text-muted hover:text-ink"><X size={18} /></button></div>
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <Field label="Full name"><input className="input" required minLength={2} value={form.name} onChange={set('name')} /></Field>
        <Field label="Email"><input className="input" type="email" required value={form.email} onChange={set('email')} /></Field>
        <Field label="Temporary password"><input className="input" type="password" required minLength={8} value={form.password} onChange={set('password')} /></Field>
        <Field label="Role"><select className="input" value={form.role} onChange={set('role')}><option value="agent">Support agent</option><option value="admin">Admin</option><option value="customer">Customer</option></select></Field>
        <div className="flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />}Create user</button></div>
      </form>
    </div>
  );
}
