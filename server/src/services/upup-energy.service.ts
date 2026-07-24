import { getDb } from '../config/database.js';

export interface UpupEnergy {
  id: number;
  content: string;
  date: string;
  created_at: string;
}

export function getAll(): UpupEnergy[] {
  const db = getDb();
  return db.prepare('SELECT * FROM upup_energy ORDER BY date DESC, created_at DESC').all() as UpupEnergy[];
}

export function getByDate(date: string): UpupEnergy[] {
  const db = getDb();
  return db.prepare('SELECT * FROM upup_energy WHERE date = ? ORDER BY created_at DESC').all(date) as UpupEnergy[];
}

export function create(content: string, date: string): UpupEnergy {
  const db = getDb();
  const result = db.prepare('INSERT INTO upup_energy (content, date) VALUES (?, ?)').run(content, date);
  return db.prepare('SELECT * FROM upup_energy WHERE id = ?').get(result.lastInsertRowid) as UpupEnergy;
}

export function update(id: number, content: string): UpupEnergy | undefined {
  const db = getDb();
  db.prepare('UPDATE upup_energy SET content = ?, updated_at = datetime(\'now\') WHERE id = ?').run(content, id);
  return db.prepare('SELECT * FROM upup_energy WHERE id = ?').get(id) as UpupEnergy | undefined;
}

export function remove(id: number): void {
  const db = getDb();
  db.prepare('DELETE FROM upup_energy WHERE id = ?').run(id);
}
