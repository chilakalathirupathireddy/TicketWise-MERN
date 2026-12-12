import Ticket from '../models/Ticket.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { scopeFor } from '../utils/access.js';
import { OPEN_STATUSES, CATEGORIES, PRIORITIES, SENTIMENTS } from '../utils/constants.js';
import { shape } from './ticketController.js';
import { aiStatus } from '../services/aiService.js';

const countMap = (rows, keys) => keys.map((k) => ({ name: k, value: rows.find((r) => r._id === k)?.count || 0 }));

export const getStats = asyncHandler(async (req, res) => {
  const scope = scopeFor(req.user);
  const DAYS = 14;
  const since = new Date(); since.setHours(0, 0, 0, 0); since.setDate(since.getDate() - (DAYS - 1));
  const group = (field) => Ticket.aggregate([{ $match: scope }, { $group: { _id: `$${field}`, count: { $sum: 1 } } }]);

  const [total, open, resolved, critical, byCat, byPri, bySent, trendRows, recent, demo, overridden] = await Promise.all([
    Ticket.countDocuments(scope),
    Ticket.countDocuments({ ...scope, status: { $in: OPEN_STATUSES } }),
    Ticket.countDocuments({ ...scope, status: { $in: ['Resolved', 'Closed'] } }),
    Ticket.countDocuments({ ...scope, priority: 'Critical', status: { $in: OPEN_STATUSES } }),
    group('category'), group('priority'), group('sentiment'),
    Ticket.aggregate([{ $match: { ...scope, createdAt: { $gte: since } } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } }]),
    Ticket.find(scope).sort({ createdAt: -1 }).limit(6).populate('customerId', 'name email').populate('assignedAgentId', 'name email'),
    Ticket.countDocuments({ ...scope, isDemo: true }),
    Ticket.countDocuments({ ...scope, aiOverridden: true }),
  ]);

  const trend = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(since); d.setDate(d.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    return { date: key, label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), tickets: trendRows.find((r) => r._id === key)?.count || 0 };
  });

  const out = {
    totals: { total, open, resolved, critical },
    trend, byCategory: countMap(byCat, CATEGORIES), byPriority: countMap(byPri, PRIORITIES), bySentiment: countMap(bySent, SENTIMENTS),
    recent: recent.map(shape), includesDemoData: demo > 0,
  };

  if (req.user.role !== 'customer') {
    const aiTickets = await Ticket.countDocuments({ ...scope, ai: { $exists: true } });
    out.ai = { ...aiStatus(), analyzed: aiTickets, overridden, overrideRate: aiTickets ? Math.round((overridden / aiTickets) * 100) : 0 };
  }

  if (req.user.role === 'admin') {
    const perf = await Ticket.aggregate([
      { $match: { assignedAgentId: { $ne: null } } },
      { $group: {
        _id: '$assignedAgentId', assigned: { $sum: 1 },
        open: { $sum: { $cond: [{ $in: ['$status', OPEN_STATUSES] }, 1, 0] } },
        resolved: { $sum: { $cond: [{ $in: ['$status', ['Resolved', 'Closed']] }, 1, 0] } },
        resolutionMs: { $sum: { $cond: [{ $in: ['$status', ['Resolved', 'Closed']] }, { $subtract: ['$updatedAt', '$createdAt'] }, 0] } },
      } },
    ]);
    const agents = await User.find({ role: 'agent' }).select('name email isActive');
    out.agentPerformance = agents.map((a) => {
      const p = perf.find((x) => String(x._id) === String(a._id)) || { assigned: 0, open: 0, resolved: 0, resolutionMs: 0 };
      return { id: a._id, name: a.name, email: a.email, isActive: a.isActive, assigned: p.assigned, open: p.open, resolved: p.resolved, avgResolutionHours: p.resolved ? Math.round((p.resolutionMs / p.resolved / 36e5) * 10) / 10 : null };
    });
    out.unassigned = await Ticket.countDocuments({ assignedAgentId: null, status: { $in: OPEN_STATUSES } });
  }
  res.json({ success: true, stats: out });
});
