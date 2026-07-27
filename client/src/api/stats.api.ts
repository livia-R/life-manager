import { getDb } from '../db/database';
import { calculateXPToNextLevel } from '../utils/helpers';
import type { UserStats } from '../types';

export const statsApi = {
  get: async (): Promise<UserStats> => {
    const db = getDb();
    const stats = db.prepare('SELECT * FROM user_stats WHERE id = 1').get() as UserStats;

    // 动态计算统计（与服务端逻辑一致）
    const plansCompleted = db.prepare(
      "SELECT COUNT(*) as count FROM plans WHERE status = 'completed'"
    ).get() as any;

    const wishesFulfilled = db.prepare(
      "SELECT COUNT(*) as count FROM wishes WHERE status = 'fulfilled'"
    ).get() as any;

    const achievementsCount = db.prepare(
      "SELECT COUNT(*) as count FROM achievements"
    ).get() as any;

    const completedCount = plansCompleted.count || 0;
    const achievementCount = achievementsCount.count || 0;

    let totalXP = completedCount + achievementCount;
    let level = 1;
    let currentXP = totalXP;
    let xpToNext = calculateXPToNextLevel(level);

    while (currentXP >= xpToNext) {
      currentXP -= xpToNext;
      level++;
      xpToNext = calculateXPToNextLevel(level);
    }

    return {
      ...stats,
      xp: currentXP,
      total_xp: totalXP,
      level: level,
      xp_to_next: xpToNext,
      plans_completed: completedCount,
      wishes_fulfilled: wishesFulfilled.count || 0,
    };
  },
};
