import { Router } from 'express';
import * as controller from '../controllers/little-happiness.controller.js';

const router = Router();

router.get('/', controller.getAll);
router.get('/:date', controller.getByDate);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

export default router;
