import { getDb } from '../config/database.js';
import { addXP } from './stats.service.js';

export interface Plan {
  id: number;
  parent_id: number | null;
  title: string;
  description: string;
  type: 'yearly' | 'monthly' | 'daily';
  status: string;
  progress: number;
  start_date: string;
  end_date: string;
  sort_order: number;
  completed_at: string | null;
  mandala_cell_ref?: string | null;
  created_at: string;
  updated_at: string;
  children?: Plan[];
  tasks?: any[];
}

export function getAllPlans(type?: string, status?: string): Plan[] {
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
}

// 获取所有已完成的计划（包括子计划）
export function getAllCompletedPlans(): Plan[] {
  const db = getDb();
  const plans = db.prepare(`
    SELECT * FROM plans WHERE status = 'completed' ORDER BY completed_at DESC
  `).all() as Plan[];
  return plans;
}

function getChildPlans(parentId: number): Plan[] {
  const db = getDb();
  const plans = db.prepare(`
    SELECT * FROM plans WHERE parent_id = ? ORDER BY sort_order
  `).all(parentId) as Plan[];

  return plans.map(plan => ({
    ...plan,
    children: getChildPlans(plan.id),
  }));
}

export function getPlanById(id: number): Plan | undefined {
  const db = getDb();
  const plan = db.prepare('SELECT * FROM plans WHERE id = ?').get(id) as Plan | undefined;
  if (plan) {
    plan.children = getChildPlans(plan.id);
  }
  return plan;
}

export function createPlan(data: {
  title: string;
  description?: string;
  parent_id?: number;
  mandala_cell_ref?: string;
  type: 'yearly' | 'monthly' | 'daily';
  start_date: string;
  end_date: string;
}): Plan {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO plans (title, description, parent_id, type, start_date, end_date, mandala_cell_ref)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.title,
    data.description || '',
    data.parent_id || null,
    data.type,
    data.start_date,
    data.end_date,
    data.mandala_cell_ref || null
  );
  return getPlanById(result.lastInsertRowid as number)!;
}

export function getPlanByMandalaCellRef(cellRef: string): Plan | undefined {
  const db = getDb();
  const plan = db.prepare('SELECT * FROM plans WHERE mandala_cell_ref = ? AND parent_id IS NULL').get(cellRef) as Plan | undefined;
  if (plan) {
    plan.children = getChildPlans(plan.id);
  }
  return plan;
}

export function updatePlan(id: number, data: Partial<Plan>): Plan | undefined {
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
}

export function deletePlan(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM plans WHERE id = ?').run(id);
  return result.changes > 0;
}

export function completePlan(id: number): Plan | undefined {
  const db = getDb();
  const plan = db.prepare('SELECT * FROM plans WHERE id = ? AND status != ?').get(id, 'completed') as Plan | undefined;
  if (!plan) return getPlanById(id);

  db.prepare(`
    UPDATE plans 
    SET status = 'completed', progress = 100, completed_at = datetime('now'), updated_at = datetime('now')
    WHERE id = ?
  `).run(id);

  // 每完成一个计划获得 1 XP（仅主计划，子计划不计）
  if (!plan.parent_id) {
    addXP(1);
    // 增加完成计划计数
    db.prepare(`
      UPDATE user_stats SET plans_completed = plans_completed + 1, updated_at = datetime('now') WHERE id = 1
    `).run();
  }

  return getPlanById(id);
}

export function getYearlyProgress(year: number): any {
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
      FROM plans
      WHERE type = 'monthly' AND start_date >= ? AND start_date < ?
    `).get(startDate, endDate) as any;

    months.push({
      month,
      total: plans.total || 0,
      completed: plans.completed || 0,
      progress: plans.total > 0 ? (plans.completed / plans.total) * 100 : 0,
    });
  }

  return { year, months };
}

export function getMonthlyContributions(year: number, month: number): any {
  const db = getDb();
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = month === 12
    ? `${year + 1}-01-01`
    : `${year}-${String(month + 1).padStart(2, '0')}-01`;

  const tasks = db.prepare(`
    SELECT DATE(completed_at) as date, COUNT(*) as count
    FROM tasks
    WHERE status = 'completed' AND completed_at >= ? AND completed_at < ?
    GROUP BY DATE(completed_at)
  `).all(startDate, endDate) as any[];

  const days = tasks.map(t => ({
    date: t.date,
    count: t.count,
    level: Math.min(4, Math.ceil(t.count / 2)),
  }));

  return { year, month, days };
}
