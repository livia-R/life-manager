import { Request, Response } from 'express';
import * as lootboxService from '../services/lootbox.service.js';

export function openLootbox(req: Request, res: Response): void {
  try {
    const { task_id } = req.body;
    if (!task_id) {
      res.status(400).json({ message: 'task_id is required' });
      return;
    }
    const result = lootboxService.openLootbox(task_id);
    res.json(result);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
}

export function getHistory(req: Request, res: Response): void {
  const limit = parseInt(req.query.limit as string) || 20;
  const offset = parseInt(req.query.offset as string) || 0;
  const records = lootboxService.getLootboxHistory(limit, offset);
  res.json(records);
}
