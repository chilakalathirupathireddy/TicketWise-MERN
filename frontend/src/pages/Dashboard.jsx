import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, FolderOpen, CheckCircle2, AlertOctagon, Plus, UserX } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Cell, PieChart, Pie, Legend } from 'recharts';
import api, { errMsg } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { StatCard, PageHeader, Spinner, ErrorState, EmptyState, DemoBanner } from '../components/ui.jsx';
import TicketTable from '../components/TicketTable.jsx';

export const PRIORITY_COLORS = { Low: '#94A3B8', Medium: '#2563EB', High: '#F97316', Critical: '#DC2626' };
export const CAT_COLORS = ['#2563EB', '#14213D', '#60A5FA', '#94A3B8'];
const axis = { fontSize: 12, fill: '#64748B' };

export const ChartCard = ({ title, children, className = '' }) => (
  <div className={`card p-5 ${className}`}><h2 className="mb-4 text-sm font-semibold">{title}</h2><div className="h-64">{children}</div></div>
);

export function useStats() {
  const [state, set] = useState({ loading: true });
  const load = () => { set({ loading: true }); api.get('/dashboard/stats').then((r) => set({ stats: r.data.stats })).catch((e) => set({ error: errMsg(e) })); };
  useEffect(load, []);
  return { ...state, reload: load };
}

export default function Dashboard() {
  const { user } = useAuth();
  const { stats, loading, error, reload } = useStats();
  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const { totals, trend, byCategory, byPriority, recent } = stats;
  const isCustomer = user.role === 'customer';
  const title = { customer: 'My Support Overview', agent: 'Agent Dashboard', admin: 'Admin Dashboard' }[user.role];

  return (
    <>
      <PageHeader title={title} subtitle={isCustomer ? 'Track your requests and see replies from our team.' : 'A live view of ticket volume and workload.'}
        actions={isCustomer && <Link to="/tickets/new" className="btn-primary"><Plus size={16} />Create ticket</Link>} />
      {stats.includesDemoData && <DemoBanner />}
      {user.role === 'admin' && stats.unassigned > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-light-blue px-4 py-3 text-sm">
          <span className="flex items-center gap-2"><UserX size={16} className="text-accent" /><strong>{stats.unassigned}</strong> open ticket{stats.unassigned > 1 ? 's are' : ' is'} not assigned to an agent.</span>
          <Link to="/tickets?unassigned=true" className="font-medium text-accent hover:underline">Review and assign</Link>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total tickets" value={totals.total} icon={Ticket} />
        <StatCard label="Open tickets" value={totals.open} icon={FolderOpen} tint="bg-amber-50 text-amber-600" hint="Open, in progress or waiting" />
        <StatCard label="Resolved tickets" value={totals.resolved} icon={CheckCircle2} tint="bg-green-50 text-green-600" />
        <StatCard label="Critical tickets" value={totals.critical} icon={AlertOctagon} tint="bg-red-50 text-red-600" hint="Critical priority, still open" />
      </div>

      {totals.total === 0 ? (
        <div className="card mt-6"><EmptyState title="No tickets yet" text={isCustomer ? 'Create your first ticket and our team will get back to you.' : 'Tickets will show up here as soon as they are submitted or assigned to you.'} action={isCustomer && <Link to="/tickets/new" className="btn-primary">Create ticket</Link>} /></div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <ChartCard title="Ticket trend (last 14 days)" className="lg:col-span-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend} margin={{ left: -20, right: 8, top: 4 }}>
                  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563EB" stopOpacity={0.25} /><stop offset="100%" stopColor="#2563EB" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} interval={1} />
                  <YAxis allowDecimals={false} tick={axis} tickLine={false} axisLine={false} />
                  <Tooltip /><Area type="monotone" dataKey="tickets" stroke="#2563EB" strokeWidth={2} fill="url(#g)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Tickets by category">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart><Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80} paddingAngle={2}>{byCategory.map((_, i) => <Cell key={i} fill={CAT_COLORS[i]} />)}</Pie><Tooltip /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} /></PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <ChartCard title="Priority distribution">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byPriority} margin={{ left: -20 }}><CartesianGrid stroke="#E2E8F0" vertical={false} /><XAxis dataKey="name" tick={axis} tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tick={axis} tickLine={false} axisLine={false} /><Tooltip cursor={{ fill: '#F1F5F9' }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>{byPriority.map((d) => <Cell key={d.name} fill={PRIORITY_COLORS[d.name]} />)}</Bar></BarChart>
              </ResponsiveContainer>
            </ChartCard>
            <div className="card overflow-hidden lg:col-span-2">
              <div className="flex items-center justify-between px-5 py-4"><h2 className="text-sm font-semibold">Recent tickets</h2><Link to="/tickets" className="text-sm font-medium text-accent hover:underline">View all</Link></div>
              <TicketTable tickets={recent} showCustomer={!isCustomer} />
            </div>
          </div>
        </>
      )}

      {user.role === 'admin' && stats.agentPerformance && (
        <div className="card mt-6 overflow-hidden">
          <div className="px-5 py-4"><h2 className="text-sm font-semibold">Team performance</h2></div>
          {stats.agentPerformance.length === 0 ? <EmptyState title="No agents yet" text="Add support agents from Team Management." /> : (
            <div className="overflow-x-auto"><table className="w-full min-w-[560px]">
              <thead className="border-y border-line bg-slate-50/70"><tr><th className="th">Agent</th><th className="th">Assigned</th><th className="th">Open</th><th className="th">Resolved</th><th className="th">Avg. resolution</th></tr></thead>
              <tbody className="divide-y divide-line">{stats.agentPerformance.map((a) => (
                <tr key={a.id}><td className="td"><span className="font-medium">{a.name}</span>{!a.isActive && <span className="ml-2 text-xs text-muted">(inactive)</span>}<div className="text-xs text-muted">{a.email}</div></td><td className="td">{a.assigned}</td><td className="td">{a.open}</td><td className="td">{a.resolved}</td><td className="td">{a.avgResolutionHours != null ? `${a.avgResolutionHours} h` : '-'}</td></tr>
              ))}</tbody></table></div>
          )}
        </div>
      )}
    </>
  );
}
