import { Request, Response } from 'express';
import * as diariesService from '../services/diaries.service.js';

export function getDiaries(req: Request, res: Response): void {
  const year = req.query.year ? parseInt(req.query.year as string) : undefined;
  const month = req.query.month ? parseInt(req.query.month as string) : undefined;
  const diaries = diariesService.getAllDiaries(year, month);
  res.json({ success: true, data: diaries });
}

export function getDiaryByDate(req: Request, res: Response): void {
  const date = Array.isArray(req.params.date) ? req.params.date[0] : req.params.date;
  const diary = diariesService.getDiaryByDate(date);
  if (!diary) {
    res.status(404).json({ success: false, message: 'Diary not found' });
    return;
  }
  res.json({ success: true, data: diary });
}

export function createOrUpdateDiary(req: Request, res: Response): void {
  const diary = diariesService.createOrUpdateDiary(req.body);
  res.status(201).json({ success: true, data: diary });
}

export function updateDiary(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? parseInt(req.params.id[0]) : parseInt(req.params.id);
  const diary = diariesService.updateDiary(id, req.body);
  if (!diary) {
    res.status(404).json({ success: false, message: 'Diary not found' });
    return;
  }
  res.json({ success: true, data: diary });
}

export function deleteDiary(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? parseInt(req.params.id[0]) : parseInt(req.params.id);
  const success = diariesService.deleteDiary(id);
  if (!success) {
    res.status(404).json({ success: false, message: 'Diary not found' });
    return;
  }
  res.json({ success: true, message: '删除成功' });
}

export function getDiaryStats(req: Request, res: Response): void {
  const yearParam = Array.isArray(req.params.year) ? req.params.year[0] : req.params.year;
  const year = parseInt(yearParam) || new Date().getFullYear();
  const stats = diariesService.getDiaryStats(year);
  res.json({ success: true, data: stats });
}
