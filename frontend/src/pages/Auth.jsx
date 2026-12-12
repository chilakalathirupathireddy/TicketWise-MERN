import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Ticket, Loader2, Sparkles, ShieldCheck, MessagesSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../services/api.js';
import { Field } from '../components/ui.jsx';

const DEMO = [['Admin', 'admin@ticketwise.demo', 'Admin@123'], ['Agent', 'agent1@ticketwise.demo', 'Agent@123'], ['Customer', 'customer1@ticketwise.demo', 'Customer@123']];

function Shell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-primary p-12 text-white lg:flex">
        <div className="flex items-center gap-2.5"><span className="grid h-10 w-10 place-items-center rounded-lg bg-accent"><Ticket size={20} /></span><span className="text-xl font-semibold">TicketWise</span></div>
        <div>
          <h2 className="max-w-md text-3xl font-semibold leading-tight">Support that understands the customer before the first reply.</h2>
          <ul className="mt-8 space-y-4 text-sm text-slate-300">
            <li className="flex gap-3"><Sparkles size={18} className="mt-0.5 text-blue-300" />AI classifies category, priority and sentiment for every ticket.</li>
            <li className="flex gap-3"><MessagesSquare size={18} className="mt-0.5 text-blue-300" />Suggested replies and summaries your agents can edit.</li>
            <li className="flex gap-3"><ShieldCheck size={18} className="mt-0.5 text-blue-300" />Agents stay in control: every AI output can be overridden.</li>
          </ul>
        </div>
        <p className="text-xs text-slate-400">AI-assisted customer support platform</p>
      </div>
      <div className="grid place-items-center p-6">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
          <p className="mt-6 text-center text-sm text-muted">{footer}</p>
        </div>
      </div>
    </div>
  );
}

function useAuthForm(action) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const { state } = useLocation();
  const submit = async (payload) => {
    setBusy(true); setError('');
    try { await action(payload); nav(state?.from || '/', { replace: true }); }
    catch (e) { setError(errMsg(e)); setBusy(false); }
  };
  return { error, busy, submit };
}

const Submit = ({ busy, children }) => <button type="submit" className="btn-primary w-full" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />}{children}</button>;
const ErrorBox = ({ message }) => message ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{message}</div> : null;

export function Login() {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const { error, busy, submit } = useAuthForm(login);
  if (user) return <Navigate to="/" replace />;
  return (
    <Shell title="Sign in" subtitle="Welcome back. Enter your details to continue." footer={<>New customer? <Link to="/register" className="font-medium text-accent hover:underline">Create an account</Link></>}>
      <form onSubmit={(e) => { e.preventDefault(); submit(form); }} className="space-y-4">
        <ErrorBox message={error} />
        <Field label="Email"><input className="input" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label="Password"><input className="input" type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
        <Submit busy={busy}>Sign in</Submit>
      </form>
      {import.meta.env.DEV && (
        <div className="mt-6 rounded-lg border border-dashed border-line p-3">
          <p className="text-xs font-medium text-muted">Demo accounts (after <code>npm run seed</code>), click to fill:</p>
          <div className="mt-2 flex flex-wrap gap-2">{DEMO.map(([l, email, password]) => <button key={l} type="button" className="btn-secondary px-2.5 py-1 text-xs" onClick={() => setForm({ email, password })}>{l}</button>)}</div>
        </div>
      )}
    </Shell>
  );
}

export function Register() {
  const { user, register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { error, busy, submit } = useAuthForm(register);
  if (user) return <Navigate to="/" replace />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <Shell title="Create your account" subtitle="Submit and track support tickets in one place." footer={<>Already registered? <Link to="/login" className="font-medium text-accent hover:underline">Sign in</Link></>}>
      <form onSubmit={(e) => { e.preventDefault(); submit(form); }} className="space-y-4">
        <ErrorBox message={error} />
        <Field label="Full name"><input className="input" required minLength={2} value={form.name} onChange={set('name')} autoComplete="name" /></Field>
        <Field label="Email"><input className="input" type="email" required value={form.email} onChange={set('email')} autoComplete="email" /></Field>
        <Field label="Password"><input className="input" type="password" required minLength={8} value={form.password} onChange={set('password')} autoComplete="new-password" /><p className="mt-1 text-xs text-muted">At least 8 characters.</p></Field>
        <Submit busy={busy}>Create account</Submit>
      </form>
    </Shell>
  );
}
