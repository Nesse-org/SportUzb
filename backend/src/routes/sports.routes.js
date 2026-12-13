import { Router } from 'express';
import { listRecentSportsResults } from '../controllers/sports.controller.js';

const router = Router();

router.get('/results', listRecentSportsResults);

export default router;
