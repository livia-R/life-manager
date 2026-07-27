import { getDb } from '../db/database';

export interface LittleHappiness {
  id: number;
  content: string;
  date: string;
  created_at: string;
}

export const littleHappinessApi = {
  getAll: async (): Promise<LittleHappiness[]> => {
    const db = getDb();
    return db.prepare('SELECT * FROM little_happiness ORDER BY date DESC, created_at DESC').all() as LittleHappiness[];
  },

  getByDate: async (date: string): Promise<LittleHappiness[]> => {
    const db = getDb();
    return db.prepare('SELECT * FROM little_happiness WHERE date = ? ORDER BY created_at DESC').all(date) as LittleHappiness[];
  },

  create: async (content: string, date: string): Promise<LittleHappiness> => {
    const db = getDb();
    const result = db.prepare('INSERT INTO little_happiness (content, date) VALUES (?, ?)').run(content, date);
    return db.prepare('SELECT * FROM little_happiness WHERE id = ?').get(result.lastInsertRowid) as LittleHappiness;
  },

  update: async (id: number, content: string): Promise<LittleHappiness> => {
    const db = getDb();
    db.prepare("UPDATE little_happiness SET content = ?, updated_at = datetime('now') WHERE id = ?").run(content, id);
    return db.prepare('SELECT * FROM little_happiness WHERE id = ?').get(id) as LittleHappiness;
  },

  delete: async (id: number) => {
    const db = getDb();
    db.prepare('DELETE FROM little_happiness WHERE id = ?').run(id);
    return { success: true, message: '删除成功' };
  },
};
