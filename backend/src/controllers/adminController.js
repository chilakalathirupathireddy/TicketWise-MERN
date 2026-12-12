import mongoose from 'mongoose';
import User from '../models/User.js';
import Ticket from '../models/Ticket.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { shape } from './ticketController.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const listUsers = asyncHandler(async (req, res) => {
  const { role, search } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100);
  const filter = {};
  if (role) filter.role = role;
  if (search) { const rx = new RegExp(escapeRegex(String(search).slice(0, 60)), 'i'); filter.$or = [{ name: rx }, { email: rx }]; }
  const [users, total] = await Promise.all([User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit), User.countDocuments(filter)]);
  res.json({ success: true, users: users.map((u) => u.toSafeJSON()), pagination: { page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) } });
});

export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (await User.findOne({ email })) throw new ApiError(409, 'An account with this email already exists');
  const user = await User.create({ name, email, role, passwordHash: await User.hashPassword(password) });
  res.status(201).json({ success: true, user: user.toSafeJSON() });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  const isSelf = String(user._id) === String(req.user._id);
  if (isSelf && (req.body.role && req.body.role !== 'admin' || req.body.isActive === false)) throw new ApiError(400, 'You cannot demote or deactivate your own account');
  for (const f of ['name', 'role', 'isActive']) if (req.body[f] !== undefined) user[f] = req.body[f];
  await user.save();
  // A user who stops being an agent should not keep tickets assigned to them.
  if (user.role !== 'agent' || !user.isActive) await Ticket.updateMany({ assignedAgentId: user._id }, { assignedAgentId: null });
  res.json({ success: true, user: user.toSafeJSON() });
});

export const assignAgent = asyncHandler(async (req, res) => {
  const { ticketId, agentId } = req.body;
  const query = mongoose.isValidObjectId(ticketId) ? { _id: ticketId } : { ticketId: String(ticketId).toUpperCase() };
  const ticket = await Ticket.findOne(query);
  if (!ticket) throw new ApiError(404, 'Ticket not found');
  if (agentId) {
    const agent = await User.findById(agentId);
    if (!agent || agent.role !== 'agent' || !agent.isActive) throw new ApiError(400, 'Selected user is not an active support agent');
    ticket.assignedAgentId = agent._id;
  } else ticket.assignedAgentId = null;
  await ticket.save();
  await ticket.populate([{ path: 'customerId', select: 'name email' }, { path: 'assignedAgentId', select: 'name email' }]);
  res.json({ success: true, ticket: shape(ticket) });
});
