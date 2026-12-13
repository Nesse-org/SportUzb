import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

export function assertEmailConfigured() {
  if (env.isTest) return;
  const missing = [
    !env.BREVO_API_KEY && 'BREVO_API_KEY',
    !env.EMAIL_FROM && 'EMAIL_FROM',
  ].filter(Boolean);
  if (missing.length) {
    throw new ApiError(503, `Brevo orqali email yuborish uchun ${missing.join(', ')} ni sozlang.`, {
      code: 'EMAIL_DELIVERY_UNAVAILABLE',
    });
  }
}

export async function sendOtpEmail(email, code, purpose) {
  assertEmailConfigured();
  if (env.isTest) return;

  const subject = purpose === 'verify' ? 'ATHLETIX email tasdiqlash kodi' : 'ATHLETIX parolni tiklash kodi';
  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': env.BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: env.EMAIL_FROM_NAME, email: env.EMAIL_FROM },
        to: [{ email }],
        subject,
        textContent: `Sizning ATHLETIX tasdiqlash kodingiz: ${code}. Kod 10 daqiqa amal qiladi.`,
        htmlContent: `<p>Sizning ATHLETIX tasdiqlash kodingiz:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${code}</p><p>Kod 10 daqiqa amal qiladi. Agar bu so‘rovni siz yubormagan bo‘lsangiz, xabarni e’tiborsiz qoldiring.</p>`,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`Brevo API HTTP ${response.status}`);
  } catch (error) {
    logger.error('Brevo orqali kod yuborilmadi:', error.message);
    throw new ApiError(503, 'Emailga kod yuborilmadi. Brevo sozlamalarini tekshiring.', {
      code: 'EMAIL_DELIVERY_FAILED',
    });
  }
}
