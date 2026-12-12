import { Routes, Route, Link } from 'react-router-dom';
import Layout, { ProtectedRoute } from './components/Layout.jsx';
import { Login, Register } from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Tickets from './pages/Tickets.jsx';
import CreateTicket from './pages/CreateTicket.jsx';
import TicketDetail from './pages/TicketDetail.jsx';
import AIInsights from './pages/AIInsights.jsx';
import Team from './pages/Team.jsx';
import Settings from './pages/Settings.jsx';

const NotFound = () => (
  <div className="grid min-h-[60vh] place-items-center text-center"><div><p className="text-5xl font-semibold text-accent">404</p><p className="mt-2 text-muted">That page does not exist.</p><Link to="/" className="btn-primary mt-5">Go to dashboard</Link></div></div>
);

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/tickets/:id" element={<TicketDetail />} />
          <Route path="/settings" element={<Settings />} />
          <Route element={<ProtectedRoute roles={['customer']} />}><Route path="/tickets/new" element={<CreateTicket />} /></Route>
          <Route element={<ProtectedRoute roles={['agent', 'admin']} />}><Route path="/insights" element={<AIInsights />} /></Route>
          <Route element={<ProtectedRoute roles={['admin']} />}><Route path="/team" element={<Team />} /></Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}
