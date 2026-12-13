import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { getRecentSportsResults, getUpcomingSportsEvents } from '../services/sports-results.service.js';

export const listRecentSportsResults = asyncHandler(async (_req, res) => {
  const data = await getRecentSportsResults();
  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  ok(res, data);
});

export const listUpcomingSportsEvents = asyncHandler(async (_req, res) => {
  const data = await getUpcomingSportsEvents();
  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  ok(res, data);
});
