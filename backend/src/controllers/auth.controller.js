import { asyncHandler } from '../utils/asyncHandler.js';
import { created, ok } from '../utils/apiResponse.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../utils/token.js';
import { toUserJSON } from '../utils/serializers.js';
import {
  createTelegramLinkCode,
  linkTelegramAccount,
  loginUser,
  registerUser,
  requestPasswordReset,
  resendVerificationCode,
  resetPassword,
  verifyEmailAddress,
} from '../services/auth.service.js';

export const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);
  created(res, { email: user.email, emailVerificationRequired: true }, 'Emailga tasdiqlash kodi yuborildi');
});

export const login = asyncHandler(async (req, res) => {
  const user = await loginUser(req.body);
  setAuthCookie(res, signToken(user.id, user.authVersion));
  ok(res, { user: toUserJSON(user) }, 'Tizimga kirdingiz');
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await verifyEmailAddress(req.body);
  setAuthCookie(res, signToken(user.id, user.authVersion));
  ok(res, { user: toUserJSON(user) }, 'Email tasdiqlandi');
});

export const resendVerification = asyncHandler(async (req, res) => {
  await resendVerificationCode(req.body.email);
  ok(res, {}, 'Agar akkaunt tasdiqlanmagan bo‘lsa, yangi kod yuborildi');
});

export const forgotPassword = asyncHandler(async (req, res) => {
  await requestPasswordReset(req.body);
  ok(res, {}, 'Agar ma’lumotlar mos bo‘lsa, tiklash kodi yuborildi');
});

export const completePasswordReset = asyncHandler(async (req, res) => {
  await resetPassword(req.body);
  ok(res, {}, 'Parol yangilandi. Yangi parol bilan kiring.');
});

export const telegramLinkCode = asyncHandler(async (req, res) => {
  const code = await createTelegramLinkCode(req.user.id);
  res.set('Cache-Control', 'no-store');
  ok(res, { code, expiresInSeconds: 600 }, 'Telegram botda /link kodi bilan akkauntni ulang');
});

export const logout = (_req, res) => {
  clearAuthCookie(res);
  ok(res, {}, 'Tizimdan chiqdingiz');
};

export const me = (req, res) => {
  res.set('Cache-Control', 'no-store');
  ok(res, { user: toUserJSON(req.user) });
};
