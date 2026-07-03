import { Router } from 'express';
import * as reportsController from '../controllers/reports.controller.js';

const router = Router();

router.get('/:year/available', reportsController.checkAvailability);
router.get('/:year', reportsController.getReport);
router.post('/:year/generate', reportsController.generateReport);

export default router;
