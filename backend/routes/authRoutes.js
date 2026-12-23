import express from 'express';
import rateLimit from 'express-rate-limit';
import { setupAdmin, loginAdmin, getMe, logoutAdmin, changeAdminPassword } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Throttle credential-guessing against login and the one-time setup endpoint.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again later.' },
});

router.post('/setup-admin', authLimiter, setupAdmin);
router.post('/admin/login', authLimiter, loginAdmin);
router.get('/admin/me', protect, getMe);
router.post('/admin/logout', protect, logoutAdmin);
router.put('/admin/password', protect, authLimiter, changeAdminPassword);

export default router;
