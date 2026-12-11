import { prisma } from '../config/db.js';

function profileCompletion(profile) {
  if (!profile) return 0;
  const fields = [
    profile.sport,
    profile.birthDate,
    profile.country,
    profile.city,
    profile.weightCategory,
    profile.heightCm,
    profile.bio,
    profile.teamName,
  ];
  return Math.round((fields.filter((value) => value !== null && value !== '').length / fields.length) * 100);
}

export async function getDashboard(userId) {
  const now = new Date();
  const [followers, following, achievements, registrations, profile, recentAchievements, upcomingRegistrations] = await Promise.all([
    prisma.follow.count({ where: { followingId: userId } }),
    prisma.follow.count({ where: { followerId: userId } }),
    prisma.achievement.count({ where: { userId } }),
    prisma.competitionRegistration.count({ where: { athleteId: userId } }),
    prisma.athleteProfile.findUnique({ where: { userId } }),
    prisma.achievement.findMany({
      where: { userId },
      select: { id: true, competitionName: true, sport: true, date: true, medal: true },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      take: 4,
    }),
    prisma.competitionRegistration.findMany({
      where: { athleteId: userId, competition: { status: 'open', date: { gte: now } } },
      select: {
        competition: {
          select: { id: true, title: true, sport: true, date: true, city: true, country: true, status: true },
        },
      },
      orderBy: { competition: { date: 'asc' } },
      take: 4,
    }),
  ]);

  return {
    stats: { followers, following, achievements, competitions: registrations, profileCompletion: profileCompletion(profile) },
    recentAchievements,
    upcomingCompetitions: upcomingRegistrations.map(({ competition }) => competition),
  };
}
