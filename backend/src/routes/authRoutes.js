import { Router } from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import { register, login, me, updateProfile, changePassword } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: process.env.NODE_ENV === 'test' ? 1000 : 50,
  standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Try again in a few minutes.' },
});
const email = body('email').isEmail().withMessage('Enter a valid email').normalizeEmail();
const strong = (f) => body(f).isLength({ min: 8 }).withMessage('Password must be at least 8 characters');

router.post('/register', limiter, [body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'), email, strong('password')], validate, register);
router.post('/login', limiter, [email, body('password').notEmpty().withMessage('Password is required')], validate, login);
router.get('/me', protect, me);
router.put('/me', protect, [body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2-80 characters'), body('email').optional().isEmail().withMessage('Enter a valid email').normalizeEmail()], validate, updateProfile);
router.put('/password', protect, [body('currentPassword').notEmpty().withMessage('Current password is required'), strong('newPassword')], validate, changePassword);

export default router;
