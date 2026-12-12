import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import api, { errMsg } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { PageHeader, Spinner, ErrorState, EmptyState, Pagination } from '../components/ui.jsx';
import TicketTable from '../components/TicketTable.jsx';
import { STATUSES, PRIORITIES, CATEGORIES } from '../utils/format.js';

const SORTS = [['createdAt:desc', 'Newest first'], ['createdAt:asc', 'Oldest first'], ['updatedAt:desc', 'Recently updated'], ['priority:desc', 'Priority'], ['subject:asc', 'Subject A–Z']];

export default function Tickets() {
  const { user } = useAuth();
  const toast = useToast();
  const [params] = useSearchParams();
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', category: '', sort: 'createdAt:desc', unassigned: params.get('unassigned') === 'true' ? 'true' : '' });
  const [debounced, setDebounced] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [agents, setAgents] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const isAdmin = user.role === 'admin';

  useEffect(() => { const t = setTimeout(() => { setDebounced(filters.search); setPage(1); }, 350); return () => clearTimeout(t); }, [filters.search]);
  useEffect(() => { if (isAdmin) api.get('/admin/users?role=agent&limit=100').then((r) => setAgents(r.data.users.filter((a) => a.isActive))).catch(() => {}); }, [isAdmin]);

  const load = useCallback(() => {
    setLoading(true); setError('');
    const q = { ...filters, search: debounced, page, limit: 10 };
    Object.keys(q).forEach((k) => !q[k] && delete q[k]);
    api.get('/tickets', { params: q }).then((r) => setData(r.data)).catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  }, [filters.status, filters.priority, filters.category, filters.sort, filters.unassigned, debounced, page]); // eslint-disable-line
  useEffect(load, [load]);

  const set = (k) => (e) => { setFilters((f) => ({ ...f, [k]: e.target.value })); setPage(1); };
  const assign = async (t, agentId) => {
    try { await api.put('/admin/assign-agent', { ticketId: t.id, agentId: agentId || null }); toast.success(`${t.ticketId} ${agentId ? 'assigned' : 'unassigned'}`); load(); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const title = { customer: 'My Tickets', agent: 'Assigned Tickets', admin: 'All Tickets' }[user.role];
  const hasFilters = filters.search || filters.status || filters.priority || filters.category || filters.unassigned;
  const renderSelect = (k, label, options) => (
    <select key={k} className="input w-auto" value={filters[k]} onChange={set(k)} aria-label={label}><option value="">{label}</option>{options.map((o) => <option key={o}>{o}</option>)}</select>
  );

  return (
    <>
      <PageHeader title={title} subtitle={user.role === 'agent' ? 'Tickets an admin has assigned to you.' : undefined}
        actions={user.role === 'customer' && <Link to="/tickets/new" className="btn-primary"><Plus size={16} />New ticket</Link>} />
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
          <div className="relative min-w-[200px] flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input className="input pl-9" placeholder="Search by subject, ID or description" value={filters.search} onChange={set('search')} aria-label="Search tickets" /></div>
          {renderSelect('status', 'All statuses', STATUSES)}
          {renderSelect('priority', 'All priorities', PRIORITIES)}
          {renderSelect('category', 'All categories', CATEGORIES)}
          <select className="input w-auto" value={filters.sort} onChange={set('sort')} aria-label="Sort">{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          {isAdmin && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={filters.unassigned === 'true'} onChange={(e) => { setFilters((f) => ({ ...f, unassigned: e.target.checked ? 'true' : '' })); setPage(1); }} />Unassigned only</label>}
        </div>
        {loading && !data ? <Spinner /> : error ? <ErrorState message={error} onRetry={load} /> : data.tickets.length === 0 ? (
          <EmptyState title={hasFilters ? 'No tickets match your filters' : 'No tickets yet'} text={hasFilters ? 'Try clearing a filter or searching for something else.' : user.role === 'customer' ? 'Create a ticket to get help from our team.' : undefined}
            action={hasFilters ? <button className="btn-secondary" onClick={() => setFilters({ search: '', status: '', priority: '', category: '', sort: 'createdAt:desc', unassigned: '' })}>Clear filters</button> : user.role === 'customer' && <Link to="/tickets/new" className="btn-primary">Create ticket</Link>} />
        ) : (
          <div className={loading ? 'opacity-60 transition' : ''}>
            <TicketTable tickets={data.tickets} showCustomer={user.role !== 'customer'}
              renderAssign={isAdmin ? (t) => (
                <select className="input py-1.5" value={t.assignedAgentId || ''} onChange={(e) => assign(t, e.target.value)} aria-label={`Assign ${t.ticketId}`}>
                  <option value="">Unassigned</option>{agents.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>) : undefined} />
            <Pagination pagination={data.pagination} onPage={setPage} />
          </div>
        )}
      </div>
    </>
  );
}
