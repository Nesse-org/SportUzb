import { Router } from 'express';
import { authorize, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { getCompetitionById, getCompetitions, registerAthlete } from '../controllers/competition.controller.js';
import { competitionIdSchema, competitionQuerySchema, competitionRegistrationSchema } from '../validators/competition.validator.js';

const router = Router();

router.get('/', validate({ query: competitionQuerySchema }), getCompetitions);
router.get('/:id', validate({ params: competitionIdSchema }), getCompetitionById);
router.post('/:id/registrations', protect, authorize('athlete'), validate({
  params: competitionIdSchema,
  body: competitionRegistrationSchema,
}), registerAthlete);

export default router;
