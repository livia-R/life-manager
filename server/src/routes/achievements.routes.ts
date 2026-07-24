import { Router } from 'express';
import * as achievementsController from '../controllers/achievements.controller.js';

const router = Router();

router.get('/', achievementsController.getAll);
router.post('/', achievementsController.create);
router.put('/:id', achievementsController.update);
router.delete('/:id', achievementsController.remove);

export default router;
