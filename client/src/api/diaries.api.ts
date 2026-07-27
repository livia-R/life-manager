import { getDb } from '../db/database';
import type { Diary } from '../types';

export const diariesApi = {
  getAll: async (year?: number, month?: number) => {
    const db = getDb();
    let query = 'SELECT * FROM diaries';
    const params: any[] = [];

    if (year && month) {
      query += ' WHERE date LIKE ?';
      params.push(`${year}-${String(month).padStart(2, '0')}-%`);
    } else if (year) {
      query += ' WHERE date LIKE ?';
      params.push(`${year}-%`);
    }

    query += ' ORDER BY date DESC';
    const data = db.prepare(query).all(...params) as Diary[];
    return { success: true, data };
  },

  getByDate: async (date: string) => {
    const db = getDb();
    const data = db.prepare('SELECT * FROM diaries WHERE date = ?').get(date) as Diary | undefined;
    if (!data) return { success: false, message: 'Diary not found' };
    return { success: true, data };
  },

  createOrUpdate: async (data: {
    date: string;
    content?: string;
    mood?: number;
    highlight?: string;
    emotion_embrace?: string;
    emotion_feeling?: string;
    emotion_thoughts?: string;
    emotion_physical?: string;
    little_happiness?: string;
    upup_energy?: string;
  }) => {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM diaries WHERE date = ?').get(data.date) as Diary | undefined;

    if (existing) {
      const updates: string[] = [];
      const values: any[] = [];

      if (data.content !== undefined) { updates.push('content = ?'); values.push(data.content); }
      if (data.mood !== undefined) { updates.push('mood = ?'); values.push(data.mood); }
      if (data.highlight !== undefined) { updates.push('highlight = ?'); values.push(data.highlight); }
      if (data.emotion_embrace !== undefined) { updates.push('emotion_embrace = ?'); values.push(data.emotion_embrace); }
      if (data.emotion_feeling !== undefined) { updates.push('emotion_feeling = ?'); values.push(data.emotion_feeling); }
      if (data.emotion_thoughts !== undefined) { updates.push('emotion_thoughts = ?'); values.push(data.emotion_thoughts); }
      if (data.emotion_physical !== undefined) { updates.push('emotion_physical = ?'); values.push(data.emotion_physical); }
      if (data.little_happiness !== undefined) { updates.push('little_happiness = ?'); values.push(data.little_happiness); }
      if (data.upup_energy !== undefined) { updates.push('upup_energy = ?'); values.push(data.upup_energy); }

      updates.push("updated_at = datetime('now')");
      values.push(data.date);

      db.prepare(`UPDATE diaries SET ${updates.join(', ')} WHERE date = ?`).run(...values);
      const diary = db.prepare('SELECT * FROM diaries WHERE date = ?').get(data.date) as Diary;
      return { success: true, data: diary };
    } else {
      const result = db.prepare(`
        INSERT INTO diaries (date, content, mood, highlight, emotion_embrace, emotion_feeling, emotion_thoughts, emotion_physical, little_happiness, upup_energy)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        data.date, data.content || '', data.mood || null, data.highlight || '',
        data.emotion_embrace || null, data.emotion_feeling || null,
        data.emotion_thoughts || null, data.emotion_physical || null,
        data.little_happiness || null, data.upup_energy || null
      );
      const diary = db.prepare('SELECT * FROM diaries WHERE id = ?').get(result.lastInsertRowid) as Diary;
      return { success: true, data: diary };
    }
  },

  update: async (id: number, data: Partial<Diary>) => {
    const db = getDb();
    const fields: string[] = [];
    const values: any[] = [];

    if (data.content !== undefined) { fields.push('content = ?'); values.push(data.content); }
    if (data.mood !== undefined) { fields.push('mood = ?'); values.push(data.mood); }
    if (data.highlight !== undefined) { fields.push('highlight = ?'); values.push(data.highlight); }
    if (data.emotion_embrace !== undefined) { fields.push('emotion_embrace = ?'); values.push(data.emotion_embrace); }
    if (data.emotion_feeling !== undefined) { fields.push('emotion_feeling = ?'); values.push(data.emotion_feeling); }
    if (data.emotion_thoughts !== undefined) { fields.push('emotion_thoughts = ?'); values.push(data.emotion_thoughts); }
    if (data.emotion_physical !== undefined) { fields.push('emotion_physical = ?'); values.push(data.emotion_physical); }
    if (data.little_happiness !== undefined) { fields.push('little_happiness = ?'); values.push(data.little_happiness); }
    if (data.upup_energy !== undefined) { fields.push('upup_energy = ?'); values.push(data.upup_energy); }

    if (fields.length === 0) {
      const diary = db.prepare('SELECT * FROM diaries WHERE id = ?').get(id) as Diary;
      return { success: true, data: diary };
    }

    fields.push("updated_at = datetime('now')");
    values.push(id);

    db.prepare(`UPDATE diaries SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    const diary = db.prepare('SELECT * FROM diaries WHERE id = ?').get(id) as Diary;
    return { success: true, data: diary };
  },

  delete: async (id: number) => {
    const db = getDb();
    const result = db.prepare('DELETE FROM diaries WHERE id = ?').run(id);
    if (result.changes === 0) return { success: false, message: 'Diary not found' };
    return { success: true, message: '删除成功' };
  },

  getStats: async (year: number) => {
    const db = getDb();
    const totalEntries = db.prepare("SELECT COUNT(*) as count FROM diaries WHERE date LIKE ?").get(`${year}-%`) as any;
    const avgMood = db.prepare("SELECT AVG(mood) as avg FROM diaries WHERE date LIKE ? AND mood IS NOT NULL").get(`${year}-%`) as any;
    const monthlyMood = db.prepare(`
      SELECT CAST(SUBSTR(date, 6, 2) AS INTEGER) as month, AVG(mood) as avg
      FROM diaries WHERE date LIKE ? AND mood IS NOT NULL
      GROUP BY month ORDER BY month
    `).all(`${year}-%`) as any[];

    return {
      success: true,
      data: {
        year,
        total_entries: totalEntries.count || 0,
        avg_mood: avgMood.avg || 0,
        monthly_mood: monthlyMood,
      },
    };
  },
};
