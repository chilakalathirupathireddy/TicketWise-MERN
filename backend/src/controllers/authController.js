import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken } from '../utils/token.js';

// Public registration ALWAYS creates a customer. Agents/admins are created by an admin.
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email })) throw new ApiError(409, 'An account with this email already exists');
  const user = await User.create({ name, email, passwordHash: await User.hashPassword(password), role: 'customer' });
  res.status(201).json({ success: true, token: signToken(user), user: user.toSafeJSON() });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await user.checkPassword(password))) throw new ApiError(401, 'Invalid email or password');
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated');
  res.json({ success: true, token: signToken(user), user: user.toSafeJSON() });
});

export const me = asyncHandler(async (req, res) => res.json({ success: true, user: req.user.toSafeJSON() }));

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  if (email && email !== req.user.email && (await User.findOne({ email }))) throw new ApiError(409, 'That email is already in use');
  if (name) req.user.name = name;
  if (email) req.user.email = email;
  await req.user.save();
  res.json({ success: true, user: req.user.toSafeJSON() });
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await user.checkPassword(req.body.currentPassword))) throw new ApiError(400, 'Current password is incorrect');
  user.passwordHash = await User.hashPassword(req.body.newPassword);
  await user.save();
  res.json({ success: true, message: 'Password updated' });
});
