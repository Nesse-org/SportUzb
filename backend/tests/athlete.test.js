import { afterAll, describe, expect, it } from '@jest/globals';
import request from 'supertest';
import { randomUUID } from 'node:crypto';
import app from '../src/app.js';
import { prisma } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { signToken, AUTH_COOKIE_NAME } from '../src/utils/token.js';
import { athleteSearchSchema, updateAthleteProfileSchema } from '../src/validators/athlete.validator.js';
import { createAchievementSchema } from '../src/validators/achievement.validator.js';
import { competitionQuerySchema, competitionRegistrationSchema } from '../src/validators/competition.validator.js';

describe('Athlete API validation and access control', () => {
  it('search pagination defaults and rejects invalid filters', () => {
    expect(athleteSearchSchema.parse({}).page).toBe(1);
    expect(athleteSearchSchema.parse({}).limit).toBe(12);
    expect(athleteSearchSchema.safeParse({ ageMin: '30', ageMax: '20' }).success).toBe(false);
    expect(athleteSearchSchema.safeParse({ sport: 'Chess' }).success).toBe(false);
    expect(athleteSearchSchema.safeParse({ page: '0' }).success).toBe(false);
    expect(athleteSearchSchema.safeParse({ unexpected: 'value' }).success).toBe(false);
  });

  it('profile updates accept only valid athlete fields', () => {
    expect(updateAthleteProfileSchema.safeParse({ sport: 'Boxing', bio: 'Athlete' }).success).toBe(true);
    expect(updateAthleteProfileSchema.safeParse({ heightCm: 300 }).success).toBe(false);
    expect(updateAthleteProfileSchema.safeParse({ experienceYears: 61 }).success).toBe(false);
    expect(updateAthleteProfileSchema.safeParse({ birthDate: '2999-01-01' }).success).toBe(false);
    expect(updateAthleteProfileSchema.safeParse({ role: 'admin' }).success).toBe(false);
    expect(updateAthleteProfileSchema.safeParse({}).success).toBe(false);
  });

  it('achievement and competition inputs enforce schema values and paging', () => {
    expect(createAchievementSchema.safeParse({ competitionName: 'City Cup', date: '2025-01-02', medal: 'gold' }).success).toBe(true);
    expect(createAchievementSchema.safeParse({ competitionName: 'A', date: '2999-01-01' }).success).toBe(false);
    expect(competitionQuerySchema.parse({ status: 'open' }).limit).toBe(12);
    expect(competitionQuerySchema.safeParse({ status: 'upcoming' }).success).toBe(false);
    expect(competitionRegistrationSchema.safeParse({ weightCategory: '75kg' }).success).toBe(true);
    expect(competitionRegistrationSchema.safeParse({ athleteId: 'other-user' }).success).toBe(false);
  });

  it('profile and search endpoints reject unauthenticated requests', async () => {
    for (const [method, path] of [
      ['get', '/api/v1/athletes/me/profile'],
      ['patch', '/api/v1/athletes/me/profile'],
      ['get', '/api/v1/athletes'],
      ['get', '/api/v1/achievements'],
      ['post', '/api/v1/achievements'],
      ['get', '/api/v1/dashboard/stats'],
      ['post', '/api/v1/competitions/00000000-0000-4000-8000-000000000001/registrations'],
    ]) {
      const response = method === 'get'
        ? await request(app).get(path)
        : await request(app)[method](path).send({ sport: 'Boxing' });
      expect(response.status).toBe(401);
    }
  });
});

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
if (!dbUp) console.warn('Athlete API database tests skipped (safe local/test PostgreSQL is unavailable).');

const dbIt = dbUp ? it : it.skip;
const createdUserIds = [];
const tokenCookie = (userId) => `${AUTH_COOKIE_NAME}=${signToken(userId)}`;

afterAll(async () => {
  if (createdUserIds.length) await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
  await prisma.$disconnect();
});

describe('Athlete API with PostgreSQL', () => {
  dbIt('creates/updates the authenticated athlete profile and returns paginated search results', async () => {
    const suffix = randomUUID().replaceAll('-', '').slice(0, 20);
    const athlete = await prisma.user.create({
      data: {
        firstName: 'Search',
        lastName: `Athlete${suffix.slice(0, 6)}`,
        username: `ath_${suffix}`,
        email: `ath_${suffix}@athletix-test.local`,
        password: 'not-a-login-hash',
        isEmailVerified: true,
      },
    });
    createdUserIds.push(athlete.id);

    const cookie = tokenCookie(athlete.id);
    const initial = await request(app).get('/api/v1/athletes/me/profile').set('Cookie', cookie);
    expect(initial.status).toBe(200);
    expect(initial.body.profile).toBeNull();

    const updated = await request(app)
      .patch('/api/v1/athletes/me/profile')
      .set('Cookie', cookie)
      .send({ sport: 'Boxing', city: 'Tashkent', country: 'Uzbekistan', experienceYears: 3 });
    expect(updated.status).toBe(200);
    expect(updated.body.profile).toMatchObject({ sport: 'Boxing', city: 'Tashkent', experienceYears: 3 });

    const search = await request(app)
      .get('/api/v1/athletes')
      .query({ q: athlete.username, sport: 'Boxing', location: 'Tashkent', page: 1, limit: 1 })
      .set('Cookie', cookie);
    expect(search.status).toBe(200);
    expect(search.body.items).toHaveLength(1);
    expect(search.body.items[0]).toMatchObject({ id: athlete.id, sport: 'Boxing', city: 'Tashkent' });
    expect(search.body.pagination).toMatchObject({ page: 1, limit: 1, total: 1, pages: 1 });
  });

  dbIt('does not allow a coach to read or edit an athlete profile', async () => {
    const suffix = randomUUID().replaceAll('-', '').slice(0, 20);
    const coach = await prisma.user.create({
      data: {
        firstName: 'Coach',
        lastName: 'Test',
        username: `coach_${suffix}`,
        email: `coach_${suffix}@athletix-test.local`,
        password: 'not-a-login-hash',
        role: 'coach',
      },
    });
    createdUserIds.push(coach.id);
    const cookie = tokenCookie(coach.id);

    const read = await request(app).get('/api/v1/athletes/me/profile').set('Cookie', cookie);
    const update = await request(app).patch('/api/v1/athletes/me/profile').set('Cookie', cookie).send({ sport: 'MMA' });
    expect(read.status).toBe(403);
    expect(update.status).toBe(403);
  });
});
