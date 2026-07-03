import { getDb } from '../config/database.js';
import { getUserStats } from './stats.service.js';
import { getDiaryStats } from './diaries.service.js';
import { isReportAvailable } from '../utils/date.js';

export interface YearlyReport {
  id: number;
  year: number;
  report_data: any;
  stats_snapshot: any;
  mode: string;
  created_at: string;
  updated_at: string;
}

export function getReport(year: number): YearlyReport | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM yearly_reports WHERE year = ?').get(year) as YearlyReport | undefined;
}

export function aggregateYearlyData(year: number): any {
  const db = getDb();

  // 任务统计
  const taskStats = db.prepare(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
    FROM tasks
    WHERE created_at LIKE ?
  `).get(`${year}-%`) as any;

  // 愿望统计
  const wishStats = db.prepare(`
    SELECT COUNT(*) as fulfilled
    FROM wishes
    WHERE status = 'fulfilled' AND fulfilled_at LIKE ?
  `).get(`${year}-%`) as any;

  // 日记统计
  const diaryStats = getDiaryStats(year);

  // 用户等级变化
  const stats = getUserStats();

  return {
    total_tasks: taskStats.total || 0,
    completed_tasks: taskStats.completed || 0,
    wishes_fulfilled: wishStats.fulfilled || 0,
    diary_entries: diaryStats.total_entries,
    avg_mood: diaryStats.avg_mood,
    monthly_mood: diaryStats.monthly_mood,
    current_level: stats.level,
    total_xp: stats.total_xp,
  };
}

export async function generateReport(year: number, mode: 'ai' | 'data_only' = 'data_only'): Promise<YearlyReport> {
  const db = getDb();
  
  // 检查是否已有缓存
  const existing = getReport(year);
  if (existing) return existing;

  const statsData = aggregateYearlyData(year);

  let reportData = {};

  if (mode === 'ai' && process.env.OPENAI_API_KEY) {
    // TODO: 调用 AI API 生成报告
    // 这里暂时降级为纯数据模式
    reportData = generateFallbackReport(statsData, year);
    mode = 'data_only';
  } else {
    reportData = generateFallbackReport(statsData, year);
  }

  const result = db.prepare(`
    INSERT INTO yearly_reports (year, report_data, stats_snapshot, mode)
    VALUES (?, ?, ?, ?)
  `).run(year, JSON.stringify(reportData), JSON.stringify(statsData), mode);

  return getReport(year)!;
}

function generateFallbackReport(stats: any, year: number): any {
  return {
    keywords: ['坚持', '成长', '突破'],
    highlights: [
      `完成了 ${stats.completed_tasks} 个任务`,
      `实现了 ${stats.wishes_fulfilled} 个愿望`,
      `写下了 ${stats.diary_entries} 篇日记`,
    ],
    emotion_analysis: stats.avg_mood >= 4 
      ? '今年整体情绪积极向上，保持良好心态！'
      : stats.avg_mood >= 3
      ? '今年情绪平稳，有起有落都是正常。'
      : '今年可能遇到了一些挑战，但每一次低谷都是成长的机会。',
    message: `${year}年，你一共获得了 ${stats.total_xp} 点经验值，等级达到 ${stats.current_level} 级。${stats.completed_tasks} 个任务的完成，每一步都算数。${stats.diary_entries} 篇日记记录了你的人生轨迹。新的一年，继续加油！`,
  };
}

export function checkReportAvailability(): { available: boolean; days_until: number } {
  const available = isReportAvailable();
  const now = new Date();
  const year = now.getFullYear();
  const activationDate = new Date(year, 11, 20);
  
  let days_until = 0;
  if (!available) {
    const diff = activationDate.getTime() - now.getTime();
    days_until = Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  return { available, days_until };
}
