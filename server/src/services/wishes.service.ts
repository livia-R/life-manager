import { getDb } from '../config/database.js';

export interface Wish {
  id: number;
  title: string;
  description: string;
  status: string;
  fulfilled_by_task_id: number | null;
  fulfilled_at: string | null;
  created_at: string;
  updated_at: string;
}

export function getAllWishes(status?: string): Wish[] {
  const db = getDb();
  let query = 'SELECT * FROM wishes';
  const params: any[] = [];

  if (status) {
    query += ' WHERE status = ?';
    params.push(status);
  }

  query += ' ORDER BY created_at DESC';
  return db.prepare(query).all(...params) as Wish[];
}

export function getWishById(id: number): Wish | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM wishes WHERE id = ?').get(id) as Wish | undefined;
}

export function createWish(data: { title: string; description?: string }): Wish {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO wishes (title, description)
    VALUES (?, ?)
  `).run(data.title, data.description || '');
  return getWishById(result.lastInsertRowid as number)!;
}

export function updateWish(id: number, data: Partial<Wish>): Wish | undefined {
  const db = getDb();
  const fields: string[] = [];
  const values: any[] = [];

  if (data.title !== undefined) { fields.push('title = ?'); values.push(data.title); }
  if (data.description !== undefined) { fields.push('description = ?'); values.push(data.description); }

  if (fields.length === 0) return getWishById(id);

  fields.push("updated_at = datetime('now')");
  values.push(id);

  db.prepare(`UPDATE wishes SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return getWishById(id);
}

export function deleteWish(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM wishes WHERE id = ?').run(id);
  return result.changes > 0;
}

export function getRandomPendingWish(): Wish | null {
  const db = getDb();
  const wish = db.prepare(`
    SELECT * FROM wishes 
    WHERE status = 'pending' 
    ORDER BY RANDOM() 
    LIMIT 1
  `).get() as Wish | undefined;
  return wish || null;
}

export function fulfillWish(id: number, taskId: number): Wish | undefined {
  const db = getDb();
  db.prepare(`
    UPDATE wishes 
    SET status = 'fulfilled', fulfilled_by_task_id = ?, fulfilled_at = datetime('now'), updated_at = datetime('now')
    WHERE id = ?
  `).run(taskId, id);
  return getWishById(id);
}
