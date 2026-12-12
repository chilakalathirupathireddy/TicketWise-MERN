import { useState } from 'react';
import { Sparkles, Cpu, GitCompareArrows, Loader2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts';
import api, { errMsg } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { PageHeader, Spinner, ErrorState, StatCard, ModeBadge, Badge, Field, DemoBanner } from '../components/ui.jsx';
import { useStats, ChartCard, PRIORITY_COLORS } from './Dashboard.jsx';

const SENT_COLORS = { Positive: '#16A34A', Neutral: '#94A3B8', Negative: '#DC2626' };
const axis = { fontSize: 12, fill: '#64748B' };
const Bars = ({ data, colors }) => (
  <ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ left: -20 }}><CartesianGrid stroke="#E2E8F0" vertical={false} /><XAxis dataKey="name" tick={axis} tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tick={axis} tickLine={false} axisLine={false} /><Tooltip cursor={{ fill: '#F1F5F9' }} />
    <Bar dataKey="value" radius={[6, 6, 0, 0]}>{data.map((d, i) => <Cell key={d.name} fill={colors[d.name] || colors[i] || '#2563EB'} />)}</Bar></BarChart></ResponsiveContainer>
);

export default function AIInsights() {
  const { stats, loading, error, reload } = useStats();
  const toast = useToast();
  const [form, setForm] = useState({ subject: '', description: '' });
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async (e) => {
    e.preventDefault(); setBusy(true);
    try { setResult((await api.post('/ai/analyze', form)).data.analysis); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  if (loading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const { ai } = stats;

  return (
    <>
      <PageHeader title="AI Insights" subtitle="How the AI is classifying tickets, and how often agents change its suggestions." />
      {stats.includesDemoData && <DemoBanner />}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-5"><div className="flex items-center justify-between"><p className="text-sm font-medium text-muted">AI engine</p><ModeBadge mode={ai.mode} /></div>
          <p className="mt-3 text-lg font-semibold">{ai.mode === 'llm' ? ai.model : 'Built-in rules'}</p>
          <p className="mt-1 text-xs text-muted">{ai.mode === 'llm' ? `Provider: ${ai.provider}` : 'No AI_API_KEY configured. Results are simple keyword rules, not a language model.'}</p></div>
        <StatCard label="Tickets analyzed" value={ai.analyzed} icon={Cpu} />
        <StatCard label="Agent override rate" value={`${ai.overrideRate}%`} icon={GitCompareArrows} tint="bg-amber-50 text-amber-600" hint={`${ai.overridden} of ${ai.analyzed} suggestions changed by agents`} />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <ChartCard title="Sentiment"><Bars data={stats.bySentiment} colors={SENT_COLORS} /></ChartCard>
        <ChartCard title="Priority (AI-assigned, agent-adjusted)"><Bars data={stats.byPriority} colors={PRIORITY_COLORS} /></ChartCard>
        <ChartCard title="Category"><Bars data={stats.byCategory} colors={['#2563EB', '#14213D', '#60A5FA', '#94A3B8']} /></ChartCard>
      </div>
      <form onSubmit={run} className="card mt-6 p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={16} className="text-accent" />Try the classifier</h2>
        <p className="mt-1 text-sm text-muted">Paste a sample complaint to preview the AI's category, priority and sentiment. Nothing is saved.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Field label="Subject"><input className="input" required minLength={5} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></Field>
          <Field label="Description"><textarea className="input min-h-[42px]" required minLength={10} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
        </div>
        <button className="btn-primary mt-4" disabled={busy}>{busy && <Loader2 size={16} className="animate-spin" />}Analyze</button>
        {result && (
          <div className="mt-4 rounded-lg bg-light-blue p-4">
            <div className="flex flex-wrap items-center gap-2"><Badge value={result.category} /><Badge value={result.priority} /><Badge value={result.sentiment} /><ModeBadge mode={result.mode} /></div>
            <p className="mt-2 text-sm">{result.explanation}</p>
            {result.fallbackReason && <p className="mt-1 text-xs text-amber-700">{result.fallbackReason}</p>}
          </div>)}
      </form>
    </>
  );
}
