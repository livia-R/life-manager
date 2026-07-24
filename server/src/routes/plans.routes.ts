import { Router } from 'express';
import * as plansController from '../controllers/plans.controller.js';

const router = Router();

router.get('/', plansController.getPlans);
router.get('/completed', plansController.getAllCompletedPlans);
router.get('/yearly/:year/progress', plansController.getYearlyProgress);
router.get('/monthly/:year/:month/contributions', plansController.getMonthlyContributions);
router.get('/:id', plansController.getPlan);
router.post('/', plansController.createPlan);
router.put('/:id', plansController.updatePlan);
router.delete('/:id', plansController.deletePlan);
router.post('/:id/complete', plansController.completePlan);

export default router;
