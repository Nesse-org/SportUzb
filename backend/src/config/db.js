import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

// Prisma ulanishni dangasa (birinchi so'rovda) ochadi, shuning uchun import qilish bazani talab qilmaydi.
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: env.DATABASE_URL, max: 20, connectionTimeoutMillis: 10000 }),
});

export default prisma;
export { prisma };

let state = 'disconnected';

/** PostgreSQL xatolariga tushunarli maslahat beradi */
export function explainDbError(err) {
  const msg = String(err?.message || '');
  const code = err?.code || err?.cause?.code;
  if (code === '28P01' || /password authentication failed/i.test(msg)) {
    return 'Login/parol noto‘g‘ri. DATABASE_URL dagi foydalanuvchi va parolni tekshiring (maxsus belgilar URL-encode qilinadi, masalan @ → %40).';
  }
  if (code === '3D000' || /database .* does not exist/i.test(msg)) {
    return 'Baza mavjud emas. Avval yarating: createdb athletix (yoki psql ichida CREATE DATABASE athletix;).';
  }
  if (code === 'ECONNREFUSED' || /ECONNREFUSED/i.test(msg)) {
    return 'PostgreSQL ishlamayapti yoki port noto‘g‘ri (standart 5432). Serverni ishga tushiring yoki DATABASE_URL ni tekshiring.';
  }
  if (code === 'ENOTFOUND' || /ENOTFOUND/i.test(msg)) {
    return 'DATABASE_URL dagi host topilmadi. Host nomini tekshiring.';
  }
  if (/timeout|ETIMEDOUT/i.test(msg)) {
    return 'Ulanish vaqti tugadi. Tarmoq/firewall/VPN ni tekshiring.';
  }
  if (/relation .* does not exist|does not exist in the current database/i.test(msg)) {
    return 'Jadvallar yo‘q. Migratsiyani ishga tushiring: npm run db:deploy (yoki npm run db:migrate).';
  }
  return null;
}

const safeTarget = () => {
  try {
    const u = new URL(env.DATABASE_URL);
    return `${u.hostname}:${u.port || 5432}${u.pathname}`;
  } catch {
    return 'postgresql';
  }
};

export async function connectDB() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    state = 'connected';
    logger.info(`PostgreSQL ulandi: ${safeTarget()}`);
    return prisma;
  } catch (err) {
    state = 'disconnected';
    logger.error('PostgreSQL ulanishida xato:', err.message);
    const hint = explainDbError(err);
    if (hint) logger.warn(`Maslahat: ${hint}`);
    throw err;
  }
}

export async function disconnectDB() {
  state = 'disconnected';
  await prisma.$disconnect();
}

/** Sinxron holat bayrog'i (connectDB muvaffaqiyatli bo'lgandan keyin 'connected') */
export const dbState = () => state;

/** Haqiqiy ping: ulanish uzilgan bo'lsa holatni 'disconnected' ga o'tkazadi */
export async function pingDB() {
  if (state !== 'connected') return state;
  try {
    await prisma.$queryRaw`SELECT 1`;
    return 'connected';
  } catch (err) {
    logger.warn('PostgreSQL ping xatosi:', err.message);
    state = 'disconnected';
    return state;
  }
}
