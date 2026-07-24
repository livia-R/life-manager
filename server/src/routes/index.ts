import { Router } from 'express';
import statsRoutes from './stats.routes.js';
import wishesRoutes from './wishes.routes.js';
import plansRoutes from './plans.routes.js';
import diariesRoutes from './diaries.routes.js';
import reportsRoutes from './reports.routes.js';
import mandalaRoutes from './mandala.routes.js';
import littleHappinessRoutes from './little-happiness.routes.js';
import upupEnergyRoutes from './upup-energy.routes.js';
import achievementsRoutes from './achievements.routes.js';
import lifePathsRoutes from './lifePaths.routes.js';

const router = Router();

router.use('/stats', statsRoutes);
router.use('/wishes', wishesRoutes);
router.use('/plans', plansRoutes);
router.use('/diaries', diariesRoutes);
router.use('/reports', reportsRoutes);
router.use('/mandala', mandalaRoutes);
router.use('/little-happiness', littleHappinessRoutes);
router.use('/upup-energy', upupEnergyRoutes);
router.use('/achievements', achievementsRoutes);
router.use('/life-paths', lifePathsRoutes);

export default router;
