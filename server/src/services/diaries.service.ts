import { getDb } from '../config/database.js';

export interface Diary {
  id: number;
  date: string;
  content: string;
  mood: number | null;
  highlight: string;
  tasks_completed_count: number;
  xp_earned: number;
  // 情绪拥抱记录
  emotion_embrace?: string;
  emotion_feeling?: string;
  emotion_thoughts?: string;
  emotion_physical?: string;
  // 小确幸记录
  little_happiness?: string;
  // UpUp 能量记录
  upup_energy?: string;
  created_at: string;
  updated_at: string;
}

export function getAllDiaries(year?: number, month?: number): Diary[] {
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
  return db.prepare(query).all(...params) as Diary[];
}

export function getDiaryByDate(date: string): Diary | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM diaries WHERE date = ?').get(date) as Diary | undefined;
}

export function getDiaryById(id: number): Diary | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM diaries WHERE id = ?').get(id) as Diary | undefined;
}

export function createOrUpdateDiary(data: {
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
}): Diary {
  const db = getDb();
  const existing = getDiaryByDate(data.date);

  if (existing) {
    // 只更新请求中提供的字段，未提供的字段保留原值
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

    return getDiaryByDate(data.date)!;
  } else {
    const result = db.prepare(`
      INSERT INTO diaries (date, content, mood, highlight, emotion_embrace, emotion_feeling, emotion_thoughts, emotion_physical, little_happiness, upup_energy)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.date, 
      data.content || '', 
      data.mood || null, 
      data.highlight || '',
      data.emotion_embrace || null,
      data.emotion_feeling || null,
      data.emotion_thoughts || null,
      data.emotion_physical || null,
      data.little_happiness || null,
      data.upup_energy || null
    );

    return getDiaryById(result.lastInsertRowid as number)!;
  }
}

export function updateDiary(id: number, data: Partial<Diary>): Diary | undefined {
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

  if (fields.length === 0) return getDiaryById(id);

  fields.push("updated_at = datetime('now')");
  values.push(id);

  db.prepare(`UPDATE diaries SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return getDiaryById(id);
}

export function deleteDiary(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM diaries WHERE id = ?').run(id);
  return result.changes > 0;
}

export function getDiaryStats(year: number): any {
  const db = getDb();
  
  const totalEntries = db.prepare(`
    SELECT COUNT(*) as count FROM diaries WHERE date LIKE ?
  `).get(`${year}-%`) as any;

  const avgMood = db.prepare(`
    SELECT AVG(mood) as avg FROM diaries WHERE date LIKE ? AND mood IS NOT NULL
  `).get(`${year}-%`) as any;

  const monthlyMood = db.prepare(`
    SELECT CAST(SUBSTR(date, 6, 2) AS INTEGER) as month, AVG(mood) as avg
    FROM diaries
    WHERE date LIKE ? AND mood IS NOT NULL
    GROUP BY month
    ORDER BY month
  `).all(`${year}-%`) as any[];

  return {
    year,
    total_entries: totalEntries.count || 0,
    avg_mood: avgMood.avg || 0,
    monthly_mood: monthlyMood,
  };
}

export function incrementDiaryTaskCount(date: string, xpEarned: number): void {
  const db = getDb();
  const diary = getDiaryByDate(date);

  if (diary) {
    db.prepare(`
      UPDATE diaries 
      SET tasks_completed_count = tasks_completed_count + 1, 
          xp_earned = xp_earned + ?,
          updated_at = datetime('now')
      WHERE date = ?
    `).run(xpEarned, date);
  }
}
