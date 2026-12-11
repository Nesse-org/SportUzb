import { prisma } from '../config/db.js';
import { ApiError } from '../utils/ApiError.js';

const competitionSelection = {
  id: true,
  title: true,
  description: true,
  sport: true,
  date: true,
  endDate: true,
  country: true,
  city: true,
  address: true,
  ageMin: true,
  ageMax: true,
  weightCategories: true,
  registrationDeadline: true,
  maxParticipants: true,
  participantsCount: true,
  status: true,
  createdAt: true,
  organizer: { select: { id: true, firstName: true, lastName: true, username: true } },
  organization: { select: { id: true, name: true, logoUrl: true } },
};

export async function listCompetitions({ sport, status, page, limit }) {
  const where = {
    ...(sport && { sport }),
    ...(status && { status }),
    ...(status === 'open' && { date: { gte: new Date() } }),
  };
  const [items, total] = await Promise.all([
    prisma.competition.findMany({
      where,
      select: competitionSelection,
      orderBy: [{ date: 'asc' }, { createdAt: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.competition.count({ where }),
  ]);
  return { items, total };
}

export function getCompetition(id) {
  return prisma.competition.findUnique({ where: { id }, select: competitionSelection });
}

export async function registerForCompetition(competitionId, athleteId, data) {
  return prisma.$transaction(async (transaction) => {
    const competition = await transaction.competition.findUnique({
      where: { id: competitionId },
      select: { id: true, status: true, registrationDeadline: true, maxParticipants: true, participantsCount: true },
    });
    if (!competition) throw ApiError.notFound('Musobaqa topilmadi', { code: 'COMPETITION_NOT_FOUND' });
    if (competition.status !== 'open' || competition.registrationDeadline < new Date()) {
      throw ApiError.badRequest('Musobaqaga ro‘yxatdan o‘tish yopilgan', { code: 'REGISTRATION_CLOSED' });
    }
    if (competition.maxParticipants !== null && competition.participantsCount >= competition.maxParticipants) {
      throw ApiError.conflict('Musobaqada bo‘sh joy qolmagan', { code: 'COMPETITION_FULL' });
    }

    const claimedSlot = await transaction.competition.updateMany({
      where: {
        id: competitionId,
        status: 'open',
        registrationDeadline: { gte: new Date() },
        participantsCount: competition.participantsCount,
      },
      data: { participantsCount: { increment: 1 } },
    });
    if (claimedSlot.count !== 1) {
      throw ApiError.conflict('Musobaqa ma’lumotlari yangilandi. Qayta urinib ko‘ring.', { code: 'COMPETITION_CHANGED' });
    }

    return transaction.competitionRegistration.create({
      data: { competitionId, athleteId, ...data },
    });
  });
}
