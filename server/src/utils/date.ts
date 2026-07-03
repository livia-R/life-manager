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

export function getDaysUntilActivation(): number {
  const now = new Date();
  const year = now.getFullYear();
  const activationDate = new Date(year, 11, 20); // 12月20日
  
  if (now >= activationDate) return 0;
  
  const nextYear = new Date(year + 1, 11, 20);
  const diff = nextYear.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function isReportAvailable(): boolean {
  return getDaysUntilActivation() === 0;
}
