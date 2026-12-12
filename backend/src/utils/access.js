import mongoose from 'mongoose';
import Ticket from '../models/Ticket.js';
import { ApiError } from './ApiError.js';

// Which tickets may this user see? Enforced in every query, not just in the UI.
export const scopeFor = (user) => {
  if (user.role === 'admin') return {};
  if (user.role === 'agent') return { assignedAgentId: user._id };
  return { customerId: user._id };
};

// Loads a ticket by Mongo _id or by "TW-000001" and checks the user is allowed to see it.
export async function loadTicket(user, idOrTicketId) {
  const query = mongoose.isValidObjectId(idOrTicketId) ? { _id: idOrTicketId } : { ticketId: String(idOrTicketId).toUpperCase() };
  const ticket = await Ticket.findOne({ ...query, ...scopeFor(user) });
  // Same 404 whether it doesn't exist or isn't yours, so IDs can't be probed.
  if (!ticket) throw new ApiError(404, 'Ticket not found');
  return ticket;
}
