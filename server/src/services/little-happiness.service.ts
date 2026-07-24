import { getDb } from '../config/database.js';

export interface LittleHappiness {
  id: number;
  content: string;
  date: string;
  created_at: string;
}

export function getAll(): LittleHappiness[] {
  const db = getDb();
  return db.prepare('SELECT * FROM little_happiness ORDER BY date DESC, created_at DESC').all() as LittleHappiness[];
}

export function getByDate(date: string): LittleHappiness[] {
  const db = getDb();
  return db.prepare('SELECT * FROM little_happiness WHERE date = ? ORDER BY created_at DESC').all(date) as LittleHappiness[];
}

export function create(content: string, date: string): LittleHappiness {
  const db = getDb();
  const result = db.prepare('INSERT INTO little_happiness (content, date) VALUES (?, ?)').run(content, date);
  return db.prepare('SELECT * FROM little_happiness WHERE id = ?').get(result.lastInsertRowid) as LittleHappiness;
}

export function update(id: number, content: string): LittleHappiness | undefined {
  const db = getDb();
  db.prepare('UPDATE little_happiness SET content = ?, updated_at = datetime(\'now\') WHERE id = ?').run(content, id);
  return db.prepare('SELECT * FROM little_happiness WHERE id = ?').get(id) as LittleHappiness | undefined;
}

export function remove(id: number): void {
  const db = getDb();
  db.prepare('DELETE FROM little_happiness WHERE id = ?').run(id);
}
