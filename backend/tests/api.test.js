import './setup.js';
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Ticket from '../src/models/Ticket.js';
import { env } from '../src/config/env.js';

const tok = {}; const ids = {};
const api = () => request(app);
const auth = (who) => ({ Authorization: `Bearer ${tok[who]}` });

before(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await mongoose.connection.dropDatabase();
  const mk = async (name, email, role) => (await User.create({ name, email, role, passwordHash: await User.hashPassword('Password1') }));
  for (const [k, role] of [['admin', 'admin'], ['agent', 'agent'], ['agent2', 'agent']]) {
    const u = await mk(k, `${k}@t.io`, role); ids[k] = String(u._id);
    tok[k] = (await api().post('/api/auth/login').send({ email: `${k}@t.io`, password: 'Password1' })).body.token;
  }
});
after(async () => { await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });

test('registration creates a customer, rejects bad input and duplicates', async () => {
  const bad = await api().post('/api/auth/register').send({ name: 'A', email: 'nope', password: '123' });
  assert.equal(bad.status, 400); assert.equal(bad.body.success, false);
  const ok = await api().post('/api/auth/register').send({ name: 'Cara', email: 'cara@t.io', password: 'Password1', role: 'admin' });
  assert.equal(ok.status, 201); assert.equal(ok.body.user.role, 'customer'); // role escalation attempt ignored
  tok.cara = ok.body.token; ids.cara = ok.body.user.id;
  assert.equal((await api().post('/api/auth/register').send({ name: 'Cara', email: 'cara@t.io', password: 'Password1' })).status, 409);
  const other = await api().post('/api/auth/register').send({ name: 'Dan', email: 'dan@t.io', password: 'Password1' });
  tok.dan = other.body.token;
});

test('login: wrong password rejected, /me needs a token', async () => {
  assert.equal((await api().post('/api/auth/login').send({ email: 'cara@t.io', password: 'wrongpass1' })).status, 401);
  assert.equal((await api().get('/api/auth/me')).status, 401);
  assert.equal((await api().get('/api/auth/me').set(auth('cara'))).body.user.email, 'cara@t.io');
});

test('customer creates a ticket; AI triage is applied and ID is sequential', async () => {
  const r = await api().post('/api/tickets').set(auth('cara')).send({ subject: 'Charged twice for subscription', description: 'I was charged twice this month and want a refund for the duplicate payment.' });
  assert.equal(r.status, 201); assert.match(r.body.ticket.ticketId, /^TW-\d{6}$/);
  assert.equal(r.body.ticket.category, 'Billing'); assert.equal(r.body.ticket.ai.mode, 'demo');
  ids.t1 = r.body.ticket.id;
  assert.equal((await api().post('/api/tickets').set(auth('cara')).send({ subject: 'x', description: 'short' })).status, 400);
  assert.equal((await api().post('/api/tickets').set(auth('agent')).send({ subject: 'Agent ticket', description: 'agents cannot create tickets' })).status, 403);
});

test('role-based access: customers isolated, agents only see assigned, admin sees all', async () => {
  assert.equal((await api().get(`/api/tickets/${ids.t1}`).set(auth('dan'))).status, 404);
  assert.equal((await api().get(`/api/tickets/${ids.t1}`).set(auth('agent'))).status, 404); // not assigned yet
  assert.equal((await api().get('/api/tickets').set(auth('agent'))).body.pagination.total, 0);
  assert.equal((await api().get('/api/tickets').set(auth('admin'))).body.pagination.total, 1);
  const mine = (await api().get(`/api/tickets/${ids.t1}`).set(auth('cara'))).body.ticket;
  assert.equal(mine.ai, undefined); assert.equal(mine.suggestedReply, undefined); // AI internals hidden from customers
});

test('admin assigns ticket; only admins can; invalid agent rejected', async () => {
  assert.equal((await api().put('/api/admin/assign-agent').set(auth('agent')).send({ ticketId: ids.t1, agentId: ids.agent })).status, 403);
  assert.equal((await api().put('/api/admin/assign-agent').set(auth('admin')).send({ ticketId: ids.t1, agentId: ids.cara })).status, 400);
  const ok = await api().put('/api/admin/assign-agent').set(auth('admin')).send({ ticketId: ids.t1, agentId: ids.agent });
  assert.equal(ok.status, 200); assert.equal(ok.body.ticket.assignedAgent.name, 'agent');
  assert.equal((await api().get(`/api/tickets/${ids.t1}`).set(auth('agent'))).status, 200);
  assert.equal((await api().get(`/api/tickets/${ids.t1}`).set(auth('agent2'))).status, 404);
  assert.equal((await api().get('/api/admin/users').set(auth('agent'))).status, 403);
});

