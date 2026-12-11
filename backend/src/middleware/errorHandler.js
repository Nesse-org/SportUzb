import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const zodErrors = (err) =>
  err.issues.map((i) => ({ field: i.path.join('.') || 'body', message: i.message }));


/** P2002 (unique constraint) dan maydon nomlarini oladi (adapter turiga qarab joyi farq qiladi) */
function uniqueFields(err) {
  const t = err.meta?.target;
  if (Array.isArray(t)) return t;
  if (typeof t === 'string') return [t];
  const c = err.meta?.driverAdapterError?.cause;
  if (Array.isArray(c?.constraint?.fields)) return c.constraint.fields;
  // pg adapter: constraint.index = "<Model>_<field>[_<field>]_key" → maydon nomlari
  const m = /^[^_]+_(.+)_key$/.exec(c?.constraint?.index || '');
  return m ? m[1].split('_') : [];
}

/** Xatoni { status, message, code, errors } ko'rinishiga keltiradi */
function normalize(err) {
  if (err.isOperational) {
    return { status: err.statusCode, message: err.message, code: err.code, errors: err.errors };
  }
  if (err instanceof ZodError) {
    return { status: 400, message: 'Validatsiya xatosi', code: 'VALIDATION_ERROR', errors: zodErrors(err) };
  }
  // Prisma (PostgreSQL) xatolari
  if (err.name === 'PrismaClientKnownRequestError' || /^P\d{4}$/.test(err.code || '')) {
    if (err.code === 'P2002') {
      const field = uniqueFields(err)[0] || 'field';
      return { status: 409, message: `Bu ${field} allaqachon band`, code: 'DUPLICATE_KEY', errors: [{ field, message: 'Allaqachon mavjud' }] };
    }
    if (err.code === 'P2025') return { status: 404, message: 'Topilmadi', code: 'NOT_FOUND' };
    if (err.code === 'P2003') return { status: 409, message: 'Bog‘liq yozuv topilmadi yoki o‘chirib bo‘lmaydi', code: 'RELATION_CONFLICT' };
    if (err.code === 'P2023') return { status: 400, message: 'Noto‘g‘ri qiymat (ID formati)', code: 'INVALID_ID' };
    if (err.code === 'P2000') return { status: 400, message: 'Qiymat juda uzun', code: 'VALUE_TOO_LONG' };
  }
  if (err.name === 'PrismaClientValidationError') {
    return { status: 400, message: 'Noto‘g‘ri so‘rov ma’lumotlari', code: 'VALIDATION_ERROR' };
  }
  if (err.name === 'TokenExpiredError') {
    return { status: 401, message: 'Token muddati tugagan', code: 'TOKEN_EXPIRED' };
  }
  if (err.name === 'JsonWebTokenError' || err.name === 'NotBeforeError') {
    return { status: 401, message: 'Token yaroqsiz', code: 'TOKEN_INVALID' };
  }
  if (err.type === 'entity.parse.failed') {
    return { status: 400, message: 'JSON formati noto‘g‘ri', code: 'INVALID_JSON' };
  }
  if (err.type === 'entity.too.large') {
    return { status: 413, message: 'So‘rov hajmi juda katta', code: 'PAYLOAD_TOO_LARGE' };
  }
  if (err.name === 'MulterError') {
    return { status: 400, message: `Fayl yuklashda xato: ${err.message}`, code: 'UPLOAD_ERROR' };
  }
  return { status: 500, message: 'Serverda ichki xato', code: 'INTERNAL_ERROR' };
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const { status, message, code, errors } = normalize(err);

  if (status >= 500) logger.error(`${req.method} ${req.originalUrl} →`, err.stack || err);

  res.status(status).json({
    success: false,
    message,
    ...(code && { code }),
    ...(errors && { errors }),
    ...(!env.isProd && status >= 500 && { stack: err.stack }),
  });
}
