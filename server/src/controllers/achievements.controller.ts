import { Request, Response } from 'express';
import * as achievementsService from '../services/achievements.service.js';

export function getAll(_req: Request, res: Response): void {
  const achievements = achievementsService.getAllAchievements();
  res.json(achievements);
}

export function create(req: Request, res: Response): void {
  const { title, description, category, achieved_at } = req.body;
  if (!title || !achieved_at) {
    res.status(400).json({ message: '标题和达成日期为必填项' });
    return;
  }
  const achievement = achievementsService.createAchievement({ title, description, category, achieved_at });
  res.json(achievement);
}

export function update(req: Request, res: Response): void {
  const id = parseInt(req.params.id as string);
  const achievement = achievementsService.updateAchievement(id, req.body);
  if (!achievement) {
    res.status(404).json({ message: '成就不存在' });
    return;
  }
  res.json(achievement);
}

export function remove(req: Request, res: Response): void {
  const id = parseInt(req.params.id as string);
  const success = achievementsService.deleteAchievement(id);
  if (!success) {
    res.status(404).json({ message: '成就不存在' });
    return;
  }
  res.json({ success: true });
}
