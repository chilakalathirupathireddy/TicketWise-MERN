import './setup.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { demoAnalyze, normalizeAnalysis, analyzeTicket, generateReply, summarizeTicket } from '../src/services/aiService.js';
import { ticketSimilarity } from '../src/services/similarity.js';

test('demo analysis: billing complaint is classified', () => {
  const r = demoAnalyze({ subject: 'Charged twice', description: 'I was charged twice for my subscription, I want a refund. This is unacceptable.' });
  assert.equal(r.category, 'Billing'); assert.equal(r.sentiment, 'Negative'); assert.ok(['High', 'Critical'].includes(r.priority));
});
test('demo analysis: outage is Critical', () => {
  assert.equal(demoAnalyze({ subject: 'Site down', description: 'The server is down for all users, fix immediately' }).priority, 'Critical');
});
test('normalizeAnalysis rejects invalid LLM values', () => {
  const r = normalizeAnalysis({ category: 'banana', priority: 'URGENT', sentiment: 'negative' });
  assert.deepEqual([r.category, r.priority, r.sentiment], ['Technical', 'Medium', 'Negative']);
});
test('AI service labels demo mode when no key is set', async () => {
  const t = { subject: 'Login problem', description: 'I cannot log in to my account', category: 'Account', priority: 'High', sentiment: 'Neutral', status: 'Open' };
  assert.equal((await analyzeTicket(t)).mode, 'demo');
  assert.equal((await generateReply(t, [], 'Priya')).mode, 'demo');
  const s = await summarizeTicket(t, [{ message: 'hi', senderRole: 'customer' }]);
  assert.equal(s.mode, 'demo'); assert.match(s.summary, /Suggested next steps/);
});
test('similarity: near-duplicates score high, unrelated low', () => {
  const a = { subject: 'App crashes on photo upload', description: 'The app crashes when uploading a photo' };
  assert.ok(ticketSimilarity(a, { subject: 'App crashes when uploading photo', description: 'Crash on photo upload in the app' }) > 0.4);
  assert.ok(ticketSimilarity(a, { subject: 'Invoice wrong company', description: 'Please reissue invoice' }) < 0.1);
});
