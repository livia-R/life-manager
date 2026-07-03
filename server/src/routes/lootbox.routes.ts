import { Router } from 'express';
import * as lootboxController from '../controllers/lootbox.controller.js';

const router = Router();

router.post('/open', lootboxController.openLootbox);
router.get('/history', lootboxController.getHistory);

export default router;
