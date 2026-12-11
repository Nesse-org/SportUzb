import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

let transporter;

export function assertSmtpConfigured() {
  if (env.isTest) return;
  const missing = [
    !env.SMTP_HOST && 'SMTP_HOST',
    !env.SMTP_USER && 'SMTP_USER',
    !env.SMTP_PASS && 'SMTP_PASS',
  ].filter(Boolean);
  if (missing.length) {
    throw new ApiError(503, `Gmail SMTP uchun ${missing.join(', ')} ni backend/.env ga kiriting.`, {
      code: 'EMAIL_DELIVERY_UNAVAILABLE',
    });
  }
}

function getTransporter() {
  assertSmtpConfigured();
  if (env.isTest) return null;
  transporter ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
  return transporter;
}

export async function sendOtpEmail(email, code, purpose) {
  const mailer = getTransporter();
  if (!mailer) return;

  const subject = purpose === 'verify' ? 'ATHLETIX email tasdiqlash kodi' : 'ATHLETIX parolni tiklash kodi';
  try {
    await mailer.sendMail({
      from: env.SMTP_FROM || env.SMTP_USER,
      to: email,
      subject,
      text: `Sizning ATHLETIX tasdiqlash kodingiz: ${code}. Kod 10 daqiqa amal qiladi.`,
      html: `<p>Sizning ATHLETIX tasdiqlash kodingiz:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p><p>Kod 10 daqiqa amal qiladi. Agar bu so‘rovni siz yubormagan bo‘lsangiz, xabarni e’tiborsiz qoldiring.</p>`,
    });
  } catch (error) {
    logger.error('SMTP orqali kod yuborilmadi:', error.message);
    throw new ApiError(503, 'Emailga kod yuborilmadi. SMTP sozlamalarini tekshiring.', {
      code: 'EMAIL_DELIVERY_FAILED',
    });
  }
}
