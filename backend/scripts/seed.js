// Fills the database with DEMO data (every record is flagged isDemo=true).
// Usage: npm run seed        (add -- --reset to wipe demo records first)
import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import User from '../src/models/User.js';
import Ticket from '../src/models/Ticket.js';
import Message from '../src/models/Message.js';
import { demoAnalyze } from '../src/services/aiService.js';

if (env.nodeEnv === 'production') { console.error('Refusing to seed in production.'); process.exit(1); }
await mongoose.connect(env.mongoUri);

const demoUsers = await User.find({ isDemo: true }).select('_id');
if (process.argv.includes('--reset') || demoUsers.length) {
  const ids = demoUsers.map((u) => u._id);
  const old = await Ticket.find({ $or: [{ isDemo: true }, { customerId: { $in: ids } }] }).select('_id');
  await Message.deleteMany({ ticketId: { $in: old.map((t) => t._id) } });
  await Ticket.deleteMany({ _id: { $in: old.map((t) => t._id) } });
  await User.deleteMany({ isDemo: true });
  console.log('Removed previous demo data.');
}

const mk = async (name, email, role, pw) => User.create({ name, email, role, isDemo: true, passwordHash: await User.hashPassword(pw) });
const admin = await mk('Alex Morgan', 'admin@ticketwise.demo', 'admin', 'Admin@123');
const agents = [await mk('Priya Nair', 'agent1@ticketwise.demo', 'agent', 'Agent@123'), await mk('Daniel Reyes', 'agent2@ticketwise.demo', 'agent', 'Agent@123')];
const customers = [await mk('Sam Carter', 'customer1@ticketwise.demo', 'customer', 'Customer@123'), await mk('Lena Fischer', 'customer2@ticketwise.demo', 'customer', 'Customer@123'), await mk('Omar Haddad', 'customer3@ticketwise.demo', 'customer', 'Customer@123')];

const samples = [
  ['App crashes when I upload a photo', 'The mobile app crashes every time I try to upload a profile photo. I have reinstalled it twice and the error persists.'],
  ['Charged twice for my subscription', "I was charged twice this month for my subscription. This is unacceptable, I need a refund for the duplicate payment."],
  ['Package has not arrived', 'My order was supposed to be delivered last Friday but the tracking page has not updated for 6 days. Where is my package?'],
  ['Cannot log in after password reset', "I reset my password but I still cannot log in to my account. It says my credentials are invalid. Please help urgently."],
  ['Dashboard loading very slowly', 'Since yesterday the reports dashboard takes over a minute to load. Other pages work fine.'],
  ['How do I update my billing address?', 'I am wondering how to change the billing address on my invoices. Thanks for your help!'],
  ['Site is down for all users', 'Our whole team gets a server error and cannot access the platform. This is an outage and critical for our business, please fix immediately.'],
  ['Wrong item delivered', 'I ordered a blue keyboard but received a black mouse. I am very frustrated, this is the second time this happened.'],
  ['Two-factor codes not arriving', 'I never receive the 2FA code by SMS so I am locked out of my account.'],
  ['Invoice shows wrong company name', 'Our latest invoice has the wrong company name. Could you reissue it? Not urgent.'],
  ['Export to CSV fails with error', 'When I export the monthly report to CSV, I get an error message and the file is empty.'],
  ['Great service, small suggestion', 'Thank you for the great support last week! A suggestion: a dark mode would be awesome in the app.'],
];
const statuses = ['Open', 'In Progress', 'Waiting for Customer', 'Resolved', 'Closed', 'Open'];
const day = 864e5;
// Uneven daily volume (oldest → newest) so the demo trend chart is realistic. Sums to 28 tickets.
const perDay = [1, 2, 1, 3, 2, 1, 2, 3, 2, 1, 2, 3, 2, 3];
const daysAgo = perDay.flatMap((c, i) => Array(c).fill(13 - i));
let n = 0;
for (let i = 0; i < 28; i++) {
  const [subject, description] = samples[i % samples.length];
  const customer = customers[i % 3];
  const created = new Date(Date.now() - daysAgo[i] * day - ((i * 7) % 9) * 36e5);
  const status = statuses[i % statuses.length];
  const ai = demoAnalyze({ subject, description });
  const assigned = i % 4 === 3 ? null : agents[i % 2];
  const t = await Ticket.create({
    subject: i >= 12 ? `${subject} (#${i})` : subject, description, customerId: customer._id, assignedAgentId: status === 'Open' && !assigned ? null : assigned?._id ?? null,
    category: ai.category, priority: ai.priority, sentiment: ai.sentiment, status, isDemo: true,
    ai: { ...ai, mode: 'demo', analyzedAt: created }, aiOverridden: i % 7 === 0,
    createdAt: created, updatedAt: ['Resolved', 'Closed'].includes(status) ? new Date(created.getTime() + (6 + (i % 5) * 4) * 36e5) : created,
  });
  await Message.create({ ticketId: t._id, senderId: customer._id, message: description, createdAt: created });
  if (assigned && status !== 'Open') await Message.create({ ticketId: t._id, senderId: assigned._id, message: `Hi ${customer.name.split(' ')[0]}, thanks for reaching out. I'm looking into this and will update you shortly.`, createdAt: new Date(created.getTime() + 36e5) });
  n++;
}
console.log(`Seeded DEMO data: ${n} tickets, 6 users.\n  admin@ticketwise.demo / Admin@123\n  agent1@ticketwise.demo / Agent@123\n  customer1@ticketwise.demo / Customer@123`);
await mongoose.disconnect();
