import { describe, it, expect, afterAll } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import app from '../src/app.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { sanitize } from '../src/middleware/sanitize.js';
import { validate } from '../src/middleware/validate.js';
import { createLimiter } from '../src/middleware/rateLimiter.js';
import { ApiError } from '../src/utils/ApiError.js';
import { asyncHandler } from '../src/utils/asyncHandler.js';
import { prisma, explainDbError } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { buildParticipantsKey } from '../src/utils/conversation.js';
import { toUserJSON } from '../src/utils/serializers.js';

describe('Server va umumiy middleware', () => {
  it('GET / ishlaydi', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('ATHLETIX API');
  });

  it('DB ulanmagan bo‘lsa /health 503 qaytaradi', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(503);
    expect(res.body.database).toBe('disconnected');
  });

  it('noma’lum yo‘nalish 404 JSON qaytaradi', async () => {
    const res = await request(app).get('/api/v1/yoq');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ success: false, code: 'ROUTE_NOT_FOUND' });
  });

  it('Helmet headerlari qo‘yilgan, x-powered-by yo‘q', async () => {
    const res = await request(app).get('/');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('buzuq JSON 400 qaytaradi', async () => {
    const res = await request(app).post('/api/v1/health').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('INVALID_JSON');
  });

  it('CORS: ruxsat etilgan origin', async () => {
    const res = await request(app).get('/').set('Origin', 'http://localhost:3000');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });
});

describe('Error handler, validate, sanitize, rate limit', () => {
  const mini = express();
  mini.use(express.json());
  mini.use(sanitize);
  mini.get('/api-error', (_r, _s, next) => next(ApiError.forbidden('Taqiqlangan')));
  mini.get('/boom', asyncHandler(async () => { throw new Error('maxfiy ichki xato'); }));
  mini.post('/zod', validate({ body: z.object({ email: z.string().email() }) }), (req, res) => res.json(req.body));
  mini.post('/echo', (req, res) => res.json(req.body));
  mini.get('/dup', (_r, _s, next) => next(Object.assign(new Error('dup'), { name: 'PrismaClientKnownRequestError', code: 'P2002', meta: { target: ['email'] } })));
  mini.use(errorHandler);

  it('ApiError → to‘g‘ri status', async () => {
    const res = await request(mini).get('/api-error');
    expect(res.status).toBe(403);
    expect(res.body.message).toBe('Taqiqlangan');
  });

  it('kutilmagan xato 500, lekin xabar matni ichki ma’lumotni oshkor qilmaydi', async () => {
    const res = await request(mini).get('/boom');
    expect(res.status).toBe(500);
    expect(res.body.message).toBe('Serverda ichki xato');
  });

  it('Zod validatsiya 400 + maydon xatolari', async () => {
    const res = await request(mini).post('/zod').send({ email: 'notmail' });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.errors[0].field).toBe('email');
    const good = await request(mini).post('/zod').send({ email: 'a@b.co' });
    expect(good.status).toBe(200);
  });

  it('unique constraint (Prisma P2002) → 409', async () => {
    const res = await request(mini).get('/dup');
    expect(res.status).toBe(409);
    expect(res.body.code).toBe('DUPLICATE_KEY');
  });

  it('Prisma P2025 → 404, P2023 → 400', async () => {
    const mk = (code) => (_r, _s, next) => next(Object.assign(new Error(code), { name: 'PrismaClientKnownRequestError', code }));
    const e = express();
    e.get('/nf', mk('P2025'));
    e.get('/bad', mk('P2023'));
    e.use(errorHandler);
    expect((await request(e).get('/nf')).status).toBe(404);
    expect((await request(e).get('/bad')).body.code).toBe('INVALID_ID');
  });

  it('sanitize: $ va . kalitlari olib tashlanadi', async () => {
    const res = await request(mini).post('/echo').send({ email: { $gt: '' }, 'a.b': 1, ok: 'yes', nested: { $ne: 1, keep: 2 } });
    expect(res.body).toEqual({ email: {}, ok: 'yes', nested: { keep: 2 } });
  });

  it('rate limiter limitdan keyin 429 qaytaradi', async () => {
    const lim = express();
    lim.use(createLimiter({ limit: 2, skip: () => false }));
    lim.get('/', (_r, res) => res.json({ ok: true }));
    expect((await request(lim).get('/')).status).toBe(200);
    expect((await request(lim).get('/')).status).toBe(200);
    const res = await request(lim).get('/');
    expect(res.status).toBe(429);
    expect(res.body.code).toBe('RATE_LIMITED');
  });
});

