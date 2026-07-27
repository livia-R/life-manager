import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';
import XPBar from '@/components/ui/XPBar';
import LevelBadge from '@/components/ui/LevelBadge';

export default function Header() {
  const { userStats, fetchStats } = useAppStore();

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const today = new Date().toLocaleDateString('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });

  const todayFull = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  return (
    <header className="h-12 md:h-14 glass border-b border-cyber-cyan/20 flex items-center justify-between px-3 md:px-6">
      {/* 手机端简化日期，桌面端完整日期 */}
      <div className="text-xs md:text-sm text-cyber-cyan/60">
        <span className="md:hidden">{today}</span>
        <span className="hidden md:inline">{todayFull}</span>
      </div>
      <div className="flex items-center gap-2 md:gap-4">
        {userStats && (
          <>
            <LevelBadge level={userStats.level} />
            <XPBar xp={userStats.xp} xpToNext={userStats.xp_to_next} />
            <div className="text-xs md:text-sm text-cyber-cyan/60">
              <span className="text-cyber-magenta font-semibold">{userStats.plans_completed}</span>
              <span className="hidden md:inline"> 计划完成</span>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
