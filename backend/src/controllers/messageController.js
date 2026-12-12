import Message from '../models/Message.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { loadTicket } from '../utils/access.js';

const shapeMsg = (m) => ({ id: m._id, ticketId: m.ticketId, message: m.message, createdAt: m.createdAt, sender: m.senderId ? { id: m.senderId._id, name: m.senderId.name, role: m.senderId.role } : null });

export const getMessages = asyncHandler(async (req, res) => {
  const ticket = await loadTicket(req.user, req.params.id);
  const msgs = await Message.find({ ticketId: ticket._id }).sort({ createdAt: 1 }).populate('senderId', 'name role');
  res.json({ success: true, messages: msgs.map(shapeMsg) });
});

export const addMessage = asyncHandler(async (req, res) => {
  const ticket = await loadTicket(req.user, req.params.id);
  if (ticket.status === 'Closed') throw new ApiError(400, 'This ticket is closed. Open a new ticket for further help.');
  const msg = await Message.create({ ticketId: ticket._id, senderId: req.user._id, message: req.body.message });

  // Keep status honest: agent replies start work; customer replies wake a waiting ticket.
  if (req.user.role === 'customer' && ['Waiting for Customer', 'Resolved'].includes(ticket.status)) ticket.status = 'In Progress';
  else if (req.user.role !== 'customer' && ticket.status === 'Open') ticket.status = 'In Progress';
  await ticket.save();

  await msg.populate('senderId', 'name role');
  res.status(201).json({ success: true, message: shapeMsg(msg), ticketStatus: ticket.status });
});
