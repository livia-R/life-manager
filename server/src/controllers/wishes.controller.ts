import { Request, Response } from 'express';
import * as wishesService from '../services/wishes.service.js';

export function getWishes(req: Request, res: Response): void {
  const status = req.query.status as string | undefined;
  const wishes = wishesService.getAllWishes(status);
  res.json(wishes);
}

export function getWish(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? parseInt(req.params.id[0]) : parseInt(req.params.id);
  const wish = wishesService.getWishById(id);
  if (!wish) {
    res.status(404).json({ message: 'Wish not found' });
    return;
  }
  res.json(wish);
}

export function createWish(req: Request, res: Response): void {
  const wish = wishesService.createWish(req.body);
  res.status(201).json(wish);
}

export function updateWish(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? parseInt(req.params.id[0]) : parseInt(req.params.id);
  const wish = wishesService.updateWish(id, req.body);
  if (!wish) {
    res.status(404).json({ message: 'Wish not found' });
    return;
  }
  res.json(wish);
}

export function deleteWish(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? parseInt(req.params.id[0]) : parseInt(req.params.id);
  const success = wishesService.deleteWish(id);
  if (!success) {
    res.status(404).json({ message: 'Wish not found' });
    return;
  }
  res.json({ success: true });
}

export function redeemWish(req: Request, res: Response): void {
  const id = Array.isArray(req.params.id) ? parseInt(req.params.id[0]) : parseInt(req.params.id);
  const result = wishesService.redeemWish(id);
  if (!result.success) {
    res.status(400).json({ message: result.message });
    return;
  }
  res.json(result);
}
