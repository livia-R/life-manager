import { Request, Response } from 'express';
import * as lifePathsService from '../services/lifePaths.service.js';

export function getAll(_req: Request, res: Response): void {
  const paths = lifePathsService.getAllLifePaths();
  res.json(paths);
}

export function getById(req: Request, res: Response): void {
  const id = parseInt(req.params.id as string);
  const path = lifePathsService.getLifePathById(id);
  if (!path) {
    res.status(404).json({ error: '路径不存在' });
    return;
  }
  res.json(path);
}

export function create(req: Request, res: Response): void {
  const { title, description, mandala_cell_ref, target_date, sort_order } = req.body;
  if (!title?.trim()) {
    res.status(400).json({ error: '请填写路径标题' });
    return;
  }
  const path = lifePathsService.createLifePath({
    title: title.trim(),
    description,
    mandala_cell_ref,
    target_date,
    sort_order,
  });
  res.status(201).json(path);
}

export function update(req: Request, res: Response): void {
  const id = parseInt(req.params.id as string);
  const path = lifePathsService.updateLifePath(id, req.body);
  if (!path) {
    res.status(404).json({ error: '路径不存在' });
    return;
  }
  res.json(path);
}

export function remove(req: Request, res: Response): void {
  const id = parseInt(req.params.id as string);
  const success = lifePathsService.deleteLifePath(id);
  if (!success) {
    res.status(404).json({ error: '路径不存在' });
    return;
  }
  res.json({ message: '删除成功' });
}
