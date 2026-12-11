import { prisma } from '../config/db.js';

export function listAchievements(userId, { page, limit }) {
  const where = { userId };
  return Promise.all([
    prisma.achievement.findMany({
      where,
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.achievement.count({ where }),
    prisma.achievement.groupBy({
      by: ['medal'],
      where,
      _count: { _all: true },
    }),
  ]);
}

export function createAchievement(userId, data) {
  return prisma.achievement.create({
    data: { ...data, userId },
  });
}

export async function deleteAchievement(userId, id) {
  const result = await prisma.achievement.deleteMany({ where: { id, userId } });
  return result.count > 0;
}
