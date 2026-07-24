import { getDb } from '../config/database.js';
import { calculateXPToNextLevel, checkLevelUp } from '../utils/xp.js';

export interface UserStats {
  id: number;
  level: number;
  xp: number;
  total_xp: number;
  xp_to_next: number;
  tasks_completed: number;
  plans_completed: number;
  wishes_fulfilled: number;
  created_at: string;
  updated_at: string;
}

export function getUserStats(): UserStats {
  const db = getDb();
  const stats = db.prepare('SELECT * FROM user_stats WHERE id = 1').get() as UserStats;
  
  // 从实际数据动态计算，确保统计准确（包括所有已完成的计划，含子计划）
  const plansCompleted = db.prepare(
    "SELECT COUNT(*) as count FROM plans WHERE status = 'completed'"
  ).get() as any;
  
  const wishesFulfilled = db.prepare(
    "SELECT COUNT(*) as count FROM wishes WHERE status = 'fulfilled'"
  ).get() as any;
  
  // 手动成就也计入 XP（每个成就 1 XP）
  const achievementsCount = db.prepare(
    "SELECT COUNT(*) as count FROM achievements"
  ).get() as any;
  
  const completedCount = plansCompleted.count || 0;
  const achievementCount = achievementsCount.count || 0;
  
  // 根据完成计划数 + 成就数重新计算 XP 和等级（每个计划/成就获得 1 XP）
  let totalXP = completedCount + achievementCount;
  let level = 1;
  let currentXP = totalXP;
  let xpToNext = calculateXPToNextLevel(level);
  
  // 计算等级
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
}

export function addXP(amount: number): { stats: UserStats; leveledUp: boolean; newLevel: number } {
  const db = getDb();
  const stats = getUserStats();
  
  let currentXP = stats.xp + amount;
  let currentLevel = stats.level;
  let currentXPToNext = stats.xp_to_next;
  let leveledUp = false;

  // 检查是否升级
  const levelCheck = checkLevelUp(currentXP, currentXPToNext);
  if (levelCheck.leveled) {
    currentLevel += 1;
    currentXP = levelCheck.remaining;
    currentXPToNext = calculateXPToNextLevel(currentLevel);
    leveledUp = true;
  }

  db.prepare(`
    UPDATE user_stats 
    SET xp = ?, level = ?, total_xp = total_xp + ?, xp_to_next = ?, updated_at = datetime('now')
    WHERE id = 1
  `).run(currentXP, currentLevel, amount, currentXPToNext);

  return { stats: getUserStats(), leveledUp, newLevel: currentLevel };
}

export function incrementPlansCompleted(): void {
  const db = getDb();
  db.prepare(`
    UPDATE user_stats 
    SET plans_completed = plans_completed + 1, updated_at = datetime('now')
    WHERE id = 1
  `).run();
}

export function incrementWishesFulfilled(): void {
  const db = getDb();
  db.prepare(`
    UPDATE user_stats 
    SET wishes_fulfilled = wishes_fulfilled + 1, updated_at = datetime('now')
    WHERE id = 1
  `).run();
}
