import { env } from '../config/env.js';
import { CATEGORIES, PRIORITIES, SENTIMENTS } from '../utils/constants.js';

export const aiStatus = () => ({
  mode: env.aiApiKey ? 'llm' : 'demo',
  provider: env.aiApiKey ? env.aiProvider : 'built-in rules',
  model: env.aiApiKey ? env.aiModel : null,
});

// ---------- LLM transport (keys never leave the backend) ----------
// Returns trimmed text; throws on HTTP errors and on empty/whitespace-only
// content, so callers fall back to demo mode instead of treating a blank
// provider response as a successful (empty) result.
async function callLLM(system, user, maxTokens = 700) {
  const signal = AbortSignal.timeout(20000);
  let text;
  if (env.aiProvider === 'openai') {
    const r = await fetch(`${env.aiBaseUrl}/chat/completions`, {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.aiApiKey}` },
      body: JSON.stringify({ model: env.aiModel, max_tokens: maxTokens, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
    });
    if (!r.ok) throw new Error(`LLM HTTP ${r.status}`);
    text = (await r.json()).choices?.[0]?.message?.content?.trim() || '';
  } else {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', 'x-api-key': env.aiApiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: env.aiModel, max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }] }),
    });
    if (!r.ok) throw new Error(`LLM HTTP ${r.status}`);
    text = ((await r.json()).content || []).filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
  }
  if (!text) throw new Error('LLM returned empty content');
  return text;
}

const transcript = (messages = []) => messages.map((m) => `${m.senderRole === 'customer' ? 'Customer' : 'Agent'}: ${m.message}`).join('\n') || '(no replies yet)';
const ticketText = (t) => `Subject: ${t.subject}\nDescription: ${t.description}`;

// Runs an LLM task; on any failure returns the demo result, labeled as a fallback.
async function withFallback(llmTask, demoTask) {
  if (!env.aiApiKey) return { ...demoTask(), mode: 'demo' };
  try { return { ...(await llmTask()), mode: 'llm' }; }
  catch (err) { console.warn('AI call failed, using demo fallback:', err.message); return { ...demoTask(), mode: 'demo', fallbackReason: 'The AI service was unavailable, so demo mode was used.' }; }
}

// ---------- 1. Classification ----------
export const normalizeAnalysis = (raw) => {
  const pick = (v, list, dflt) => list.find((x) => x.toLowerCase() === String(v).toLowerCase()) || dflt;
  return {
    category: pick(raw.category, CATEGORIES, 'Technical'),
    priority: pick(raw.priority, PRIORITIES, 'Medium'),
    sentiment: pick(raw.sentiment, SENTIMENTS, 'Neutral'),
    explanation: String(raw.explanation || '').slice(0, 400),
  };
};

export const demoAnalyze = ({ subject = '', description = '' }) => {
  const text = `${subject} ${description}`.toLowerCase();
  const has = (words) => words.filter((w) => text.includes(w)).length;
  const scores = {
    Billing: has(['invoice', 'charge', 'refund', 'payment', 'billing', 'subscription', 'price', 'card', 'receipt', 'overcharged']),
    Delivery: has(['delivery', 'shipping', 'shipment', 'package', 'tracking', 'courier', 'delivered', 'order', 'arrive']),
    Account: has(['password', 'login', 'log in', 'account', 'email', 'locked', 'verify', 'profile', 'sign in', 'two-factor', '2fa']),
    Technical: has(['error', 'bug', 'crash', 'broken', 'not working', 'fails', 'slow', 'app', 'server', 'down', 'loading', 'issue']),
  };
  const category = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][1] > 0 ? Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0] : 'Technical';
  const neg = has(['angry', 'terrible', 'worst', 'unacceptable', 'furious', 'frustrated', 'disappointed', 'awful', 'ridiculous', 'still', 'again', 'never']);
  const pos = has(['thank', 'great', 'love', 'appreciate', 'happy', 'awesome', 'excellent']);
  const sentiment = neg > pos ? 'Negative' : pos > neg ? 'Positive' : 'Neutral';
  let priority = 'Medium';
  if (has(['urgent', 'asap', 'immediately', 'critical', 'down', 'data loss', 'security', 'breach', 'hacked', 'all users', 'cannot access', 'outage'])) priority = 'Critical';
  else if (has(['cannot', "can't", 'unable', 'charged twice', 'overcharged', 'deadline', 'blocked']) || sentiment === 'Negative') priority = 'High';
  else if (has(['question', 'how do', 'how to', 'suggestion', 'feature', 'wondering']) && sentiment !== 'Negative') priority = 'Low';
  return { category, priority, sentiment, explanation: `Demo mode (keyword rules): matched ${category.toLowerCase()} terms; tone looks ${sentiment.toLowerCase()}; urgency wording suggests ${priority.toLowerCase()} priority.` };
};

export const analyzeTicket = (ticket) =>
  withFallback(async () => {
    const out = await callLLM(
      'You triage customer support tickets. Reply with ONLY a JSON object: {"category":"Technical|Billing|Account|Delivery","priority":"Low|Medium|High|Critical","sentiment":"Positive|Neutral|Negative","explanation":"one or two short sentences"}. No markdown.',
      ticketText(ticket), 300);
    const json = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1));
    return normalizeAnalysis(json);
  }, () => demoAnalyze(ticket));

// ---------- 2. Reply ----------
export const generateReply = (ticket, messages, agentName = 'Support Team') =>
  withFallback(async () => ({
    reply: await callLLM(
      `You are a professional, empathetic customer support agent named ${agentName}. Write a reply to the customer. Acknowledge the problem, give concrete next steps, never promise things you cannot verify, and keep it under 160 words. Sign off with the agent's name. Output only the reply text.`,
      `${ticketText(ticket)}\nCategory: ${ticket.category}\nPriority: ${ticket.priority}\nSentiment: ${ticket.sentiment}\n\nConversation so far:\n${transcript(messages)}`, 500),
  }), () => {
    const tone = ticket.sentiment === 'Negative' ? "I'm sorry for the trouble this has caused, and I understand how frustrating it is." : 'Thanks for reaching out.';
    const steps = {
      Billing: 'I am reviewing the charges on your account and will confirm any correction or refund once I have verified the details.',
      Delivery: 'I am checking the shipment status with our delivery partner and will share an update as soon as I have one.',
      Account: 'I am looking into your account access. In the meantime, please confirm the email address on the account so I can verify it securely.',
      Technical: 'Could you share the steps that lead to the problem, plus any error message or screenshot? That will help us reproduce and fix it quickly.',
    }[ticket.category] || 'I am looking into this now.';
    return { reply: `Hi,\n\n${tone} Regarding "${ticket.subject}": ${steps}\n\nI'll keep you updated here.\n\nBest regards,\n${agentName}` };
  });

// ---------- 3. Summary ----------
export const summarizeTicket = (ticket, messages) =>
  withFallback(async () => ({
    summary: await callLLM(
      'Summarize this support ticket for an agent in plain text with exactly three labeled parts: "Issue:", "Key details:", "Suggested next steps:". Be concise (under 120 words total).',
      `${ticketText(ticket)}\nStatus: ${ticket.status}\n\nConversation:\n${transcript(messages)}`, 450),
  }), () => {
    const last = messages.at(-1);
    return { summary: `Issue: ${ticket.subject}. ${ticket.description.slice(0, 220)}${ticket.description.length > 220 ? '…' : ''}\nKey details: ${ticket.category} ticket, ${ticket.priority} priority, ${ticket.sentiment.toLowerCase()} sentiment, status "${ticket.status}", ${messages.length} message(s)${last ? `; latest from ${last.senderRole === 'customer' ? 'the customer' : 'an agent'}` : ''}.\nSuggested next steps: ${last?.senderRole === 'customer' || !last ? 'Reply to the customer and confirm the details above.' : 'Wait for the customer, then follow up if there is no answer.'} (Demo mode summary.)` };
  });
