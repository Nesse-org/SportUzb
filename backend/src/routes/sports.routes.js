import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { createLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { listFeaturedAthletes, listFamousAthletes } from '../controllers/famous-athlete.controller.js';
import { listRecentSportsResults, listUpcomingSportsEvents } from '../controllers/sports.controller.js';
import { famousAthleteFeaturedSchema, famousAthleteSearchSchema } from '../validators/famous-athlete.validator.js';

const router = Router();
const famousAthleteSearchLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 12,
  message: 'Qidiruv so‘rovlari limiti tugadi. Birozdan so‘ng urinib ko‘ring.',
});

router.get('/results', listRecentSportsResults);
router.get('/upcoming', listUpcomingSportsEvents);
router.get('/players/featured', protect, famousAthleteSearchLimiter, validate({ query: famousAthleteFeaturedSchema }), listFeaturedAthletes);
router.get('/players', protect, famousAthleteSearchLimiter, validate({ query: famousAthleteSearchSchema }), listFamousAthletes);

export default router;
