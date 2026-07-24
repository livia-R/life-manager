import { Request, Response } from 'express';
import * as littleHappinessService from '../services/little-happiness.service.js';

export const getAll = (req: Request, res: Response) => {
  try {
    const data = littleHappinessService.getAll();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取小确幸列表失败' });
  }
};

export const getByDate = (req: Request, res: Response) => {
  try {
    const { date } = req.params;
    const data = littleHappinessService.getByDate(date as string);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取小确幸失败' });
  }
};

export const create = (req: Request, res: Response) => {
  try {
    const { content, date } = req.body;
    if (!content || !date) {
      return res.status(400).json({ success: false, error: '内容和日期不能为空' });
    }
    const data = littleHappinessService.create(content, date);
    res.status(201).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '创建小确幸失败' });
  }
};

export const update = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ success: false, error: '内容不能为空' });
    }
    const data = littleHappinessService.update(Number(id as string), content);
    if (!data) {
      return res.status(404).json({ success: false, error: '小确幸不存在' });
    }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '更新小确幸失败' });
  }
};

export const remove = (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    littleHappinessService.remove(Number(id as string));
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    res.status(500).json({ success: false, error: '删除小确幸失败' });
  }
};
