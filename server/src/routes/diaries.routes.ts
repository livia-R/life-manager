import { Router } from 'express';
import * as diariesController from '../controllers/diaries.controller.js';

const router = Router();

router.get('/', diariesController.getDiaries);
router.get('/stats/:year', diariesController.getDiaryStats);
router.get('/:date', diariesController.getDiaryByDate);
router.post('/', diariesController.createOrUpdateDiary);
router.put('/:id', diariesController.updateDiary);
router.delete('/:id', diariesController.deleteDiary);

export default router;
