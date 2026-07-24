import { Router } from 'express';
import * as lifePathsController from '../controllers/lifePaths.controller.js';

const router = Router();

router.get('/', lifePathsController.getAll);
router.get('/:id', lifePathsController.getById);
router.post('/', lifePathsController.create);
router.put('/:id', lifePathsController.update);
router.delete('/:id', lifePathsController.remove);

export default router;
