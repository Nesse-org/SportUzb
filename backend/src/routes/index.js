import { Router } from 'express';
import { pingDB } from '../config/db.js';
import authRoutes from './auth.routes.js';
import athleteRoutes from './athlete.routes.js';
import achievementRoutes from './achievement.routes.js';
import competitionRoutes from './competition.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import sportsRoutes from './sports.routes.js';

const router = Router();

// Server va ma'lumotlar bazasi holati
router.get('/health', async (_req, res) => {
  const db = await pingDB();
  res.status(db === 'connected' ? 200 : 503).json({
    success: db === 'connected',
    service: 'athletix-api',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    database: db,
  });
});

router.use('/auth', authRoutes);
router.use('/athletes', athleteRoutes);
router.use('/achievements', achievementRoutes);
router.use('/competitions', competitionRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/sports', sportsRoutes);

// Keyingi bosqichlarda modul routerlari shu yerga ulanadi:
// router.use('/users', userRoutes); ...

export default router;
