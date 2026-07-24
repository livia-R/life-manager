import { Request, Response } from 'express';
import * as plansService from '../services/plans.service.js';

export function getPlans(req: Request, res: Response): void {
  const type = req.query.type as string | undefined;
  const status = req.query.status as string | undefined;
  const mandalaCellRef = req.query.mandala_cell_ref as string | undefined;
  
  if (mandalaCellRef) {
    const plan = plansService.getPlanByMandalaCellRef(mandalaCellRef);
    if (plan) {
      res.json([plan]);
    } else {
      res.json([]);
    }
    return;
  }
  
  const plans = plansService.getAllPlans(type, status);
  res.json(plans);
}

export function getPlan(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? parseInt(req.params.id[0]) : parseInt(req.params.id);
  const plan = plansService.getPlanById(id);
  if (!plan) {
    res.status(404).json({ message: 'Plan not found' });
    return;
  }
  res.json(plan);
}

export function createPlan(req: Request, res: Response): void {
  const plan = plansService.createPlan(req.body);
  res.status(201).json(plan);
}

export function updatePlan(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? parseInt(req.params.id[0]) : parseInt(req.params.id);
  const plan = plansService.updatePlan(id, req.body);
  if (!plan) {
    res.status(404).json({ message: 'Plan not found' });
    return;
  }
  res.json(plan);
}

export function deletePlan(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? parseInt(req.params.id[0]) : parseInt(req.params.id);
  const success = plansService.deletePlan(id);
  if (!success) {
    res.status(404).json({ message: 'Plan not found' });
    return;
  }
  res.json({ success: true });
}

export function completePlan(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? parseInt(req.params.id[0]) : parseInt(req.params.id);
  const plan = plansService.completePlan(id);
  if (!plan) {
    res.status(404).json({ message: 'Plan not found' });
    return;
  }
  res.json(plan);
}

export function getYearlyProgress(req: Request, res: Response): void {
  const yearParam = Array.isArray(req.params.year) ? req.params.year[0] : req.params.year;
  const year = parseInt(yearParam) || new Date().getFullYear();
  const progress = plansService.getYearlyProgress(year);
  res.json(progress);
}

export function getMonthlyContributions(req: Request, res: Response): void {
  const yearParam = Array.isArray(req.params.year) ? req.params.year[0] : req.params.year;
  const monthParam = Array.isArray(req.params.month) ? req.params.month[0] : req.params.month;
  const year = parseInt(yearParam);
  const month = parseInt(monthParam);
  const contributions = plansService.getMonthlyContributions(year, month);
  res.json(contributions);
}

export function getAllCompletedPlans(_req: Request, res: Response): void {
  const plans = plansService.getAllCompletedPlans();
  res.json(plans);
}
