import bcrypt from 'bcrypt';
import { prisma } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';
import { createOtp, createTelegramLinkCode as generateTelegramLinkCode, hashOtp, OTP_MAX_ATTEMPTS, OTP_TTL_MS, verifyOtp } from '../utils/otp.js';
import { findUserById, findUserWithPasswordByEmail } from './user.service.js';
import { assertEmailConfigured, sendOtpEmail } from './email.service.js';
import { isTelegramReady, sendTelegramCode } from './telegram.service.js';

const BCRYPT_COST = 12;
const CODE_ERROR = 'Kod noto‘g‘ri yoki muddati tugagan';

// Email topilmasa ham bcrypt ishlatiladi — javob vaqtidan email mavjudligini bilib bo‘lmaydi.
let dummyHash;
const getDummyHash = () => (dummyHash ??= bcrypt.hash('athletix-dummy-password', BCRYPT_COST));
const expiration = () => new Date(Date.now() + OTP_TTL_MS);
const normalizedEmail = (email) => email.trim().toLowerCase();

async function deliverOtp(user, code, purpose, channel) {
  if (channel === 'email') return sendOtpEmail(user.email, code, purpose);
  if (!user.telegramChatId || !isTelegramReady()) {
    throw new ApiError(503, 'Telegram akkaunti ulanmagan yoki bot sozlanmagan.', {
      code: 'TELEGRAM_DELIVERY_UNAVAILABLE',
    });
  }
  return sendTelegramCode(user.telegramChatId, code, purpose);
}

async function storeOtp(userId, purpose, channel = 'email') {
  const code = createOtp();
  const tokenHash = hashOtp(code);
  const expiresAt = expiration();
  const data = purpose === 'verify'
    ? { emailVerificationToken: tokenHash, emailVerificationExpires: expiresAt, emailVerificationAttempts: 0 }
    : { passwordResetToken: tokenHash, passwordResetExpires: expiresAt, passwordResetAttempts: 0 };

  const user = await prisma.user.update({ where: { id: userId }, data });
  try {
    await deliverOtp(user, code, purpose, channel);
  } catch (error) {
    const clearData = purpose === 'verify'
      ? { emailVerificationToken: null, emailVerificationExpires: null }
      : { passwordResetToken: null, passwordResetExpires: null };
    await prisma.user.updateMany({
      where: { id: userId, [purpose === 'verify' ? 'emailVerificationToken' : 'passwordResetToken']: tokenHash },
      data: clearData,
    });
    throw error;
  }
}

export async function registerUser({ firstName, lastName, username, email, password, role }) {
  assertEmailConfigured();
  const normalized = normalizedEmail(email);
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  const code = createOtp();
  const user = await prisma.user.create({
    data: {
      firstName,
      lastName,
      username: username.toLowerCase(),
      email: normalized,
      password: passwordHash,
      role,
      emailVerificationToken: hashOtp(code),
      emailVerificationExpires: expiration(),
      emailVerificationAttempts: 0,
    },
    select: { id: true, email: true },
  });

  try {
    await sendOtpEmail(user.email, code, 'verify');
  } catch (error) {
    await prisma.user.delete({ where: { id: user.id } });
    throw error;
  }

  return user;
}

export async function verifyEmailAddress({ email, code }) {
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail(email) } });
  const now = new Date();
  if (
    !user ||
    user.isEmailVerified ||
    !user.emailVerificationExpires ||
    user.emailVerificationExpires <= now ||
    user.emailVerificationAttempts >= OTP_MAX_ATTEMPTS
  ) {
    throw ApiError.badRequest(CODE_ERROR, { code: 'INVALID_OR_EXPIRED_CODE' });
  }

  if (!verifyOtp(code, user.emailVerificationToken)) {
    const attempts = user.emailVerificationAttempts + 1;
    await prisma.user.updateMany({
      where: { id: user.id, emailVerificationToken: user.emailVerificationToken },
      data: {
        emailVerificationAttempts: { increment: 1 },
        ...(attempts >= OTP_MAX_ATTEMPTS
          ? { emailVerificationToken: null, emailVerificationExpires: null }
          : {}),
      },
    });
    throw ApiError.badRequest(CODE_ERROR, { code: 'INVALID_OR_EXPIRED_CODE' });
  }

  const updated = await prisma.user.updateMany({
    where: {
      id: user.id,
      isEmailVerified: false,
      emailVerificationToken: user.emailVerificationToken,
      emailVerificationExpires: { gt: now },
      emailVerificationAttempts: { lt: OTP_MAX_ATTEMPTS },
    },
    data: {
      isEmailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpires: null,
      emailVerificationAttempts: 0,
    },
  });
  if (updated.count !== 1) throw ApiError.badRequest(CODE_ERROR, { code: 'INVALID_OR_EXPIRED_CODE' });
  return findUserById(user.id);
}

