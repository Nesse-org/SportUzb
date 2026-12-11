import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { getAchievements, postAchievement, removeAchievement } from '../controllers/achievement.controller.js';
import { achievementIdSchema, achievementQuerySchema, createAchievementSchema } from '../validators/achievement.validator.js';

const router = Router();

router.use(protect, authorize('athlete'));
router.get('/', validate({ query: achievementQuerySchema }), getAchievements);
router.post('/', validate({ body: createAchievementSchema }), postAchievement);
router.delete('/:id', validate({ params: achievementIdSchema }), removeAchievement);

export default router;
