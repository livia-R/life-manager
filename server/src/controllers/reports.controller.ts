import { Request, Response } from 'express';
import * as reportsService from '../services/reports.service.js';

export async function getReport(req: Request, res: Response): Promise<void> {
  const yearParam = Array.isArray(req.params.year) ? req.params.year[0] : req.params.year;
  const year = parseInt(yearParam);
  const report = reportsService.getReport(year);
  if (!report) {
    res.status(404).json({ message: 'Report not found. Please generate it first.' });
    return;
  }
  res.json(report);
}

export async function generateReport(req: Request, res: Response): Promise<void> {
  try {
    const yearParam = Array.isArray(req.params.year) ? req.params.year[0] : req.params.year;
    const year = parseInt(yearParam);
    const mode = (req.body.mode as 'ai' | 'data_only') || 'data_only';
    const report = await reportsService.generateReport(year, mode);
    res.json(report);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
}

export function checkAvailability(_req: Request, res: Response): void {
  const result = reportsService.checkReportAvailability();
  res.json(result);
}
