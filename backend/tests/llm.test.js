import './setup.js';
import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { env } from '../src/config/env.js';
import { analyzeTicket, generateReply, summarizeTicket, aiStatus } from '../src/services/aiService.js';

// These tests mock fetch(): they verify request shape, parsing and fallback, NOT the quality of a real model.
const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; env.aiApiKey = ''; env.aiProvider = 'anthropic'; });
const ticket = { subject: 'Cannot log in', description: 'Password reset email never arrives', category: 'Account', priority: 'High', sentiment: 'Negative', status: 'Open' };
const reply = (body, ok = true, status = 200) => async (url, init) => { reply.calls.push({ url, init }); return { ok, status, json: async () => body }; };
reply.calls = [];

test('anthropic provider: sends key server-side, parses JSON classification, reports live mode', async () => {
  env.aiApiKey = 'sk-test'; env.aiProvider = 'anthropic'; reply.calls = [];
  globalThis.fetch = reply({ content: [{ type: 'text', text: 'Sure! {"category":"account","priority":"HIGH","sentiment":"Negative","explanation":"Login blocked."}' }] });
  const r = await analyzeTicket(ticket);
  assert.deepEqual([r.mode, r.category, r.priority, r.sentiment], ['llm', 'Account', 'High', 'Negative']);
  const { url, init } = reply.calls[0];
  assert.equal(url, 'https://api.anthropic.com/v1/messages'); assert.equal(init.headers['x-api-key'], 'sk-test');
  assert.equal(aiStatus().mode, 'llm');
});

test('openai-compatible provider: reply and summary parse chat completions', async () => {
  env.aiApiKey = 'sk-test'; env.aiProvider = 'openai'; reply.calls = [];
  globalThis.fetch = reply({ choices: [{ message: { content: 'Hello, we are on it.' } }] });
  const r = await generateReply(ticket, [], 'Priya'); assert.equal(r.mode, 'llm'); assert.equal(r.reply, 'Hello, we are on it.');
  assert.match(reply.calls[0].url, /\/chat\/completions$/); assert.match(reply.calls[0].init.headers.Authorization, /^Bearer sk-test/);
  assert.equal((await summarizeTicket(ticket, [])).mode, 'llm');
});

test('LLM failure falls back to labeled demo mode instead of erroring', async () => {
  env.aiApiKey = 'sk-test'; globalThis.fetch = reply({}, false, 500);
  const r = await analyzeTicket(ticket);
  assert.equal(r.mode, 'demo'); assert.match(r.fallbackReason, /unavailable/); assert.ok(r.category);
});

test('garbage model output (not JSON) also falls back safely', async () => {
  env.aiApiKey = 'sk-test'; globalThis.fetch = reply({ content: [{ type: 'text', text: 'I cannot help with that.' }] });
  assert.equal((await analyzeTicket(ticket)).mode, 'demo');
});

// Regression: an empty/whitespace-only LLM response used to be treated as a
// successful result (mode 'llm' with reply ''). It must fall back to demo
// mode for reply, summary and classification, on both providers.
test('empty LLM content falls back to demo reply/summary with meaningful text', async () => {
  env.aiApiKey = 'sk-test'; env.aiProvider = 'anthropic';
  globalThis.fetch = reply({ content: [{ type: 'text', text: '' }] });
  const r = await generateReply(ticket, [], 'Priya');
  assert.equal(r.mode, 'demo'); assert.ok(r.reply.trim().length > 0); assert.match(r.fallbackReason, /unavailable/);
  const s = await summarizeTicket(ticket, []);
  assert.equal(s.mode, 'demo'); assert.ok(s.summary.trim().length > 0); assert.match(s.summary, /Issue:/);
  assert.equal((await analyzeTicket(ticket)).mode, 'demo');
});

test('whitespace-only LLM content falls back to demo mode (openai shape)', async () => {
  env.aiApiKey = 'sk-test'; env.aiProvider = 'openai';
  globalThis.fetch = reply({ choices: [{ message: { content: '  \n\t ' } }] });
  const r = await generateReply(ticket, [], 'Priya');
  assert.equal(r.mode, 'demo'); assert.ok(r.reply.trim().length > 0);
  assert.equal((await summarizeTicket(ticket, [])).mode, 'demo');
});
