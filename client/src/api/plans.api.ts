import { getDb } from '../db/database';
import { calculateXPToNextLevel } from '../utils/helpers';
import type { Plan } from '../types';

function getChildPlans(parentId: number): Plan[] {
  const db = getDb();
  const plans = db.prepare('SELECT * FROM plans WHERE parent_id = ? ORDER BY sort_order').all(parentId) as Plan[];
  return plans.map(plan => ({
    ...plan,
    children: getChildPlans(plan.id),
  }));
}

function getPlanById(id: number): Plan | undefined {
  const db = getDb();
  const plan = db.prepare('SELECT * FROM plans WHERE id = ?').get(id) as Plan | undefined;
  if (plan) {
    plan.children = getChildPlans(plan.id);
  }
  return plan;
}

export const plansApi = {
  getAll: async (type?: string, status?: string) => {
    const db = getDb();
    let query = 'SELECT * FROM plans WHERE parent_id IS NULL';
    const params: any[] = [];

    if (type) {
      query = 'SELECT * FROM plans WHERE type = ? AND parent_id IS NULL';
      params.push(type);
    }
    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    query += ' ORDER BY start_date DESC, sort_order';

    const plans = db.prepare(query).all(...params) as Plan[];
    return plans.map(plan => ({
      ...plan,
      children: getChildPlans(plan.id),
    }));
  },

  getAllCompleted: async () => {
    const db = getDb();
    return db.prepare("SELECT * FROM plans WHERE status = 'completed' ORDER BY completed_at DESC").all() as Plan[];
  },

  getByMandalaCellRef: async (cellRef: string) => {
    const db = getDb();
    const plan = db.prepare('SELECT * FROM plans WHERE mandala_cell_ref = ? AND parent_id IS NULL').get(cellRef) as Plan | undefined;
    if (plan) {
      plan.children = getChildPlans(plan.id);
      return [plan];
    }
    return [];
  },

  get: async (id: number) => {
    const db = getDb();
    const plan = getPlanById(id);
    if (!plan) throw new Error('Plan not found');
    return plan;
  },

  create: async (data: Partial<Plan>) => {
    const db = getDb();
    const result = db.prepare(`
      INSERT INTO plans (title, description, parent_id, type, start_date, end_date, mandala_cell_ref)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.title, data.description || '', data.parent_id || null,
      data.type, data.start_date, data.end_date, data.mandala_cell_ref || null
    );
    return getPlanById(result.lastInsertRowid)!;
  },

  update: async (id: number, data: Partial<Plan>) => {
    const db = getDb();
    const fields: string[] = [];
    const values: any[] = [];

    if (data.title !== undefined) { fields.push('title = ?'); values.push(data.title); }
    if (data.description !== undefined) { fields.push('description = ?'); values.push(data.description); }
    if (data.status !== undefined) { fields.push('status = ?'); values.push(data.status); }
    if (data.progress !== undefined) { fields.push('progress = ?'); values.push(data.progress); }
    if (data.sort_order !== undefined) { fields.push('sort_order = ?'); values.push(data.sort_order); }

    if (fields.length === 0) return getPlanById(id);

    fields.push("updated_at = datetime('now')");
    values.push(id);

    db.prepare(`UPDATE plans SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return getPlanById(id);
  },

  delete: async (id: number) => {
    const db = getDb();
    const result = db.prepare('DELETE FROM plans WHERE id = ?').run(id);
    return { success: result.changes > 0 };
  },

  complete: async (id: number) => {
    const db = getDb();
    const plan = db.prepare("SELECT * FROM plans WHERE id = ? AND status != 'completed'").get(id) as Plan | undefined;
    if (!plan) return getPlanById(id);

    db.prepare(`
      UPDATE plans SET status = 'completed', progress = 100, completed_at = datetime('now'), updated_at = datetime('now')
      WHERE id = ?
    `).run(id);

    // 主计划完成获得 1 XP
    if (!plan.parent_id) {
      const stats = db.prepare('SELECT * FROM user_stats WHERE id = 1').get() as any;
      let currentXP = stats.xp + 1;
      let currentLevel = stats.level;
      let xpToNext = calculateXPToNextLevel(currentLevel);
      let leveledUp = false;

      if (currentXP >= xpToNext) {
        currentXP -= xpToNext;
        currentLevel++;
        xpToNext = calculateXPToNextLevel(currentLevel);
        leveledUp = true;
      }

      db.prepare(`
        UPDATE user_stats SET xp = ?, level = ?, total_xp = total_xp + 1, xp_to_next = ?,
        plans_completed = plans_completed + 1, updated_at = datetime('now')
        WHERE id = 1
      `).run(currentXP, currentLevel, xpToNext);
    }

    return getPlanById(id);
  },

  getYearlyProgress: async (year: number) => {
    const db = getDb();
    const months = [];

    for (let month = 1; month <= 12; month++) {
      const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
      const endDate = month === 12
        ? `${year}-12-31`
        : `${year}-${String(month + 1).padStart(2, '0')}-01`;

      const plans = db.prepare(`
        SELECT COUNT(*) as total,
               SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
        FROM plans WHERE type = 'monthly' AND start_date >= ? AND start_date < ?
      `).get(startDate, endDate) as any;

      months.push({
        month,
        total: plans.total || 0,
        completed: plans.completed || 0,
        progress: plans.total > 0 ? (plans.completed / plans.total) * 100 : 0,
      });
    }

    return { year, months };
  },

  getMonthlyContributions: async (year: number, month: number) => {
    const db = getDb();
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = month === 12
      ? `${year + 1}-01-01`
      : `${year}-${String(month + 1).padStart(2, '0')}-01`;

    const tasks = db.prepare(`
      SELECT DATE(completed_at) as date, COUNT(*) as count
      FROM tasks WHERE status = 'completed' AND completed_at >= ? AND completed_at < ?
      GROUP BY DATE(completed_at)
    `).all(startDate, endDate) as any[];

    const days = tasks.map((t: any) => ({
      date: t.date,
      count: t.count,
      level: Math.min(4, Math.ceil(t.count / 2)),
    }));

    return { year, month, days };
  },
};
