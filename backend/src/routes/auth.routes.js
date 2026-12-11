import { Router } from 'express';
import {
  completePasswordReset,
  forgotPassword,
  login,
  logout,
  me,
  register,
  resendVerification,
  telegramLinkCode,
  verifyEmail,
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authLimiter, validate({ body: registerSchema }), register);
router.post('/login', authLimiter, validate({ body: loginSchema }), login);
router.post('/verify-email', authLimiter, validate({ body: verifyEmailSchema }), verifyEmail);
router.post('/resend-verification', authLimiter, validate({ body: resendVerificationSchema }), resendVerification);
router.post('/forgot-password', authLimiter, validate({ body: forgotPasswordSchema }), forgotPassword);
router.post('/reset-password', authLimiter, validate({ body: resetPasswordSchema }), completePasswordReset);
router.post('/telegram/link-code', protect, authLimiter, telegramLinkCode);
router.post('/logout', logout);
router.get('/me', protect, me);

export default router;
