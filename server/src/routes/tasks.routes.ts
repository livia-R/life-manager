import { Router } from 'express';
import * as tasksController from '../controllers/tasks.controller.js';

const router = Router();

router.get('/', tasksController.getTasks);
router.get('/today', tasksController.getTodayTasks);
router.get('/:id', tasksController.getTask);
router.post('/', tasksController.createTask);
router.put('/:id', tasksController.updateTask);
router.delete('/:id', tasksController.deleteTask);
router.post('/:id/complete', tasksController.completeTask);

export default router;
