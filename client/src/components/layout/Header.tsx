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
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  return (
    <header className="h-14 glass border-b border-cyber-cyan/20 flex items-center justify-between px-6">
      <div className="text-sm text-cyber-cyan/60">{today}</div>
      <div className="flex items-center gap-4">
        {userStats && (
          <>
            <LevelBadge level={userStats.level} />
            <XPBar xp={userStats.xp} xpToNext={userStats.xp_to_next} />
            <div className="text-sm text-cyber-cyan/60">
              <span className="text-cyber-magenta font-semibold">{userStats.tasks_completed}</span> 任务完成
            </div>
          </>
        )}
      </div>
    </header>
  );
}
