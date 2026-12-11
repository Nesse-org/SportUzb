import 'dotenv/config';
import { z } from 'zod';

// Test muhitida .env talab qilinmasligi uchun xavfsiz test qiymatlari
if (process.env.NODE_ENV === 'test') {
  process.env.DATABASE_URL ??= 'postgresql://postgres:postgres@127.0.0.1:5432/athletix_test';
  process.env.JWT_SECRET ??= 'test_jwt_secret_test_jwt_secret_1234567890';
}

// Core sozlamalar va OTP/bot uchun ixtiyoriy SMTP hamda Telegram sozlamalari.
const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: z.string().min(1).default('http://localhost:3000'),

  DATABASE_URL: z
    .string({ error: 'DATABASE_URL .env faylida ko‘rsatilmagan' })
    .regex(/^postgres(ql)?:\/\//, 'DATABASE_URL "postgresql://" yoki "postgres://" bilan boshlanishi kerak'),

  JWT_SECRET: z
    .string({ error: 'JWT_SECRET .env faylida ko‘rsatilmagan' })
    .min(32, 'JWT_SECRET kamida 32 belgi bo‘lishi kerak'),
  SMTP_HOST: z.string().default('smtp.gmail.com'),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z.enum(['true', 'false']).default('false').transform((value) => value === 'true'),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional(),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const lines = parsed.error.issues.map((i) => `  - ${i.path.join('.') || 'env'}: ${i.message}`);
  console.error(`\n❌ .env sozlamalarida xato:\n${lines.join('\n')}\n   .env.example faylidan nusxa oling.\n`);
  process.exit(1);
}

const e = parsed.data;

if (e.NODE_ENV === 'production' && e.JWT_SECRET.startsWith('change_me')) {
  console.error('\n❌ Production uchun JWT_SECRET ni o‘zgartiring (tasodifiy, kamida 32 belgi).\n');
  process.exit(1);
}

export const env = Object.freeze({
  ...e,
  isProd: e.NODE_ENV === 'production',
  isTest: e.NODE_ENV === 'test',
  clientOrigins: e.CLIENT_URL.split(',').map((s) => s.trim()).filter(Boolean),
});