test('messages: agent reply moves Open -> In Progress; customer can reply; non-participants blocked', async () => {
  const a = await api().post(`/api/tickets/${ids.t1}/messages`).set(auth('agent')).send({ message: 'Looking into it now.' });
  assert.equal(a.status, 201); assert.equal(a.body.ticketStatus, 'In Progress');
  assert.equal((await api().post(`/api/tickets/${ids.t1}/messages`).set(auth('cara')).send({ message: 'Thanks!' })).status, 201);
  assert.equal((await api().post(`/api/tickets/${ids.t1}/messages`).set(auth('dan')).send({ message: 'hijack' })).status, 404);
  assert.equal((await api().post(`/api/tickets/${ids.t1}/messages`).set(auth('cara')).send({ message: '' })).status, 400);
  const list = await api().get(`/api/tickets/${ids.t1}/messages`).set(auth('cara'));
  assert.equal(list.body.messages.length, 3); // original description + 2 replies
});

test('agent updates status and overrides AI; customers cannot edit triage fields', async () => {
  const r = await api().put(`/api/tickets/${ids.t1}`).set(auth('agent')).send({ priority: 'Low', status: 'Waiting for Customer' });
  assert.equal(r.status, 200); assert.equal(r.body.ticket.priority, 'Low'); assert.equal(r.body.ticket.aiOverridden, true);
  assert.equal((await api().put(`/api/tickets/${ids.t1}`).set(auth('cara')).send({ priority: 'Critical' })).status, 403);
  assert.equal((await api().put(`/api/tickets/${ids.t1}`).set(auth('agent')).send({ status: 'Bogus' })).status, 400);
  assert.equal((await api().put(`/api/tickets/${ids.t1}`).set(auth('agent')).send({ assignedAgentId: ids.agent2 })).status, 403);
});

test('closing: customer can close own ticket; replies are then blocked', async () => {
  const c = await api().post('/api/tickets').set(auth('dan')).send({ subject: 'Close me please', description: 'A ticket that will be closed by the customer.' });
  const tid = c.body.ticket.id;
  assert.equal((await api().put(`/api/tickets/${tid}`).set(auth('dan')).send({ status: 'Closed' })).body.ticket.status, 'Closed');
  const blocked = await api().post(`/api/tickets/${tid}/messages`).set(auth('dan')).send({ message: 'hello?' });
  assert.equal(blocked.status, 400); assert.match(blocked.body.message, /closed/i);
  await Ticket.findByIdAndDelete(tid);
});

test('AI endpoints: analyze / reply / summarize work (demo mode) and are staff-only', async () => {
  assert.equal((await api().post('/api/ai/reply').set(auth('cara')).send({ ticketId: ids.t1 })).status, 403);
  const an = await api().post('/api/ai/analyze').set(auth('agent')).send({ subject: 'Server down', description: 'The server is down for everyone, urgent' });
  assert.equal(an.body.analysis.priority, 'Critical'); assert.equal(an.body.analysis.mode, 'demo');
  assert.equal((await api().post('/api/ai/analyze').set(auth('agent')).send({})).status, 400);
  const rp = await api().post('/api/ai/reply').set(auth('agent')).send({ ticketId: ids.t1 });
  assert.equal(rp.status, 200); assert.ok(rp.body.reply.length > 20);
  const sm = await api().post('/api/ai/summarize').set(auth('agent')).send({ ticketId: ids.t1 });
  assert.match(sm.body.summary, /Issue:/);
  const t = await Ticket.findById(ids.t1); // persisted in MongoDB
  assert.equal(t.suggestedReply, rp.body.reply); assert.equal(t.aiSummary, sm.body.summary);
});

