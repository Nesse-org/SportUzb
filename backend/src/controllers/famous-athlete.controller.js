import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { searchFamousAthletes } from '../services/famous-athletes.service.js';

export const listFamousAthletes = asyncHandler(async (req, res) => {
  const athletes = await searchFamousAthletes(req.query.q, req.query.sport);
  res.set('Cache-Control', 'private, max-age=60');
  ok(res, { athletes, source: 'TheSportsDB' });
});
