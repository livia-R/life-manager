// XP 计算和升级相关工具

export function calculateXPToNextLevel(level: number): number {
  return level * 100;
}

export function checkLevelUp(xp: number, xpToNext: number): { leveled: boolean; remaining: number } {
  if (xp >= xpToNext) {
    return { leveled: true, remaining: xp - xpToNext };
  }
  return { leveled: false, remaining: xp };
}

// 日期工具函数
export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function getToday(): string {
  return formatDate(new Date());
}

export function isToday(dateStr: string): boolean {
  return dateStr === getToday();
}

export function isReportAvailable(): boolean {
  const now = new Date();
  const year = now.getFullYear();
  const activationDate = new Date(year, 11, 20);
  return now >= activationDate;
}
