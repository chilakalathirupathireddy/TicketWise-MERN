import { Router } from 'express';
import { body, param } from 'express-validator';
import rateLimit from 'express-rate-limit';
import authRoutes from './authRoutes.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import * as T from '../controllers/ticketController.js';
import * as M from '../controllers/messageController.js';
import * as A from '../controllers/aiController.js';
import * as A2 from '../controllers/adminController.js';
import { getStats } from '../controllers/dashboardController.js';
import { CATEGORIES, PRIORITIES, SENTIMENTS, STATUSES, ROLES } from '../utils/constants.js';

const r = Router();
const id = param('id').isMongoId().withMessage('Invalid ID');
const staff = authorize('agent', 'admin');
const oneOf = (f, list) => body(f).optional().isIn(list).withMessage(`${f} must be one of: ${list.join(', ')}`);
const aiLimiter = rateLimit({ windowMs: 60 * 1000, limit: process.env.NODE_ENV === 'test' ? 1000 : 30, message: { success: false, message: 'Too many AI requests. Please wait a minute.' } });

r.use('/auth', authRoutes);

// ---- Tickets ----
const draft = [body('subject').trim().isLength({ min: 5, max: 150 }).withMessage('Subject must be 5-150 characters'), body('description').trim().isLength({ min: 10, max: 5000 }).withMessage('Description must be 10-5000 characters')];
r.post('/tickets', protect, authorize('customer'), [...draft, oneOf('category', CATEGORIES)], validate, T.createTicket);
r.get('/tickets', protect, T.listTickets);
r.post('/tickets/duplicates', protect, draft, validate, T.checkDuplicates);
r.get('/tickets/:id', protect, T.getTicket);
r.get('/tickets/:id/duplicates', protect, staff, T.ticketDuplicates);
r.put('/tickets/:id', protect, [oneOf('status', STATUSES), oneOf('category', CATEGORIES), oneOf('priority', PRIORITIES), oneOf('sentiment', SENTIMENTS),
  body('assignedAgentId').optional({ values: 'null' }).isMongoId().withMessage('Invalid agent ID'),
  body('subject').optional().trim().isLength({ min: 5, max: 150 }).withMessage('Subject must be 5-150 characters'),
  body('description').optional().trim().isLength({ min: 10, max: 5000 }).withMessage('Description must be 10-5000 characters'),
  body('suggestedReply').optional().isString().isLength({ max: 4000 }), body('aiSummary').optional().isString().isLength({ max: 4000 })], validate, T.updateTicket);
r.delete('/tickets/:id', protect, authorize('admin'), T.deleteTicket);

// ---- Messages ----
r.get('/tickets/:id/messages', protect, M.getMessages);
r.post('/tickets/:id/messages', protect, [body('message').trim().isLength({ min: 1, max: 4000 }).withMessage('Message must be 1-4000 characters')], validate, M.addMessage);

// ---- AI (agents/admins only) ----
const needTicket = body('ticketId').notEmpty().withMessage('ticketId is required');
r.get('/ai/status', protect, staff, A.status);
r.post('/ai/analyze', protect, staff, aiLimiter, A.analyze);
r.post('/ai/reply', protect, staff, aiLimiter, [needTicket], validate, A.reply);
r.post('/ai/summarize', protect, staff, aiLimiter, [needTicket], validate, A.summarize);

// ---- Dashboard ----
r.get('/dashboard/stats', protect, getStats);

// ---- Admin ----
r.get('/admin/users', protect, authorize('admin'), A2.listUsers);
r.post('/admin/users', protect, authorize('admin'), [body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'), body('email').isEmail().withMessage('Enter a valid email').normalizeEmail(), body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'), body('role').isIn(ROLES).withMessage('Invalid role')], validate, A2.createUser);
r.put('/admin/users/:id', protect, authorize('admin'), [id, oneOf('role', ROLES), body('isActive').optional().isBoolean().withMessage('isActive must be true or false').toBoolean(), body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters')], validate, A2.updateUser);
r.put('/admin/assign-agent', protect, authorize('admin'), [body('ticketId').notEmpty().withMessage('ticketId is required'), body('agentId').optional({ values: 'null' }).isMongoId().withMessage('Invalid agent ID')], validate, A2.assignAgent);

export default r;
