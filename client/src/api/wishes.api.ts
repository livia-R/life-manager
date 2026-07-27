import { getDb } from '../db/database';
import type { Wish } from '../types';

export const wishesApi = {
  getAll: async (status?: string) => {
    const db = getDb();
    let query = 'SELECT * FROM wishes';
    const params: any[] = [];
    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }
    query += ' ORDER BY created_at DESC';
    return db.prepare(query).all(...params) as Wish[];
  },

  get: async (id: number) => {
    const db = getDb();
    const wish = db.prepare('SELECT * FROM wishes WHERE id = ?').get(id) as Wish | undefined;
    if (!wish) throw new Error('Wish not found');
    return wish;
  },

  create: async (data: { title: string; description?: string; xp_cost?: number }) => {
    const db = getDb();
    const result = db.prepare(`
      INSERT INTO wishes (title, description, xp_cost)
      VALUES (?, ?, ?)
    `).run(data.title, data.description || '', data.xp_cost ?? 10);
    return db.prepare('SELECT * FROM wishes WHERE id = ?').get(result.lastInsertRowid) as Wish;
  },

  update: async (id: number, data: Partial<Wish>) => {
    const db = getDb();
    const fields: string[] = [];
    const values: any[] = [];

    if (data.title !== undefined) { fields.push('title = ?'); values.push(data.title); }
    if (data.description !== undefined) { fields.push('description = ?'); values.push(data.description); }
    if (data.xp_cost !== undefined) { fields.push('xp_cost = ?'); values.push(data.xp_cost); }

    if (fields.length === 0) return db.prepare('SELECT * FROM wishes WHERE id = ?').get(id) as Wish;

    fields.push("updated_at = datetime('now')");
    values.push(id);

    db.prepare(`UPDATE wishes SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return db.prepare('SELECT * FROM wishes WHERE id = ?').get(id) as Wish;
  },

  delete: async (id: number) => {
    const db = getDb();
    const wish = db.prepare('SELECT * FROM wishes WHERE id = ?').get(id) as Wish | undefined;
    if (!wish) throw new Error('Wish not found');

    db.prepare('DELETE FROM wishes WHERE id = ?').run(id);

    if (wish.status === 'fulfilled') {
      db.prepare(`
        UPDATE user_stats SET wishes_fulfilled = MAX(0, wishes_fulfilled - 1), updated_at = datetime('now') WHERE id = 1
      `).run();
    }

    return { success: true };
  },

  redeem: async (id: number) => {
    const db = getDb();
    const wish = db.prepare('SELECT * FROM wishes WHERE id = ?').get(id) as Wish | undefined;
    if (!wish) return { success: false, message: '愿望不存在' };
    if (wish.status === 'fulfilled') return { success: false, message: '该愿望已实现' };

    const stats = db.prepare('SELECT * FROM user_stats WHERE id = 1').get() as any;
    if (stats.xp < wish.xp_cost) {
      return { success: false, message: `经验值不足，需要 ${wish.xp_cost} XP，当前只有 ${stats.xp} XP` };
    }

    // 扣除 XP
    db.prepare("UPDATE user_stats SET xp = xp - ?, updated_at = datetime('now') WHERE id = 1").run(wish.xp_cost);
    // 实现愿望
    db.prepare("UPDATE wishes SET status = 'fulfilled', fulfilled_at = datetime('now'), updated_at = datetime('now') WHERE id = ?").run(id);
    // 增加完成计数
    db.prepare("UPDATE user_stats SET wishes_fulfilled = wishes_fulfilled + 1, updated_at = datetime('now') WHERE id = 1").run();

    const updatedWish = db.prepare('SELECT * FROM wishes WHERE id = ?').get(id) as Wish;
    return {
      success: true,
      message: `愿望「${wish.title}」已实现！消耗 ${wish.xp_cost} XP`,
      wish: updatedWish,
      xp_spent: wish.xp_cost,
    };
  },
};
