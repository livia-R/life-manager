import { getDb } from '../config/database.js';
import { isSimilarEnough } from '../utils/similarity.js';
import { createTask } from './tasks.service.js';
import { completePlan } from './plans.service.js';
import { getToday } from '../utils/date.js';

// 计划 → 任务：从计划生成任务
export function generateTaskFromPlan(planId: number): any {
  const db = getDb();
  const plan = db.prepare('SELECT * FROM plans WHERE id = ?').get(planId) as any;
  
  if (!plan) throw new Error('Plan not found');

  // 创建同名任务
  const task = createTask({
    title: plan.title,
    description: plan.description,
    deadline: plan.end_date,
  });

  // 建立关联
  db.prepare(`
    INSERT INTO plan_task_links (plan_id, task_id) VALUES (?, ?)
  `).run(planId, task.id);

  return { task, plan };
}

// 任务 → 计划：检查是否自动完成计划
export function checkPlanCompletion(taskTitle: string): void {
  const db = getDb();
  const today = getToday();

  // 查找今日每日计划
  const dailyPlans = db.prepare(`
    SELECT * FROM plans 
    WHERE type = 'daily' AND start_date = ? AND status = 'active'
  `).all(today) as any[];

  for (const plan of dailyPlans) {
    if (isSimilarEnough(taskTitle, plan.title)) {
      completePlan(plan.id);
    }
  }
}

// 任务 → 日记：完成任务时记一笔
export function addDiaryEntry(taskId: number, content: string): any {
  const db = getDb();
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId) as any;
  
  if (!task) throw new Error('Task not found');

  const today = getToday();
  const entryContent = `[完成任务] ${task.title}\n${content}`;

  const existing = db.prepare('SELECT * FROM diaries WHERE date = ?').get(today) as any;
  if (existing) {
    const newContent = existing.content + (existing.content ? '\n\n' : '') + entryContent;
    db.prepare('UPDATE diaries SET content = ?, updated_at = datetime(\'now\') WHERE date = ?').run(newContent, today);
    return db.prepare('SELECT * FROM diaries WHERE date = ?').get(today);
  } else {
    db.prepare('INSERT INTO diaries (date, content) VALUES (?, ?)').run(today, entryContent);
    return db.prepare('SELECT * FROM diaries WHERE date = ?').get(today);
  }
}

// 日记 → 计划：获取未完成任务（顺延）
export function getUncompletedPlans(date: string): any[] {
  const db = getDb();
  
  const plans = db.prepare(`
    SELECT p.*, ptl.task_id
    FROM plans p
    LEFT JOIN plan_task_links ptl ON p.id = ptl.plan_id
    LEFT JOIN tasks t ON ptl.task_id = t.id
    WHERE p.type = 'daily' AND p.start_date = ? AND p.status = 'active'
    AND (t.id IS NULL OR t.status != 'completed')
  `).all(date) as any[];

  return plans;
}

// 顺延计划到明天
export function carryForwardPlan(planId: number): any {
  const db = getDb();
  const plan = db.prepare('SELECT * FROM plans WHERE id = ?').get(planId) as any;
  
  if (!plan) throw new Error('Plan not found');

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  // 创建明天的计划副本
  const result = db.prepare(`
    INSERT INTO plans (title, description, type, start_date, end_date)
    VALUES (?, ?, 'daily', ?, ?)
  `).run(plan.title, plan.description, tomorrowStr, tomorrowStr);

  return db.prepare('SELECT * FROM plans WHERE id = ?').get(result.lastInsertRowid);
}
