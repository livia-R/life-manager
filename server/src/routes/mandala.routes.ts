import { Router, Request, Response } from 'express';
import { getDb } from '../config/database.js';

const router = Router();

// 获取或初始化曼陀罗计划表
router.get('/', (req: Request, res: Response) => {
  try {
    const db = getDb();
    let mandala = db.prepare('SELECT * FROM mandala_plans LIMIT 1').get() as any;

    if (!mandala) {
      // 初始化默认数据 - 9个九宫格，每个有9个小格子
      const defaultGrids = JSON.stringify(
        Array.from({ length: 9 }, (_, i) => ({
          grid_id: i + 1,
          cells: Array.from({ length: 9 }, (_, j) => ({
            cell_id: j + 1,
            content: '',
            completed: false,
          })),
        }))
      );

      db.prepare(`
        INSERT INTO mandala_plans (grids, created_at, updated_at)
        VALUES (?, datetime('now'), datetime('now'))
      `).run(defaultGrids);

      mandala = db.prepare('SELECT * FROM mandala_plans LIMIT 1').get();
    }

    // 解析 grids JSON
    mandala.grids = JSON.parse(mandala.grids);
    res.json({ success: true, data: mandala });
  } catch (error) {
    console.error('获取曼陀罗失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

// 更新曼陀罗计划表
router.put('/', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const { grids } = req.body;

    let mandala = db.prepare('SELECT * FROM mandala_plans LIMIT 1').get() as any;

    if (!mandala) {
      // 如果不存在，先创建
      const defaultGrids = JSON.stringify(
        grids || Array.from({ length: 9 }, (_, i) => ({
          grid_id: i + 1,
          cells: Array.from({ length: 9 }, (_, j) => ({
            cell_id: j + 1,
            content: '',
            completed: false,
          })),
        }))
      );

      db.prepare(`
        INSERT INTO mandala_plans (grids, created_at, updated_at)
        VALUES (?, datetime('now'), datetime('now'))
      `).run(defaultGrids);
    } else {
      // 更新现有记录
      const gridsJson = JSON.stringify(grids);
      db.prepare(`
        UPDATE mandala_plans 
        SET grids = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(gridsJson, mandala.id);
    }

    // 返回更新后的数据
    mandala = db.prepare('SELECT * FROM mandala_plans LIMIT 1').get();
    mandala.grids = JSON.parse(mandala.grids);
    res.json({ success: true, data: mandala });
  } catch (error) {
    console.error('更新曼陀罗失败:', error);
    res.status(500).json({ error: '服务器错误' });
  }
});

export default router;