// Regression: when the LLM returns empty/whitespace content, /ai/reply and
// /ai/summarize must return the demo fallback text and must never persist
// an empty suggestedReply/aiSummary. env is restored and fetch unmocked so
// later tests (including the state asserted below) are unaffected.
test('empty LLM response: API returns demo fallback and never persists blank AI fields', async () => {
  const realFetch = globalThis.fetch;
  env.aiApiKey = 'sk-test';
  globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => ({ content: [{ type: 'text', text: '   ' }] }) });
  let rp; let sm;
  try {
    rp = await api().post('/api/ai/reply').set(auth('agent')).send({ ticketId: ids.t1 });
    assert.equal(rp.status, 200); assert.equal(rp.body.mode, 'demo'); assert.ok(rp.body.reply.trim().length > 0);
    sm = await api().post('/api/ai/summarize').set(auth('agent')).send({ ticketId: ids.t1 });
    assert.equal(sm.status, 200); assert.equal(sm.body.mode, 'demo'); assert.match(sm.body.summary, /Issue:/);
  } finally {
    globalThis.fetch = realFetch;
    env.aiApiKey = ''; // back to forced demo mode for the rest of the suite
  }
  const t = await Ticket.findById(ids.t1);
  assert.ok(t.suggestedReply.trim().length > 0, 'suggestedReply must not be blank after empty LLM response');
  assert.ok(t.aiSummary.trim().length > 0, 'aiSummary must not be blank after empty LLM response');
  // What was persisted must be exactly the fallback text the endpoints returned.
  // (Not compared against the previously stored value: the deterministic demo
  // fallback can legitimately regenerate identical text.)
  assert.equal(t.suggestedReply, rp.body.reply);
  assert.equal(t.aiSummary, sm.body.summary);
});

test('duplicate detection warns without merging or deleting', async () => {
  const d = await api().post('/api/tickets/duplicates').set(auth('dan')).send({ subject: 'Charged twice for subscription', description: 'Duplicate payment charged twice, need refund' });
  assert.equal(d.body.duplicates.length, 0); // Dan cannot see Cara's tickets
  const mine = await api().post('/api/tickets/duplicates').set(auth('cara')).send({ subject: 'Charged twice on my subscription', description: 'I was charged twice and need a refund' });
  assert.equal(mine.body.duplicates[0].ticketId.startsWith('TW-'), true);
  assert.equal(await Ticket.countDocuments(), 1);
});

test('dashboard stats are role-scoped and correct', async () => {
  await api().post('/api/tickets').set(auth('dan')).send({ subject: 'Package not delivered', description: 'My package has not been delivered and tracking is stuck.' });
  const admin = (await api().get('/api/dashboard/stats').set(auth('admin'))).body.stats;
  assert.equal(admin.totals.total, 2); assert.equal(admin.trend.length, 14); assert.ok(admin.agentPerformance.length === 2);
  const cara = (await api().get('/api/dashboard/stats').set(auth('cara'))).body.stats;
  assert.equal(cara.totals.total, 1); assert.equal(cara.ai, undefined);
  const agent = (await api().get('/api/dashboard/stats').set(auth('agent'))).body.stats;
  assert.equal(agent.totals.total, 1);
});

test('filters, search, sort, pagination', async () => {
  const f = await api().get('/api/tickets?category=Delivery').set(auth('admin'));
  assert.equal(f.body.pagination.total, 1);
  assert.equal((await api().get('/api/tickets?search=subscription').set(auth('admin'))).body.tickets.length, 1);
  assert.equal((await api().get('/api/tickets?limit=1&page=2&sort=createdAt:asc').set(auth('admin'))).body.tickets.length, 1);
  assert.equal((await api().get('/api/tickets?search=.*').set(auth('admin'))).body.tickets.length, 0); // regex is escaped
});

test('admin user management; cannot lock yourself out; delete is admin-only', async () => {
  const c = await api().post('/api/admin/users').set(auth('admin')).send({ name: 'New Agent', email: 'na@t.io', password: 'Password1', role: 'agent' });
  assert.equal(c.status, 201);
  assert.equal((await api().put(`/api/admin/users/${ids.admin}`).set(auth('admin')).send({ isActive: false })).status, 400);
  assert.equal((await api().put(`/api/admin/users/${c.body.user.id}`).set(auth('admin')).send({ isActive: false })).body.user.isActive, false);
  assert.equal((await api().post('/api/auth/login').send({ email: 'na@t.io', password: 'Password1' })).status, 403);
  assert.equal((await api().delete(`/api/tickets/${ids.t1}`).set(auth('agent'))).status, 403);
  assert.equal((await api().delete(`/api/tickets/${ids.t1}`).set(auth('admin'))).status, 200);
});

test('errors are consistent: 404 route, bad id, bad JSON', async () => {
  const nf = await api().get('/api/nope'); assert.equal(nf.status, 404); assert.equal(nf.body.success, false);
  assert.equal((await api().get('/api/tickets/not-an-id').set(auth('admin'))).status, 404);
  assert.equal((await api().put('/api/admin/users/abc').set(auth('admin')).send({ role: 'admin' })).status, 400);
});
