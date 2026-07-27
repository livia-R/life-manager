import { getDb } from '../db/database';
import type { Achievement } from '../types';

export const achievementsApi = {
  getAll: async () => {
    const db = getDb();
    return db.prepare('SELECT * FROM achievements ORDER BY achieved_at DESC').all() as Achievement[];
  },

  create: async (data: { title: string; description?: string; category?: string; achieved_at: string }) => {
    const db = getDb();
    const result = db.prepare(`
      INSERT INTO achievements (title, description, category, achieved_at)
      VALUES (?, ?, ?, ?)
    `).run(data.title, data.description || '', data.category || 'personal', data.achieved_at);
    return db.prepare('SELECT * FROM achievements WHERE id = ?').get(result.lastInsertRowid) as Achievement;
  },

  update: async (id: number, data: Partial<Achievement>) => {
    const db = getDb();
    const fields: string[] = [];
    const values: any[] = [];

    if (data.title !== undefined) { fields.push('title = ?'); values.push(data.title); }
    if (data.description !== undefined) { fields.push('description = ?'); values.push(data.description); }
    if (data.category !== undefined) { fields.push('category = ?'); values.push(data.category); }
    if (data.achieved_at !== undefined) { fields.push('achieved_at = ?'); values.push(data.achieved_at); }

    if (fields.length === 0) return db.prepare('SELECT * FROM achievements WHERE id = ?').get(id) as Achievement;

    fields.push("updated_at = datetime('now')");
    values.push(id);

    db.prepare(`UPDATE achievements SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return db.prepare('SELECT * FROM achievements WHERE id = ?').get(id) as Achievement;
  },

  delete: async (id: number) => {
    const db = getDb();
    const result = db.prepare('DELETE FROM achievements WHERE id = ?').run(id);
    return { success: result.changes > 0 };
  },
};
