import { Loader2, Inbox, AlertTriangle, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { useEffect } from 'react';

const tone = {
  Open: 'bg-blue-50 text-blue-700 ring-blue-200', 'In Progress': 'bg-amber-50 text-amber-700 ring-amber-200',
  'Waiting for Customer': 'bg-purple-50 text-purple-700 ring-purple-200', Resolved: 'bg-green-50 text-green-700 ring-green-200', Closed: 'bg-slate-100 text-slate-600 ring-slate-200',
  Low: 'bg-slate-100 text-slate-600 ring-slate-200', Medium: 'bg-blue-50 text-blue-700 ring-blue-200', High: 'bg-orange-50 text-orange-700 ring-orange-200', Critical: 'bg-red-50 text-red-700 ring-red-200',
  Positive: 'bg-green-50 text-green-700 ring-green-200', Neutral: 'bg-slate-100 text-slate-600 ring-slate-200', Negative: 'bg-red-50 text-red-700 ring-red-200',
  admin: 'bg-purple-50 text-purple-700 ring-purple-200', agent: 'bg-blue-50 text-blue-700 ring-blue-200', customer: 'bg-slate-100 text-slate-600 ring-slate-200',
  Technical: 'bg-slate-100 text-slate-700 ring-slate-200', Billing: 'bg-slate-100 text-slate-700 ring-slate-200', Account: 'bg-slate-100 text-slate-700 ring-slate-200', Delivery: 'bg-slate-100 text-slate-700 ring-slate-200',
};
export const Badge = ({ value, className = '' }) => (
  <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${tone[value] || tone.Neutral} ${className}`}>{value}</span>
);

export const Spinner = ({ label = 'Loading…' }) => (
  <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted" role="status"><Loader2 className="animate-spin" size={18} />{label}</div>
);
export const EmptyState = ({ title, text, action }) => (
  <div className="flex flex-col items-center px-6 py-14 text-center">
    <span className="grid h-12 w-12 place-items-center rounded-full bg-light-blue text-accent"><Inbox size={22} /></span>
    <h3 className="mt-3 text-sm font-semibold">{title}</h3>
    {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);
export const ErrorState = ({ message, onRetry }) => (
  <div className="flex flex-col items-center px-6 py-14 text-center">
    <span className="grid h-12 w-12 place-items-center rounded-full bg-red-50 text-red-600"><AlertTriangle size={22} /></span>
    <h3 className="mt-3 text-sm font-semibold">Something went wrong</h3>
    <p className="mt-1 text-sm text-muted">{message}</p>
    {onRetry && <button className="btn-secondary mt-4" onClick={onRetry}>Try again</button>}
  </div>
);
export const PageHeader = ({ title, subtitle, actions }) => (
  <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
    <div><h1 className="text-2xl font-semibold tracking-tight">{title}</h1>{subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}</div>
    {actions && <div className="flex gap-2">{actions}</div>}
  </div>
);
export const DemoBanner = () => (
  <div className="mb-5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-800">
    <Info size={16} className="mt-0.5 shrink-0" /><span><strong>Demo data.</strong> Some records shown here are sample data created by the seed script, not real customers.</span>
  </div>
);
export const ModeBadge = ({ mode }) => mode === 'llm'
  ? <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-200">Live AI</span>
  : <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200" title="No AI key configured, or the AI service was unreachable. Results come from simple built-in rules.">Demo mode</span>;

export function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages, total, limit } = pagination;
  return (
    <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm">
      <span className="text-muted">{(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}</span>
      <div className="flex items-center gap-2">
        <button className="btn-secondary px-2.5 py-1.5" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button>
        <span className="text-muted">Page {page} of {pages}</span>
        <button className="btn-secondary px-2.5 py-1.5" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight size={16} /></button>
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', danger, busy, onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return;
    const h = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-primary/50 p-4" onClick={onCancel}>
      <div role="dialog" aria-modal="true" aria-label={title} className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-muted">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
          <button className={danger ? 'btn-danger' : 'btn-primary'} onClick={onConfirm} disabled={busy}>{busy && <Loader2 size={14} className="animate-spin" />}{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

export const StatCard = ({ label, value, icon: Icon, tint = 'bg-light-blue text-accent', hint }) => (
  <div className="card p-5">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-muted">{label}</p>
      <span className={`grid h-9 w-9 place-items-center rounded-lg ${tint}`}><Icon size={18} /></span>
    </div>
    <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
    {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
  </div>
);

export const Field = ({ label, error, children }) => (
  <div><label className="label">{label}</label>{children}{error && <p className="mt-1 text-xs text-red-600">{error}</p>}</div>
);
