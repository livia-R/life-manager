// XP 计算和升级相关工具

export function calculateXPReward(customXP?: number): number {
  if (customXP && customXP > 0) return customXP;
  // 10~30 随机 XP
  return Math.floor(Math.random() * 21) + 10;
}

export function calculateXPToNextLevel(level: number): number {
  return level * 100;
}

export function checkLevelUp(xp: number, xpToNext: number): { leveled: boolean; remaining: number } {
  if (xp >= xpToNext) {
    return { leveled: true, remaining: xp - xpToNext };
  }
  return { leveled: false, remaining: xp };
}