const CORE_MODELS = ['User','AthleteProfile','CoachProfile','Organization','Post','Comment','Follow','Achievement','Competition','CompetitionRegistration','Conversation','Message','Notification','CoachInvitation','RefreshToken'];

describe('Prisma schema (DBsiz)', () => {
  it('barcha 15 ta asosiy model Prisma schema’da mavjud', () => {
    for (const n of CORE_MODELS) expect(Prisma.ModelName[n]).toBe(n);
    expect(CORE_MODELS).toHaveLength(15);
  });

  it('participantsKey tartibga bog‘liq emas', () => {
    const a = randomUUID(), b = randomUUID();
    expect(buildParticipantsKey(a, b)).toBe(buildParticipantsKey(b, a));
  });

  it('toUserJSON: parol/tokenlar yo‘q, avatar obyekt, fullName bor, null maydonlar tushiriladi', () => {
    const json = toUserJSON({
      id: randomUUID(), firstName: 'Ali', lastName: 'Valiyev', password: 'HASH', passwordResetToken: 'x', emailVerificationToken: 'y',
      telegramChatId: '12345', telegramLinkToken: 'z', authVersion: 1, emailVerificationAttempts: 2,
      avatarUrl: 'https://x/a.jpg', avatarPublicId: 'pid', banReason: null, lastSeenAt: null, role: 'athlete',
    });
    expect(json.password).toBeUndefined();
    expect(json.passwordResetToken).toBeUndefined();
    expect(json.emailVerificationToken).toBeUndefined();
    expect(json.telegramChatId).toBeUndefined();
    expect(json.telegramLinkToken).toBeUndefined();
    expect(json.authVersion).toBeUndefined();
    expect(json.emailVerificationAttempts).toBeUndefined();
    expect(json.avatarUrl).toBeUndefined();
    expect(json.avatar).toEqual({ url: 'https://x/a.jpg', publicId: 'pid' });
    expect(json.fullName).toBe('Ali Valiyev');
    expect('banReason' in json).toBe(false);
    expect(toUserJSON({ firstName: 'A', lastName: 'B' }).avatar).toEqual({});
  });

  it('explainDbError tushunarli maslahat qaytaradi', () => {
    expect(explainDbError({ code: '28P01', message: 'x' })).toMatch(/parol/i);
    expect(explainDbError({ message: 'connect ECONNREFUSED 127.0.0.1:5432' })).toMatch(/PostgreSQL/);
    expect(explainDbError({ code: '3D000', message: 'x' })).toMatch(/Baza/);
    expect(explainDbError({ message: 'boshqa' })).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Bazali testlar (haqiqiy PostgreSQL): faqat lokal yoki nomida "test" bor bazada, migratsiya qo'llangan bo'lsa.
// ---------------------------------------------------------------------------
const uri = env.DATABASE_URL;
const isSafeDb = /\/\/[^/]*@?(127\.0\.0\.1|localhost)[:/]/.test(uri) || /\/[^/?]*test[^/?]*(\?|$)/i.test(uri);
let dbUp = false;
if (isSafeDb) {
  try {
    await prisma.$queryRaw`SELECT 1 FROM "User" LIMIT 1`;
    dbUp = true;
  } catch {
    dbUp = false;
  }
}
if (!dbUp) console.warn('⚠️  Foundation testlarining bazali qismi o‘tkazib yuborildi (lokal/test PostgreSQL yoki migratsiya topilmadi: npm run db:deploy).');
const dbIt = dbUp ? it : it.skip;

const TAG = '@foundation-test.local';
const cleanup = () => prisma.user.deleteMany({ where: { email: { endsWith: TAG } } });
if (dbUp) await cleanup();
afterAll(async () => {
  if (dbUp) await cleanup();
  await prisma.$disconnect();
});

describe('PostgreSQL: 15 ta model bo‘yicha sxema va cheklovlar', () => {
  const mkUser = (n, extra = {}) =>
    prisma.user.create({ data: { firstName: 'Test', lastName: `User${n}`, username: `fnd_${n}`, email: `f${n}${TAG}`, password: 'x'.repeat(60), ...extra } });
  const reject = async (p) => { try { await p; } catch (e) { return e; } return null; };

  dbIt('barcha modellar uchun yozuv yaratish va bog‘lash ishlaydi (migratsiya ↔ schema mosligi)', async () => {
    const [a, b, c, o] = await Promise.all([mkUser(1), mkUser(2, { role: 'coach' }), mkUser(3), mkUser(4, { role: 'organization' })]);
    const org = await prisma.organization.create({
      data: { ownerId: o.id, name: 'Club', sports: ['Boxing', 'Judo'], teams: { create: [{ name: 'Main', sport: 'Boxing', athletes: { create: [{ athleteId: a.id }] } }] } },
      include: { teams: { include: { athletes: true } } },
    });
    expect(org.teams[0].athletes).toHaveLength(1);

    const athlete = await prisma.athleteProfile.create({ data: { userId: a.id, sport: 'Boxing', experienceLevel: 'semi-pro', coachId: b.id, organizationId: org.id, statsGold: 2 } });
    expect(athlete.experienceLevel).toBe('semi-pro');

    const coach = await prisma.coachProfile.create({
      data: { userId: b.id, sports: ['Boxing', 'MMA'], licenses: { create: [{ title: 'Level 1', year: 2020 }] }, teamMembers: { create: [{ athleteId: a.id }] }, savedAthletes: { create: [{ athleteId: c.id }] } },
      include: { licenses: true, teamMembers: true, savedAthletes: true },
    });
    expect(coach.sports).toEqual(['Boxing', 'MMA']);
    expect(coach.licenses).toHaveLength(1);

    const post = await prisma.post.create({
      data: { authorId: a.id, content: 'Salom', images: { create: [{ url: 'https://x/1.jpg', position: 0 }] }, likes: { create: [{ userId: c.id }] }, reports: { create: [{ reporterId: c.id, reason: 'spam' }] } },
      include: { images: true, likes: true, reports: true },
    });
    expect([post.images.length, post.likes.length, post.reports.length]).toEqual([1, 1, 1]);
    await prisma.comment.create({ data: { postId: post.id, authorId: c.id, content: 'Zo‘r' } });
    await prisma.follow.create({ data: { followerId: c.id, followingId: a.id } });
    await prisma.achievement.create({ data: { userId: a.id, competitionName: 'Cup', date: new Date('2024-05-01'), medal: 'gold', place: 1, sport: 'Boxing' } });

    const date = new Date(Date.now() + 30 * 86400000);
    const comp = await prisma.competition.create({ data: { title: 'Open Cup', sport: 'Judo', date, registrationDeadline: new Date(date.getTime() - 86400000), organizerId: o.id, organizationId: org.id, weightCategories: ['60kg', '66kg'], ageMin: 18, ageMax: 30 } });
    expect(comp.weightCategories).toEqual(['60kg', '66kg']);
    await prisma.competitionRegistration.create({ data: { competitionId: comp.id, athleteId: a.id } });
    await prisma.coachInvitation.create({ data: { coachId: b.id, athleteId: c.id, message: 'Qo‘shiling' } });

    const conv = await prisma.conversation.create({ data: { participantsKey: buildParticipantsKey(a.id, c.id), participants: { create: [{ userId: a.id }, { userId: c.id, unreadCount: 1 }] } } });
    const msg = await prisma.message.create({ data: { conversationId: conv.id, senderId: a.id, content: 'Salom' } });
    await prisma.conversation.update({ where: { id: conv.id }, data: { lastMessageId: msg.id } });
    await prisma.notification.create({ data: { recipientId: a.id, senderId: c.id, type: 'follow', entityKind: 'user', entityId: c.id } });
    await prisma.refreshToken.create({ data: { userId: a.id, tokenHash: randomUUID(), family: randomUUID(), expiresAt: new Date(Date.now() + 1e6) } });

    // User o'chirilganda bog'liq yozuvlar cascade bilan ketadi
    await prisma.user.delete({ where: { id: a.id } });
    expect(await prisma.athleteProfile.count({ where: { userId: a.id } })).toBe(0);
    expect(await prisma.post.count({ where: { id: post.id } })).toBe(0);
    expect(await prisma.message.count({ where: { id: msg.id } })).toBe(0);
  });

  dbIt('unique cheklovlar: email, username, follow juftligi, ro‘yxatga olish → P2002', async () => {
    const [a, b] = await Promise.all([mkUser(11), mkUser(12)]);
    expect((await reject(mkUser(13, { email: `f11${TAG}` })))?.code).toBe('P2002');
    expect((await reject(mkUser(11, { email: `f14${TAG}` })))?.code).toBe('P2002');
    await prisma.follow.create({ data: { followerId: a.id, followingId: b.id } });
    expect((await reject(prisma.follow.create({ data: { followerId: a.id, followingId: b.id } })))?.code).toBe('P2002');
  });

  dbIt('o‘ziga obuna/taklif DB darajasida rad etiladi; bitta juftlikka bitta pending taklif', async () => {
    const [a, b] = await Promise.all([mkUser(21), mkUser(22)]);
    expect(await reject(prisma.follow.create({ data: { followerId: a.id, followingId: a.id } }))).not.toBeNull();
    expect(await reject(prisma.coachInvitation.create({ data: { coachId: a.id, athleteId: a.id } }))).not.toBeNull();

    const inv = await prisma.coachInvitation.create({ data: { coachId: a.id, athleteId: b.id } });
    expect(await reject(prisma.coachInvitation.create({ data: { coachId: a.id, athleteId: b.id } }))).not.toBeNull();
    await prisma.coachInvitation.update({ where: { id: inv.id }, data: { status: 'declined' } });
    await prisma.coachInvitation.create({ data: { coachId: a.id, athleteId: b.id } }); // eskisi pending emas — ruxsat
  });

  dbIt('musobaqa sanalari, yosh oralig‘i va noto‘g‘ri enum/UUID rad etiladi', async () => {
    const o = await mkUser(31);
    const date = new Date(Date.now() + 30 * 86400000);
    const base = { title: 'Cup', sport: 'Judo', date, registrationDeadline: new Date(date.getTime() - 1000), organizerId: o.id };
    expect(await reject(prisma.competition.create({ data: { ...base, registrationDeadline: new Date(date.getTime() + 86400000) } }))).not.toBeNull();
    expect(await reject(prisma.competition.create({ data: { ...base, endDate: new Date(date.getTime() - 86400000) } }))).not.toBeNull();
    expect(await reject(prisma.competition.create({ data: { ...base, ageMin: 30, ageMax: 18 } }))).not.toBeNull();
    expect(await reject(prisma.competition.create({ data: { ...base, sport: 'Chess' } }))).not.toBeNull();
    expect(await reject(prisma.user.findUnique({ where: { id: 'not-a-uuid' } }))).not.toBeNull();
  });

  dbIt('/health: ulangandan keyin 200', async () => {
    const { connectDB } = await import('../src/config/db.js');
    await connectDB();
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.database).toBe('connected');
  });
});
