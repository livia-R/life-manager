import { getDb } from '../config/database.js';

export interface Achievement {
  id: number;
  title: string;
  description: string;
  category: string;
  achieved_at: string;
  created_at: string;
  updated_at: string;
}

export function getAllAchievements(): Achievement[] {
  const db = getDb();
  return db.prepare('SELECT * FROM achievements ORDER BY achieved_at DESC').all() as Achievement[];
}

export function getAchievementById(id: number): Achievement | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM achievements WHERE id = ?').get(id) as Achievement | undefined;
}

export function createAchievement(data: { title: string; description?: string; category?: string; achieved_at: string }): Achievement {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO achievements (title, description, category, achieved_at)
    VALUES (?, ?, ?, ?)
  `).run(data.title, data.description || '', data.category || 'personal', data.achieved_at);
  return getAchievementById(result.lastInsertRowid as number)!;
}

export function updateAchievement(id: number, data: Partial<Achievement>): Achievement | undefined {
  const db = getDb();
  const fields: string[] = [];
  const values: any[] = [];

  if (data.title !== undefined) { fields.push('title = ?'); values.push(data.title); }
  if (data.description !== undefined) { fields.push('description = ?'); values.push(data.description); }
  if (data.category !== undefined) { fields.push('category = ?'); values.push(data.category); }
  if (data.achieved_at !== undefined) { fields.push('achieved_at = ?'); values.push(data.achieved_at); }

  if (fields.length === 0) return getAchievementById(id);

  fields.push("updated_at = datetime('now')");
  values.push(id);

  db.prepare(`UPDATE achievements SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return getAchievementById(id);
}

export function deleteAchievement(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM achievements WHERE id = ?').run(id);
  return result.changes > 0;
}
