import { useState } from 'react';
import { NavLink, Outlet, Navigate, useLocation, Link } from 'react-router-dom';
import { LayoutDashboard, Ticket, PlusCircle, Sparkles, Users, Settings, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { Badge, Spinner } from './ui.jsx';
import { initials } from '../utils/format.js';

const NAV = {
  customer: [['/', 'Dashboard', LayoutDashboard], ['/tickets', 'My Tickets', Ticket], ['/tickets/new', 'Create Ticket', PlusCircle], ['/settings', 'Settings', Settings]],
  agent: [['/', 'Dashboard', LayoutDashboard], ['/tickets', 'Assigned Tickets', Ticket], ['/insights', 'AI Insights', Sparkles], ['/settings', 'Settings', Settings]],
  admin: [['/', 'Dashboard', LayoutDashboard], ['/tickets', 'All Tickets', Ticket], ['/insights', 'AI Insights', Sparkles], ['/team', 'Team Management', Users], ['/settings', 'Settings', Settings]],
};

export function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const sidebar = (
    <nav className="flex h-full flex-col bg-primary text-white" aria-label="Main">
      <Link to="/" className="flex items-center gap-2.5 px-6 py-5" onClick={() => setOpen(false)}>
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent"><Ticket size={18} /></span>
        <span className="text-lg font-semibold tracking-tight">TicketWise</span>
      </Link>
      <ul className="mt-2 flex-1 space-y-1 px-3">
        {NAV[user.role].map(([to, label, Icon]) => (
          <li key={to}>
            <NavLink to={to} end={to === '/' || to === '/tickets'} onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-secondary text-white' : 'text-slate-300 hover:bg-secondary/60 hover:text-white'}`}>
              <Icon size={18} />{label}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="border-t border-white/10 p-3">
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-secondary/60 hover:text-white"><LogOut size={18} />Sign out</button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-primary/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64">{sidebar}</aside>
        </div>
      )}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur sm:px-8">
        <button className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
        <div className="hidden text-sm text-muted lg:block">Welcome back, <span className="font-medium text-ink">{user.name.split(' ')[0]}</span></div>
        <div className="flex items-center gap-3">
          <Badge value={user.role} />
          <Link to="/settings" className="flex items-center gap-2" aria-label="Account settings">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-light-blue text-sm font-semibold text-accent">{initials(user.name)}</span>
            <span className="hidden text-sm font-medium sm:block">{user.name}</span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl p-4 sm:p-8"><Outlet /></main>
    </div>
  );
}
