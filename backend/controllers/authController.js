import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import Admin from '../models/Admin.js';
import generateToken from '../utils/generateToken.js';
import asyncHandler from '../utils/asyncHandler.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Used to keep response time similar whether or not the email exists.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

const isString = (value) => typeof value === 'string';

function safeEqual(a, b) {
  const left = crypto.createHash('sha256').update(a).digest();
  const right = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(left, right);
}

function validateSetupBody({ name, email, password }) {
  const errors = [];
  if (!isString(name) || name.trim().length < 2 || name.trim().length > 100) errors.push('Name must be 2-100 characters');
  if (!isString(email) || !EMAIL_PATTERN.test(email.trim()) || email.length > 254) errors.push('A valid email is required');
  if (!isString(password) || password.length < 8 || password.length > 128 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.push('Password must be 8-128 characters and include letters and numbers');
  }
  return errors;
}

/** POST /api/auth/setup-admin — one-time creation of the first SUPER_ADMIN. */
export const setupAdmin = asyncHandler(async (req, res) => {
  const configuredKey = process.env.INITIAL_ADMIN_SETUP_KEY;
  const suppliedKey = req.get('x-setup-key');
  if (!configuredKey || !suppliedKey || !safeEqual(suppliedKey, configuredKey)) {
    return res.status(401).json({ success: false, message: 'Invalid or missing setup key' });
  }

  if (await Admin.exists({})) {
    return res.status(403).json({ success: false, message: 'Initial admin setup has already been completed' });
  }

  const errors = validateSetupBody(req.body || {});
  if (errors.length) return res.status(400).json({ success: false, message: 'Validation failed', errors });

  const admin = await Admin.create({
    name: req.body.name.trim(),
    email: req.body.email.trim(),
    password: req.body.password,
    role: 'SUPER_ADMIN',
  });

  res.status(201).json({
    success: true,
    message: 'Initial admin created successfully',
    admin: admin.toSafeObject(),
  });
});

/** POST /api/auth/admin/login */
export const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (!isString(email) || !isString(password) || !EMAIL_PATTERN.test(email.trim()) || !password || password.length > 128) {
    return res.status(400).json({ success: false, message: 'A valid email and password are required' });
  }

  const admin = await Admin.findOne({ email: email.trim().toLowerCase() }).select('+password');
  const passwordMatches = await bcrypt.compare(password, admin ? admin.password : DUMMY_HASH);
  if (!admin || !passwordMatches) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
  if (!admin.isActive) {
    return res.status(403).json({ success: false, message: 'This account has been disabled' });
  }

  admin.lastLogin = new Date();
  await Admin.updateOne({ _id: admin._id }, { lastLogin: admin.lastLogin });

  res.status(200).json({
    success: true,
    message: 'Login successful',
    token: generateToken(admin),
    admin: admin.toSafeObject(),
  });
});

/** GET /api/auth/admin/me */
export const getMe = (req, res) => {
  res.status(200).json({ success: true, admin: req.admin.toSafeObject() });
};

export const changeAdminPassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== 'string' || !currentPassword || currentPassword.length > 128) return res.status(400).json({ success: false, message: 'Enter your current password.' });
  if (typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) return res.status(400).json({ success: false, message: 'New password must be 8-128 characters and include letters and numbers.' });
  const admin = await Admin.findById(req.admin._id).select('+password');
  if (!admin || !(await admin.comparePassword(currentPassword))) return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
  if (await admin.comparePassword(newPassword)) return res.status(400).json({ success: false, message: 'Choose a new password that is different from your current password.' });
  admin.password = newPassword;
  await admin.save();
  res.status(200).json({ success: true, message: 'Password changed successfully.' });
});

/**
 * POST /api/auth/admin/logout
 * JWTs are stateless: the client discards its token. The token is NOT revoked server-side
 * and stays valid until it expires. A denylist/token-version can be added here later.
 */
export const logoutAdmin = (req, res) => {
  res.status(200).json({ success: true, message: 'Logged out. Please discard the token on the client.' });
};
