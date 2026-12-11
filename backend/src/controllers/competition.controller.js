import { asyncHandler } from '../utils/asyncHandler.js';
import { created, ok, paginated } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { getCompetition, listCompetitions, registerForCompetition } from '../services/competition.service.js';

export const getCompetitions = asyncHandler(async (req, res) => {
  const { items, total } = await listCompetitions(req.query);
  paginated(res, items, { ...req.query, total });
});

export const getCompetitionById = asyncHandler(async (req, res) => {
  const competition = await getCompetition(req.params.id);
  if (!competition) throw ApiError.notFound('Musobaqa topilmadi', { code: 'COMPETITION_NOT_FOUND' });
  ok(res, { competition });
});

export const registerAthlete = asyncHandler(async (req, res) => {
  const registration = await registerForCompetition(req.params.id, req.user.id, req.body);
  created(res, { registration }, 'Musobaqaga ro‘yxatdan o‘tdingiz');
});