export async function resendVerificationCode(email) {
  assertEmailConfigured();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail(email) } });
  if (!user || user.isEmailVerified) return;
  await storeOtp(user.id, 'verify');
}

export async function requestPasswordReset({ email, channel }) {
  if (channel === 'email') assertEmailConfigured();
  else if (!isTelegramReady()) {
    throw new ApiError(503, 'Telegram bot hozircha ishlamayapti.', { code: 'TELEGRAM_DELIVERY_UNAVAILABLE' });
  }

  const user = await prisma.user.findUnique({ where: { email: normalizedEmail(email) } });
  if (!user || !user.isEmailVerified || (channel === 'telegram' && !user.telegramChatId)) return;
  await storeOtp(user.id, 'reset', channel);
}

export async function requestTelegramPasswordReset(chatId) {
  const user = await prisma.user.findUnique({ where: { telegramChatId: String(chatId) } });
  if (!user || !user.isEmailVerified) return false;
  await storeOtp(user.id, 'reset', 'telegram');
  return true;
}

export async function resetPassword({ email, code, password }) {
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail(email) } });
  const now = new Date();
  if (
    !user ||
    !user.passwordResetExpires ||
    user.passwordResetExpires <= now ||
    user.passwordResetAttempts >= OTP_MAX_ATTEMPTS
  ) {
    throw ApiError.badRequest(CODE_ERROR, { code: 'INVALID_OR_EXPIRED_CODE' });
  }

  if (!verifyOtp(code, user.passwordResetToken)) {
    const attempts = user.passwordResetAttempts + 1;
    await prisma.user.updateMany({
      where: { id: user.id, passwordResetToken: user.passwordResetToken },
      data: {
        passwordResetAttempts: { increment: 1 },
        ...(attempts >= OTP_MAX_ATTEMPTS
          ? { passwordResetToken: null, passwordResetExpires: null }
          : {}),
      },
    });
    throw ApiError.badRequest(CODE_ERROR, { code: 'INVALID_OR_EXPIRED_CODE' });
  }

  const updated = await prisma.user.updateMany({
    where: {
      id: user.id,
      passwordResetToken: user.passwordResetToken,
      passwordResetExpires: { gt: now },
      passwordResetAttempts: { lt: OTP_MAX_ATTEMPTS },
    },
    data: {
      password: await bcrypt.hash(password, BCRYPT_COST),
      passwordResetToken: null,
      passwordResetExpires: null,
      passwordResetAttempts: 0,
      authVersion: { increment: 1 },
    },
  });
  if (updated.count !== 1) throw ApiError.badRequest(CODE_ERROR, { code: 'INVALID_OR_EXPIRED_CODE' });
}

export async function createTelegramLinkCode(userId) {
  const code = generateTelegramLinkCode();
  await prisma.user.update({
    where: { id: userId },
    data: { telegramLinkToken: hashOtp(code), telegramLinkExpires: expiration() },
  });
  return code;
}

export async function linkTelegramAccount(chatId, code) {
  if (!/^\d{8}$/.test(code)) {
    throw ApiError.badRequest('Bog‘lash kodi noto‘g‘ri yoki muddati tugagan.', { code: 'INVALID_LINK_CODE' });
  }
  const tokenHash = hashOtp(code);
  const user = await prisma.user.findUnique({ where: { telegramLinkToken: tokenHash } });
  const now = new Date();
  if (!user || !user.telegramLinkExpires || user.telegramLinkExpires <= now) {
    throw ApiError.badRequest('Bog‘lash kodi noto‘g‘ri yoki muddati tugagan.', { code: 'INVALID_LINK_CODE' });
  }

  const linked = await prisma.user.updateMany({
    where: { id: user.id, telegramLinkToken: tokenHash, telegramLinkExpires: { gt: now } },
    data: { telegramChatId: String(chatId), telegramLinkToken: null, telegramLinkExpires: null },
  });
  if (linked.count !== 1) {
    throw ApiError.badRequest('Bog‘lash kodi noto‘g‘ri yoki muddati tugagan.', { code: 'INVALID_LINK_CODE' });
  }
  return findUserById(user.id);
}

export async function loginUser({ email, password }) {
  const found = await findUserWithPasswordByEmail(normalizedEmail(email));

  let valid = false;
  if (found) valid = await bcrypt.compare(password, found.password);
  else await bcrypt.compare(password, await getDummyHash());

  if (!valid) throw ApiError.unauthorized('Email yoki parol noto‘g‘ri', { code: 'INVALID_CREDENTIALS' });
  if (found.isBanned) throw ApiError.forbidden('Hisobingiz bloklangan', { code: 'ACCOUNT_BANNED' });
  if (!found.isEmailVerified) {
    throw ApiError.forbidden('Avval emailingizni tasdiqlang.', { code: 'EMAIL_NOT_VERIFIED' });
  }

  const { password: _omit, ...user } = found;
  return user;
}
