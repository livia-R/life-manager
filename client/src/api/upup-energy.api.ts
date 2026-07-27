import { getDb } from '../db/database';

export interface UpupEnergy {
  id: number;
  content: string;
  date: string;
  created_at: string;
}

export const upupEnergyApi = {
  getAll: async (): Promise<UpupEnergy[]> => {
    const db = getDb();
    return db.prepare('SELECT * FROM upup_energy ORDER BY date DESC, created_at DESC').all() as UpupEnergy[];
  },

  getByDate: async (date: string): Promise<UpupEnergy[]> => {
    const db = getDb();
    return db.prepare('SELECT * FROM upup_energy WHERE date = ? ORDER BY created_at DESC').all(date) as UpupEnergy[];
  },

  create: async (content: string, date: string): Promise<UpupEnergy> => {
    const db = getDb();
    const result = db.prepare('INSERT INTO upup_energy (content, date) VALUES (?, ?)').run(content, date);
    return db.prepare('SELECT * FROM upup_energy WHERE id = ?').get(result.lastInsertRowid) as UpupEnergy;
  },

  update: async (id: number, content: string): Promise<UpupEnergy> => {
    const db = getDb();
    db.prepare("UPDATE upup_energy SET content = ?, updated_at = datetime('now') WHERE id = ?").run(content, id);
    return db.prepare('SELECT * FROM upup_energy WHERE id = ?').get(id) as UpupEnergy;
  },

  delete: async (id: number) => {
    const db = getDb();
    db.prepare('DELETE FROM upup_energy WHERE id = ?').run(id);
    return { success: true, message: '删除成功' };
  },
};
