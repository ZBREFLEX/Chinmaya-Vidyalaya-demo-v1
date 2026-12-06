import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import asyncHandler from '../utils/asyncHandler.js';

const unauthorized = (res, message = 'Authentication required') =>
  res.status(401).json({ success: false, message });

/**
 * Verifies the Bearer JWT, loads the admin from MongoDB and attaches it to req.admin.
 * Deleted or inactive accounts are rejected even if their token is still valid.
 */
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return unauthorized(res);

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return unauthorized(res, 'Invalid or expired token');
  }

  const admin = await Admin.findById(decoded.id);
  if (!admin || !admin.isActive) return unauthorized(res, 'Account not found or disabled');

  req.admin = admin;
  next();
});

/**
 * Role-based authorization. Use after `protect`.
 * Example: router.use(protect, authorize('SUPER_ADMIN'))
 */
export const authorize = (...roles) => (req, res, next) => {
  if (!req.admin) return unauthorized(res);
  if (!roles.includes(req.admin.role)) {
    return res.status(403).json({ success: false, message: 'You do not have permission to perform this action' });
  }
  next();
};
