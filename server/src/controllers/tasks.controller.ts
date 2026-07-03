import { Request, Response } from 'express';
import * as tasksService from '../services/tasks.service.js';

export function getTasks(req: Request, res: Response): void {
  const parentId = req.query.parent_id ? parseInt(req.query.parent_id as string) : undefined;
  const status = req.query.status as string | undefined;
  const tasks = tasksService.getAllTasks(parentId ?? null, status);
  res.json(tasks);
}

export function getTask(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? parseInt(req.params.id[0]) : parseInt(req.params.id);
  const task = tasksService.getTaskById(id);
  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.json(task);
}

export function createTask(req: Request, res: Response): void {
  const task = tasksService.createTask(req.body);
  res.status(201).json(task);
}

export function updateTask(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? parseInt(req.params.id[0]) : parseInt(req.params.id);
  const task = tasksService.updateTask(id, req.body);
  if (!task) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.json(task);
}

export function deleteTask(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? parseInt(req.params.id[0]) : parseInt(req.params.id);
  const success = tasksService.deleteTask(id);
  if (!success) {
    res.status(404).json({ message: 'Task not found' });
    return;
  }
  res.json({ success: true });
}

export function completeTask(req: Request, res: Response): void {
  try {
    const id = Array.isArray(req.params.id) ? parseInt(req.params.id[0]) : parseInt(req.params.id);
    const result = tasksService.completeTask(id);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export function getTodayTasks(_req: Request, res: Response): void {
  const tasks = tasksService.getTodayTasks();
  res.json(tasks);
}
