import { Router } from 'express';
import * as wishesController from '../controllers/wishes.controller.js';

const router = Router();

router.get('/', wishesController.getWishes);
router.get('/:id', wishesController.getWish);
router.post('/', wishesController.createWish);
router.post('/:id/redeem', wishesController.redeemWish);
router.put('/:id', wishesController.updateWish);
router.delete('/:id', wishesController.deleteWish);

export default router;
