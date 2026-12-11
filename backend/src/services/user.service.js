import { prisma } from '../config/db.js';
import { isUuid } from '../utils/uuid.js';

/** Parol hash'i hech qachon qaytarilmaydi */
export const findUserById = (id) => {
  if (!isUuid(id)) return null;
  return prisma.user.findUnique({ where: { id }, omit: { password: true } });
};

/** Faqat login uchun: parol hash'i bilan */
export const findUserWithPasswordByEmail = (email) => prisma.user.findUnique({ where: { email } });
