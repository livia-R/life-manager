import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GlassCard from '@/components/ui/GlassCard';
import MandalaGrid from '@/components/ui/MandalaGrid';
import { useAppStore } from '@/store/useAppStore';
import { tasksApi } from '@/api/tasks.api';
import { mandalaApi } from '@/api/mandala.api';
import type { Task, MandalaPlan } from '@/types';

export default function Dashboard() {
  const { userStats } = useAppStore();
  const [todayTasks, setTodayTasks] = useState<Task[]>([]);
  const [mandala, setMandala] = useState<MandalaPlan | null>(null);

  useEffect(() => {
    tasksApi.getToday().then(setTodayTasks).catch(console.error);
    mandalaApi.get()
      .then((data) => {
        if (data) {
          setMandala(data);
        }
      })
      .catch(console.error);
  }, []);

  const handleUpdateMandala = async (data: Partial<MandalaPlan>) => {
    try {
      const updated = await mandalaApi.update(data);
      setMandala(updated);
    } catch (error) {
      console.error('更新曼陀罗失败:', error);
    }
  };
  
  const quickLinks = [
    { to: '/wishes', title: '许愿池', desc: '许下你的愿望' },
    { to: '/plans', title: '计划系统', desc: '年度/月度/每日计划' },
    { to: '/diary', title: '日记本', desc: '记录今天的心情' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 欢迎区域 */}
      <div className="glass-card p-8 text-center neon-border-cyan">
        <h1 className="text-3xl font-bold text-glow-cyan mb-2">欢迎来到人生管理器</h1>
        <p className="text-cyber-cyan/80">把人生变成一场升级打怪的游戏</p>
        {userStats && (
          <div className="mt-4 flex justify-center gap-8">
            <div>
              <div className="text-2xl font-bold text-glow-magenta">Lv.{userStats.level}</div>
              <div className="text-xs text-cyber-cyan/70">当前等级</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-cyber-cyan">{userStats.total_xp}</div>
              <div className="text-xs text-cyber-cyan/70">总经验值</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-cyber-cyan">{userStats.tasks_completed}</div>
              <div className="text-xs text-cyber-cyan/70">完成任务</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-cyber-cyan">{userStats.wishes_fulfilled}</div>
              <div className="text-xs text-cyber-cyan/70">实现愿望</div>
            </div>
          </div>
        )}
      </div>

      {/* 曼陀罗计划表 */}
      {mandala && (
        <GlassCard>
          <MandalaGrid mandala={mandala} onUpdate={handleUpdateMandala} />
        </GlassCard>
      )}

      {/* 今日焦点 */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">今日焦点</h2>
        {todayTasks.length > 0 ? (
          <div className="space-y-2">
            {todayTasks.slice(0, 5).map((task) => (
              <GlassCard key={task.id} className="!p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-white font-medium">{task.title}</span>
                    {task.deadline && (
                      <span className="ml-2 text-xs text-primary-400">截止: {task.deadline}</span>
                    )}
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${
                    task.status === 'completed' ? 'bg-green-500/20 text-green-300' :
                    task.status === 'in_progress' ? 'bg-blue-500/20 text-blue-300' :
                    'bg-gray-500/20 text-gray-300'
                  }`}>
                    {task.status === 'completed' ? '已完成' : task.status === 'in_progress' ? '进行中' : '待开始'}
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <GlassCard className="text-center text-primary-400">
            <p>今天没有待办任务，去创建一个吧！</p>
          </GlassCard>
        )}
      </div>

      {/* 快捷入口 */}
      <div>
        <h2 className="text-xl font-bold text-white mb-4">快速入口</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickLinks.map((link) => (
            <Link key={link.to} to={link.to}>
              <GlassCard className="hover:border-accent-gold/30 transition-colors">
                <h3 className="text-lg font-bold text-white">{link.title}</h3>
                <p className="text-sm text-primary-400">{link.desc}</p>
              </GlassCard>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
