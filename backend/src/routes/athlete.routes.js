import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { getAthleteById, getMyAthleteProfile, listAthletes, listFeaturedAthletes, patchMyAthleteProfile } from '../controllers/athlete.controller.js';
import { athleteIdSchema, athleteSearchSchema, updateAthleteProfileSchema } from '../validators/athlete.validator.js';

const router = Router();

router.get('/me/profile', protect, authorize('athlete'), getMyAthleteProfile);
router.patch('/me/profile', protect, authorize('athlete'), validate({ body: updateAthleteProfileSchema }), patchMyAthleteProfile);
router.get('/featured', listFeaturedAthletes);
router.get('/', protect, validate({ query: athleteSearchSchema }), listAthletes);
router.get('/:id', validate({ params: athleteIdSchema }), getAthleteById);

export default router;
