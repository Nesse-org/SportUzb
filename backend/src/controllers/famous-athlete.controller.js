import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { listFeaturedFamousAthletes, searchFamousAthletes } from '../services/famous-athletes.service.js';

export const listFamousAthletes = asyncHandler(async (req, res) => {
  const athletes = await searchFamousAthletes(req.query.q, req.query.sport);
  res.set('Cache-Control', 'private, max-age=60');
  ok(res, { athletes, source: 'TheSportsDB' });
});

export const listFeaturedAthletes = asyncHandler(async (req, res) => {
  const data = await listFeaturedFamousAthletes(req.query.sport);
  res.set('Cache-Control', 'private, max-age=60');
  ok(res, { ...data, source: 'TheSportsDB' });
});
