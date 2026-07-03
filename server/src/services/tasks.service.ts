import { getDb } from '../config/database.js';
import { calculateXPReward } from '../utils/xp.js';
import { addXP, incrementTasksCompleted } from './stats.service.js';
import { openLootbox } from './lootbox.service.js';
import { checkPlanCompletion } from './linkage.service.js';

export interface Task {
  id: number;
  parent_id: number | null;
  title: string;
  description: string;
  priority: number;
  deadline: string | null;
  status: string;
  xp_reward: number;
  sort_order: number;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  children?: Task[];
}

export function getAllTasks(parentId: number | null = null, status?: string): Task[] {
  const db = getDb();
  let query = 'SELECT * FROM tasks WHERE parent_id IS NULL';
  const params: any[] = [];

  if (parentId !== null) {
    query = 'SELECT * FROM tasks WHERE parent_id = ?';
    params.push(parentId);
  }

  if (status) {
    query += ' AND status = ?';
    params.push(status);
  }

  query += ' ORDER BY sort_order, created_at DESC';
  const tasks = db.prepare(query).all(...params) as Task[];
  
  // 递归加载子任务
  return tasks.map(task => ({
    ...task,
    children: getAllTasks(task.id),
  }));
}

export function getTaskById(id: number): Task | undefined {
  const db = getDb();
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) as Task | undefined;
  if (task) {
    task.children = getAllTasks(task.id);
  }
  return task;
}

export function createTask(data: {
  title: string;
  description?: string;
  parent_id?: number;
  priority?: number;
  deadline?: string;
  xp_reward?: number;
}): Task {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO tasks (title, description, parent_id, priority, deadline, xp_reward)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    data.title,
    data.description || '',
    data.parent_id || null,
    data.priority || 2,
    data.deadline || null,
    data.xp_reward || 0
  );
  return getTaskById(result.lastInsertRowid as number)!;
}

export function updateTask(id: number, data: Partial<Task>): Task | undefined {
  const db = getDb();
  const fields: string[] = [];
  const values: any[] = [];

  if (data.title !== undefined) { fields.push('title = ?'); values.push(data.title); }
  if (data.description !== undefined) { fields.push('description = ?'); values.push(data.description); }
  if (data.priority !== undefined) { fields.push('priority = ?'); values.push(data.priority); }
  if (data.deadline !== undefined) { fields.push('deadline = ?'); values.push(data.deadline); }
  if (data.status !== undefined) { fields.push('status = ?'); values.push(data.status); }
  if (data.sort_order !== undefined) { fields.push('sort_order = ?'); values.push(data.sort_order); }

  if (fields.length === 0) return getTaskById(id);

  fields.push("updated_at = datetime('now')");
  values.push(id);

  db.prepare(`UPDATE tasks SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return getTaskById(id);
}

export function deleteTask(id: number): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  return result.changes > 0;
}

export function completeTask(id: number): {
  task: Task;
  xpGained: number;
  leveledUp: boolean;
  newLevel: number;
  lootbox: any;
} {
  const db = getDb();
  const task = getTaskById(id);
  if (!task) throw new Error('Task not found');
  if (task.status === 'completed') throw new Error('Task already completed');

  // 计算 XP
  const xpGained = calculateXPReward(task.xp_reward);

  // 事务：更新任务状态 + 增加 XP + 记录宝箱
  const completeTransaction = db.transaction(() => {
    // 更新任务状态
    db.prepare(`
      UPDATE tasks 
      SET status = 'completed', completed_at = datetime('now'), updated_at = datetime('now')
      WHERE id = ?
    `).run(id);

    // 增加 XP
    const { leveledUp, newLevel } = addXP(xpGained);
    incrementTasksCompleted();

    // 开启宝箱
    const lootboxResult = openLootbox(id);

    // 检查计划联动
    checkPlanCompletion(task.title);

    return { leveledUp, newLevel, lootboxResult };
  });

  const { leveledUp, newLevel, lootboxResult } = completeTransaction();

  return {
    task: getTaskById(id)!,
    xpGained,
    leveledUp,
    newLevel,
    lootbox: lootboxResult,
  };
}

export function getTodayTasks(): Task[] {
  const db = getDb();
  const today = new Date().toISOString().split('T')[0];
  const tasks = db.prepare(`
    SELECT * FROM tasks 
    WHERE (deadline = ? OR status = 'in_progress')
    AND status != 'completed'
    ORDER BY priority, deadline
  `).all(today) as Task[];

  return tasks.map(task => ({
    ...task,
    children: getAllTasks(task.id),
  }));
}
