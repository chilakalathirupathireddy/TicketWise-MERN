import Message from '../models/Message.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { loadTicket } from '../utils/access.js';
import { analyzeTicket, generateReply, summarizeTicket, aiStatus } from '../services/aiService.js';

const history = async (ticket) => {
  const msgs = await Message.find({ ticketId: ticket._id }).sort({ createdAt: 1 }).populate('senderId', 'role');
  return msgs.map((m) => ({ message: m.message, senderRole: m.senderId?.role }));
};

export const status = (req, res) => res.json({ success: true, ...aiStatus() });

// Returns a SUGGESTION. With ticketId it refreshes ticket.ai but does not change the ticket's real fields.
export const analyze = asyncHandler(async (req, res) => {
  const { ticketId, subject, description } = req.body;
  if (ticketId) {
    const ticket = await loadTicket(req.user, ticketId);
    const result = await analyzeTicket(ticket);
    ticket.ai = { category: result.category, priority: result.priority, sentiment: result.sentiment, explanation: result.explanation, mode: result.mode, analyzedAt: new Date() };
    await ticket.save();
    return res.json({ success: true, analysis: result });
  }
  if (!subject || !description) throw new ApiError(400, 'Provide ticketId, or both subject and description');
  res.json({ success: true, analysis: await analyzeTicket({ subject, description }) });
});

export const reply = asyncHandler(async (req, res) => {
  const ticket = await loadTicket(req.user, req.body.ticketId);
  const result = await generateReply(ticket, await history(ticket), req.user.name);
  // Defense in depth: never persist or return an empty draft (the service
  // already falls back to demo mode on empty LLM output).
  if (!result.reply?.trim()) throw new ApiError(502, 'AI service returned an empty reply. Please try again.');
  ticket.suggestedReply = result.reply;
  await ticket.save();
  res.json({ success: true, reply: result.reply, mode: result.mode, fallbackReason: result.fallbackReason });
});

export const summarize = asyncHandler(async (req, res) => {
  const ticket = await loadTicket(req.user, req.body.ticketId);
  const result = await summarizeTicket(ticket, await history(ticket));
  if (!result.summary?.trim()) throw new ApiError(502, 'AI service returned an empty summary. Please try again.');
  ticket.aiSummary = result.summary;
  await ticket.save();
  res.json({ success: true, summary: result.summary, mode: result.mode, fallbackReason: result.fallbackReason });
});
