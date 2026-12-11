import { Router } from 'express';
import { authorize, protect } from '../middleware/auth.js';
import { getDashboardStats } from '../controllers/dashboard.controller.js';

const router = Router();
router.get('/stats', protect, authorize('athlete'), getDashboardStats);

export default router;
