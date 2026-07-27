import { getDb } from '../db/database';
import { isReportAvailable } from '../utils/helpers';
import type { YearlyReport } from '../types';

function getDiaryStats(year: number) {
  const db = getDb();
  const totalEntries = db.prepare("SELECT COUNT(*) as count FROM diaries WHERE date LIKE ?").get(`${year}-%`) as any;
  const avgMood = db.prepare("SELECT AVG(mood) as avg FROM diaries WHERE date LIKE ? AND mood IS NOT NULL").get(`${year}-%`) as any;
  const monthlyMood = db.prepare(`
    SELECT CAST(SUBSTR(date, 6, 2) AS INTEGER) as month, AVG(mood) as avg
    FROM diaries WHERE date LIKE ? AND mood IS NOT NULL
    GROUP BY month ORDER BY month
  `).all(`${year}-%`) as any[];

  return {
    year,
    total_entries: totalEntries.count || 0,
    avg_mood: avgMood.avg || 0,
    monthly_mood: monthlyMood,
  };
}

function getUserStats() {
  const db = getDb();
  const stats = db.prepare('SELECT * FROM user_stats WHERE id = 1').get() as any;
  const plansCompleted = db.prepare("SELECT COUNT(*) as count FROM plans WHERE status = 'completed'").get() as any;
  const wishesFulfilled = db.prepare("SELECT COUNT(*) as count FROM wishes WHERE status = 'fulfilled'").get() as any;
  const achievementsCount = db.prepare("SELECT COUNT(*) as count FROM achievements").get() as any;

  return {
    ...stats,
    plans_completed: plansCompleted.count || 0,
    wishes_fulfilled: wishesFulfilled.count || 0,
    total_xp: (plansCompleted.count || 0) + (achievementsCount.count || 0),
  };
}

function aggregateYearlyData(year: number) {
  const db = getDb();
  const taskStats = db.prepare(`
    SELECT COUNT(*) as total, SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
    FROM tasks WHERE created_at LIKE ?
  `).get(`${year}-%`) as any;

  const wishStats = db.prepare(`
    SELECT COUNT(*) as fulfilled FROM wishes WHERE status = 'fulfilled' AND fulfilled_at LIKE ?
  `).get(`${year}-%`) as any;

  const diaryStats = getDiaryStats(year);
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

function generateFallbackReport(stats: any, year: number) {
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

export const reportsApi = {
  get: async (year: number) => {
    const db = getDb();
    const report = db.prepare('SELECT * FROM yearly_reports WHERE year = ?').get(year) as YearlyReport | undefined;
    if (!report) throw new Error('Report not found. Please generate it first.');
    return report;
  },

  generate: async (year: number, mode: 'ai' | 'data_only' = 'data_only') => {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM yearly_reports WHERE year = ?').get(year) as YearlyReport | undefined;
    if (existing) return existing;

    const statsData = aggregateYearlyData(year);
    const reportData = generateFallbackReport(statsData, year);
    const actualMode = 'data_only';

    db.prepare(`
      INSERT INTO yearly_reports (year, report_data, stats_snapshot, mode)
      VALUES (?, ?, ?, ?)
    `).run(year, JSON.stringify(reportData), JSON.stringify(statsData), actualMode);

    return db.prepare('SELECT * FROM yearly_reports WHERE year = ?').get(year) as YearlyReport;
  },

  checkAvailability: async () => {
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
  },
};
