import { asyncHandler } from '../utils/asyncHandler.js';
import { created, ok } from '../utils/apiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { createAchievement, deleteAchievement, listAchievements } from '../services/achievement.service.js';

export const getAchievements = asyncHandler(async (req, res) => {
  const [items, total, groupedMedals] = await listAchievements(req.user.id, req.query);
  res.json({
    success: true,
    items,
    pagination: { page: req.query.page, limit: req.query.limit, total, pages: Math.max(1, Math.ceil(total / req.query.limit)) },
    medalCounts: Object.fromEntries(groupedMedals.map(({ medal, _count }) => [medal, _count._all])),
  });
});

export const postAchievement = asyncHandler(async (req, res) => {
  const achievement = await createAchievement(req.user.id, req.body);
  created(res, { achievement }, 'Yutuq qo‘shildi');
});

export const removeAchievement = asyncHandler(async (req, res) => {
  const deleted = await deleteAchievement(req.user.id, req.params.id);
  if (!deleted) throw ApiError.notFound('Yutuq topilmadi', { code: 'ACHIEVEMENT_NOT_FOUND' });
  ok(res, {}, 'Yutuq o‘chirildi');
});
