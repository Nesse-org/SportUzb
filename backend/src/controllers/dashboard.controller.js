import { asyncHandler } from '../utils/asyncHandler.js';
import { ok } from '../utils/apiResponse.js';
import { getDashboard } from '../services/dashboard.service.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const dashboard = await getDashboard(req.user.id);
  res.set('Cache-Control', 'no-store');
  ok(res, { ...dashboard, user: { firstName: req.user.firstName, lastName: req.user.lastName } });
});
