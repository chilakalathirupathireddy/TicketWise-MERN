import Ticket from '../models/Ticket.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { scopeFor, loadTicket } from '../utils/access.js';
import { OPEN_STATUSES } from '../utils/constants.js';
import { analyzeTicket } from '../services/aiService.js';
import { ticketSimilarity } from '../services/similarity.js';

const POPULATE = [{ path: 'customerId', select: 'name email' }, { path: 'assignedAgentId', select: 'name email' }];
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SORTABLE = ['createdAt', 'updatedAt', 'priority', 'status', 'subject', 'ticketId'];

// Reshape for the frontend: customerId/assignedAgentId become `customer`/`assignedAgent`.
export const shape = (t) => {
  const o = t.toObject ? t.toObject() : t;
  const { customerId, assignedAgentId, __v, ...rest } = o;
  return { ...rest, id: o._id, customer: customerId?.name ? customerId : null, customerId: customerId?._id ?? customerId, assignedAgent: assignedAgentId?.name ? assignedAgentId : null, assignedAgentId: assignedAgentId?._id ?? assignedAgentId ?? null };
};

export const createTicket = asyncHandler(async (req, res) => {
  const { subject, description, category } = req.body;
  const ai = await analyzeTicket({ subject, description });
  const ticket = await Ticket.create({
    subject, description, customerId: req.user._id,
    // AI sets the triage fields; a category chosen by the customer wins.
    category: category || ai.category, priority: ai.priority, sentiment: ai.sentiment,
    ai: { category: ai.category, priority: ai.priority, sentiment: ai.sentiment, explanation: ai.explanation, mode: ai.mode, analyzedAt: new Date() },
  });
  await Message.create({ ticketId: ticket._id, senderId: req.user._id, message: description });
  await ticket.populate(POPULATE);
  res.status(201).json({ success: true, ticket: shape(ticket) });
});

export const listTickets = asyncHandler(async (req, res) => {
  const { search, status, priority, category, assignedAgentId, unassigned, sort = 'createdAt:desc' } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
  const filter = { ...scopeFor(req.user) };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (category) filter.category = category;
  if (req.user.role === 'admin') {
    if (unassigned === 'true') filter.assignedAgentId = null;
    else if (assignedAgentId) filter.assignedAgentId = assignedAgentId;
  }
  if (search) {
    const rx = new RegExp(escapeRegex(String(search).slice(0, 80)), 'i');
    filter.$or = [{ subject: rx }, { ticketId: rx }, { description: rx }];
  }
  const [field, dir] = String(sort).split(':');
  const sortBy = { [SORTABLE.includes(field) ? field : 'createdAt']: dir === 'asc' ? 1 : -1, _id: -1 };
  const [tickets, total] = await Promise.all([
    Ticket.find(filter).sort(sortBy).skip((page - 1) * limit).limit(limit).populate(POPULATE),
    Ticket.countDocuments(filter),
  ]);
  res.json({ success: true, tickets: tickets.map(shape), pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) } });
});

export const getTicket = asyncHandler(async (req, res) => {
  const ticket = await (await loadTicket(req.user, req.params.id)).populate(POPULATE);
  const out = shape(ticket);
  // Customers never see AI internals or internal suggestions.
  if (req.user.role === 'customer') { delete out.ai; delete out.aiSummary; delete out.suggestedReply; delete out.aiOverridden; }
  res.json({ success: true, ticket: out });
});

const TRIAGE_FIELDS = ['category', 'priority', 'sentiment'];

export const updateTicket = asyncHandler(async (req, res) => {
  const ticket = await loadTicket(req.user, req.params.id);
  const body = req.body;

  if (req.user.role === 'customer') {
    // Customers may only close their own ticket.
    const extra = Object.keys(body).filter((k) => k !== 'status');
    if (extra.length || body.status !== 'Closed') throw new ApiError(403, 'Customers can only close their own tickets');
    ticket.status = 'Closed';
  } else {
    for (const f of ['status', 'subject', 'description', 'aiSummary', 'suggestedReply', ...TRIAGE_FIELDS]) if (body[f] !== undefined) ticket[f] = body[f];
    if (body.assignedAgentId !== undefined) {
      if (req.user.role !== 'admin') throw new ApiError(403, 'Only admins can assign tickets');
      if (body.assignedAgentId) {
        const agent = await User.findById(body.assignedAgentId);
        if (!agent || agent.role !== 'agent' || !agent.isActive) throw new ApiError(400, 'Selected user is not an active support agent');
      }
      ticket.assignedAgentId = body.assignedAgentId;
    }
    // Remember when a human changed what the AI suggested.
    if (ticket.ai && TRIAGE_FIELDS.some((f) => body[f] !== undefined && body[f] !== ticket.ai[f])) ticket.aiOverridden = true;
  }
  await ticket.save();
  await ticket.populate(POPULATE);
  res.json({ success: true, ticket: shape(ticket) });
});

export const deleteTicket = asyncHandler(async (req, res) => {
  const ticket = await loadTicket(req.user, req.params.id);
  await Message.deleteMany({ ticketId: ticket._id });
  await ticket.deleteOne();
  res.json({ success: true, message: 'Ticket deleted' });
});

// ---- Duplicate detection (suggestion only: nothing is merged or deleted) ----
async function findSimilar(user, draft, excludeId) {
  const filter = { ...scopeFor(user), status: { $in: OPEN_STATUSES } };
  if (excludeId) filter._id = { $ne: excludeId };
  const candidates = await Ticket.find(filter).sort({ createdAt: -1 }).limit(300).select('ticketId subject description status priority createdAt');
  return candidates
    .map((c) => ({ c, score: ticketSimilarity(draft, c) }))
    .filter((x) => x.score >= 0.3)
    .sort((a, b) => b.score - a.score).slice(0, 5)
    .map(({ c, score }) => ({ id: c._id, ticketId: c.ticketId, subject: c.subject, status: c.status, priority: c.priority, createdAt: c.createdAt, similarity: Math.round(score * 100) }));
}

export const checkDuplicates = asyncHandler(async (req, res) => {
  res.json({ success: true, duplicates: await findSimilar(req.user, req.body) });
});

export const ticketDuplicates = asyncHandler(async (req, res) => {
  const ticket = await loadTicket(req.user, req.params.id);
  res.json({ success: true, duplicates: await findSimilar(req.user, ticket, ticket._id) });
});
