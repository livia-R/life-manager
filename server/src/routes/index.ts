import { Router } from 'express';
import statsRoutes from './stats.routes.js';
import tasksRoutes from './tasks.routes.js';
import wishesRoutes from './wishes.routes.js';
import lootboxRoutes from './lootbox.routes.js';
import plansRoutes from './plans.routes.js';
import diariesRoutes from './diaries.routes.js';
import reportsRoutes from './reports.routes.js';
import mandalaRoutes from './mandala.routes.js';

const router = Router();

router.use('/stats', statsRoutes);
router.use('/tasks', tasksRoutes);
router.use('/wishes', wishesRoutes);
router.use('/lootbox', lootboxRoutes);
router.use('/plans', plansRoutes);
router.use('/diaries', diariesRoutes);
router.use('/reports', reportsRoutes);
router.use('/mandala', mandalaRoutes);

export default router;
