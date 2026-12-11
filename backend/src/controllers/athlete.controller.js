import { authorize } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ok, paginated } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { toUserJSON } from '../utils/serializers.js';
import { getAthleteProfile, getPublicAthleteProfile, searchAthletes, updateAthleteProfile } from '../services/athlete.service.js';

export const getMyAthleteProfile = asyncHandler(async (req, res) => {
  const result = await getAthleteProfile(req.user.id);
  res.set('Cache-Control', 'no-store');
  ok(res, { user: toUserJSON(result.user), profile: result.profile });
});

export const patchMyAthleteProfile = [
  authorize('athlete'),
  asyncHandler(async (req, res) => {
    const result = await updateAthleteProfile(req.user.id, req.body);
    if (result.missingSport) {
      throw ApiError.badRequest('Profil yaratish uchun sport turini tanlang', { code: 'SPORT_REQUIRED' });
    }
    ok(res, { profile: result.profile }, 'Profil saqlandi');
  }),
];

export const listAthletes = asyncHandler(async (req, res) => {
  const result = await searchAthletes(req.query);
  paginated(res, result.athletes, result.pagination);
});

export const listFeaturedAthletes = asyncHandler(async (_req, res) => {
  const result = await searchAthletes({ q: '', page: 1, limit: 3, sort: 'recent' });
  ok(res, { athletes: result.athletes });
});

export const getAthleteById = asyncHandler(async (req, res) => {
  const athlete = await getPublicAthleteProfile(req.params.id);
  if (!athlete) throw ApiError.notFound('Sportchi topilmadi', { code: 'ATHLETE_NOT_FOUND' });
  ok(res, { athlete });
});
