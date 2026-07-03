import { Request, Response } from 'express';
import * as statsService from '../services/stats.service.js';

export function getStats(_req: Request, res: Response): void {
  const stats = statsService.getUserStats();
  res.json(stats);
}
