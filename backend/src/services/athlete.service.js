import { prisma } from '../config/db.js';
import { SPORTS } from '../config/constants.js';

function yearsAgo(years) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(date.getUTCFullYear() - years);
  return date;
}

function getAge(birthDate) {
  if (!birthDate) return null;
  const today = new Date();
  let age = today.getUTCFullYear() - birthDate.getUTCFullYear();
  const birthdayHasPassed =
    today.getUTCMonth() > birthDate.getUTCMonth() ||
    (today.getUTCMonth() === birthDate.getUTCMonth() && today.getUTCDate() >= birthDate.getUTCDate());
  if (!birthdayHasPassed) age -= 1;
  return age;
}

export async function getAthleteProfile(userId) {
  const [user, profile] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        username: true,
        email: true,
        role: true,
        avatarUrl: true,
        avatarPublicId: true,
        isVerifiedAccount: true,
        createdAt: true,
      },
    }),
    prisma.athleteProfile.findUnique({ where: { userId } }),
  ]);
  return { user, profile };
}

export async function getPublicAthleteProfile(userId) {
  const profile = await prisma.athleteProfile.findFirst({
    where: { userId, user: { role: 'athlete', isBanned: false } },
    select: {
      sport: true,
      birthDate: true,
      country: true,
      city: true,
      weightCategory: true,
      heightCm: true,
      experienceYears: true,
      experienceLevel: true,
      bio: true,
      teamName: true,
      statsAchievements: true,
      statsGold: true,
      statsSilver: true,
      statsBronze: true,
      statsCompetitions: true,
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          username: true,
          avatarUrl: true,
          isVerifiedAccount: true,
          createdAt: true,
          followersCount: true,
          followingCount: true,
        },
      },
    },
  });
  if (!profile) return null;

  const { user, ...athleteProfile } = profile;
  return {
    ...athleteProfile,
    age: getAge(profile.birthDate),
    user: {
      ...user,
      fullName: `${user.firstName} ${user.lastName}`,
      initials: `${user.firstName[0] || ''}${user.lastName[0] || ''}`.toUpperCase(),
      avatar: user.avatarUrl ? { url: user.avatarUrl } : {},
    },
  };
}

export async function updateAthleteProfile(userId, data) {
  const current = await prisma.athleteProfile.findUnique({ where: { userId }, select: { id: true } });
  if (!current) {
    if (!data.sport) {
      return { missingSport: true };
    }
    return {
      profile: await prisma.athleteProfile.create({
        data: { ...data, userId },
      }),
    };
  }

  return {
    profile: await prisma.athleteProfile.update({
      where: { userId },
      data,
    }),
  };
}

export async function searchAthletes(filters) {
  const {
    q,
    sport,
    location,
    country,
    city,
    weightCategory,
    experienceLevel,
    ageMin,
    ageMax,
    sort,
    page,
    limit,
  } = filters;

  const profileWhere = {
    ...(sport && { sport }),
    ...(experienceLevel && { experienceLevel }),
    ...(weightCategory && { weightCategory: { contains: weightCategory, mode: 'insensitive' } }),
    ...(country && { country: { contains: country, mode: 'insensitive' } }),
    ...(city && { city: { contains: city, mode: 'insensitive' } }),
  };

  if (ageMin !== undefined || ageMax !== undefined) {
    profileWhere.birthDate = {
      not: null,
      ...(ageMin !== undefined && { lte: yearsAgo(ageMin) }),
      ...(ageMax !== undefined && { gt: yearsAgo(ageMax + 1) }),
    };
  }

  const matchingSport = SPORTS.find((item) => item.toLowerCase() === q.toLowerCase());
  const where = {
    AND: [
      { user: { role: 'athlete', isBanned: false } },
      ...(q
        ? [{
            OR: [
              {
                user: {
                  AND: q.split(/\s+/).map((term) => ({
                    OR: [
                      { firstName: { contains: term, mode: 'insensitive' } },
                      { lastName: { contains: term, mode: 'insensitive' } },
                      { username: { contains: term, mode: 'insensitive' } },
                    ],
                  })),
                },
              },
              ...(matchingSport ? [{ sport: matchingSport }] : []),
            ],
          }]
        : []),
      ...(location
        ? [{
            OR: [
              { country: { contains: location, mode: 'insensitive' } },
              { city: { contains: location, mode: 'insensitive' } },
            ],
          }]
        : []),
    ],
    ...profileWhere,
  };

  const orderBy =
    sort === 'name'
      ? [{ user: { firstName: 'asc' } }, { user: { lastName: 'asc' } }]
      : sort === 'youngest'
        ? [{ birthDate: 'desc' }, { createdAt: 'desc' }]
        : [{ createdAt: 'desc' }];

  const [rows, total] = await Promise.all([
    prisma.athleteProfile.findMany({
      where,
      select: {
        sport: true,
        birthDate: true,
        country: true,
        city: true,
        weightCategory: true,
        heightCm: true,
        experienceYears: true,
        experienceLevel: true,
        bio: true,
        teamName: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            avatarUrl: true,
            avatarPublicId: true,
            isVerifiedAccount: true,
            createdAt: true,
          },
        },
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.athleteProfile.count({ where }),
  ]);

  const athletes = rows.map(({ user, ...profile }) => ({
    id: user.id,
    name: `${user.firstName} ${user.lastName}`,
    username: user.username,
    sport: profile.sport,
    location: [profile.city, profile.country].filter(Boolean).join(', '),
    country: profile.country,
    city: profile.city,
    age: getAge(profile.birthDate),
    weightCategory: profile.weightCategory,
    heightCm: profile.heightCm,
    experienceYears: profile.experienceYears,
    experienceLevel: profile.experienceLevel,
    bio: profile.bio,
    teamName: profile.teamName,
    verified: user.isVerifiedAccount,
    initials: `${user.firstName[0] || ''}${user.lastName[0] || ''}`.toUpperCase(),
    avatar: {
      ...(user.avatarUrl && { url: user.avatarUrl }),
      ...(user.avatarPublicId && { publicId: user.avatarPublicId }),
    },
    createdAt: user.createdAt,
  }));

  return { athletes, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } };
}
