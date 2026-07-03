import { getDb } from '../config/database.js';
import { calculateXPToNextLevel, checkLevelUp } from '../utils/xp.js';

export interface UserStats {
  id: number;
  level: number;
  xp: number;
  total_xp: number;
  xp_to_next: number;
  tasks_completed: number;
  wishes_fulfilled: number;
  created_at: string;
  updated_at: string;
}

export function getUserStats(): UserStats {
  const db = getDb();
  const stats = db.prepare('SELECT * FROM user_stats WHERE id = 1').get() as UserStats;
  return stats;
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

export function incrementTasksCompleted(): void {
  const db = getDb();
  db.prepare(`
    UPDATE user_stats 
    SET tasks_completed = tasks_completed + 1, updated_at = datetime('now')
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
