import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';

export const OTP_TTL_MS = 10 * 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;

export function createOtp() {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

export function createTelegramLinkCode() {
  return String(randomInt(0, 100_000_000)).padStart(8, '0');
}

export function hashOtp(code) {
  return createHmac('sha256', env.JWT_SECRET).update(code).digest('hex');
}

export function verifyOtp(code, expectedHash) {
  if (!/^\d{6}$/.test(code) || !expectedHash || !/^[a-f0-9]{64}$/i.test(expectedHash)) return false;
  const actual = Buffer.from(hashOtp(code), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  return timingSafeEqual(actual, expected);
}
