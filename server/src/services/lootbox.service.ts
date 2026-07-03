import { getDb } from '../config/database.js';
import { getRandomPendingWish, fulfillWish } from './wishes.service.js';
import { addXP, incrementWishesFulfilled } from './stats.service.js';

const FALLBACK_XP = 15;

export interface LootboxResult {
  wish?: any;
  xpGained: number;
  isFallback: boolean;
}

export function openLootbox(taskId: number): LootboxResult {
  const db = getDb();

  const openTransaction = db.transaction(() => {
    // 尝试从许愿池随机抽取一个 pending 愿望
    const wish = getRandomPendingWish();

    if (wish) {
      // 抽中愿望
      const fulfilledWish = fulfillWish(wish.id, taskId);
      incrementWishesFulfilled();

      // 记录宝箱历史
      db.prepare(`
        INSERT INTO lootbox_history (task_id, wish_id, xp_gained, is_fallback)
        VALUES (?, ?, 0, 0)
      `).run(taskId, wish.id);

      return {
        wish: fulfilledWish,
        xpGained: 0,
        isFallback: false,
      };
    } else {
      // 许愿池为空，给保底 XP
      addXP(FALLBACK_XP);

      // 记录宝箱历史
      db.prepare(`
        INSERT INTO lootbox_history (task_id, wish_id, xp_gained, is_fallback)
        VALUES (?, NULL, ?, 1)
      `).run(taskId, FALLBACK_XP);

      return {
        wish: undefined,
        xpGained: FALLBACK_XP,
        isFallback: true,
      };
    }
  });

  return openTransaction();
}

export function getLootboxHistory(limit = 20, offset = 0): any[] {
  const db = getDb();
  const records = db.prepare(`
    SELECT lh.*, w.title as wish_title, w.status as wish_status, t.title as task_title
    FROM lootbox_history lh
    LEFT JOIN wishes w ON lh.wish_id = w.id
    LEFT JOIN tasks t ON lh.task_id = t.id
    ORDER BY lh.created_at DESC
    LIMIT ? OFFSET ?
  `).all(limit, offset);
  return records;
}
