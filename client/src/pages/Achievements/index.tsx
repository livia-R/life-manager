import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';
import Modal from '@/components/ui/Modal';
import { plansApi } from '@/api/plans.api';
import { achievementsApi } from '@/api/achievements.api';
import type { Plan, Achievement } from '@/types';

interface GroupedItem<T> {
  month: string;
  items: T[];
}

interface PlanAchievement {
  id: number;
  title: string;
  description: string;
  type: string;
  start_date: string;
  end_date: string;
  completed_at: string;
  source: 'plan';
}

interface ManualAchievement {
  id: number;
  title: string;
  description: string;
  category: string;
  achieved_at: string;
  source: 'manual';
}

type AchievementItem = PlanAchievement | ManualAchievement;

function groupByMonth<T>(items: T[], getDate: (item: T) => string | null): GroupedItem<T>[] {
  const groups: Record<string, T[]> = {};
  items.forEach(item => {
    const date = getDate(item);
    if (!date) return;
    const d = new Date(date);
    const month = `${d.getFullYear()}年${d.getMonth() + 1}月`;
    if (!groups[month]) groups[month] = [];
    groups[month].push(item);
  });
  return Object.entries(groups)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([month, items]) => ({ month, items }));
}

const typeLabels: Record<string, string> = { yearly: '年度', monthly: '月度', daily: '每日' };

export default function Achievements() {
  const [completedPlans, setCompletedPlans] = useState<Plan[]>([]);
  const [manualAchievements, setManualAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedMonths, setExpandedMonths] = useState<Set<string>>(new Set());
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState('personal');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      plansApi.getAllCompleted().catch(() => []),
      achievementsApi.getAll().catch(() => []),
    ]).then(([plans, achievements]) => {
      setCompletedPlans(plans);
      setManualAchievements(achievements);
      // 默认展开所有月份
      const monthKeys = new Set<string>();
      plans.forEach(p => {
        if (p.completed_at) {
          const d = new Date(p.completed_at);
          monthKeys.add(`${d.getFullYear()}年${d.getMonth() + 1}月`);
        }
      });
      achievements.forEach(a => {
        const d = new Date(a.achieved_at);
        monthKeys.add(`${d.getFullYear()}年${d.getMonth() + 1}月`);
      });
      setExpandedMonths(monthKeys);
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const planGroups = groupByMonth(completedPlans, p => p.completed_at);
  const manualGroups = groupByMonth(manualAchievements, a => a.achieved_at);

  // 合并所有月份
  const allMonths = new Set([...planGroups.map(g => g.month), ...manualGroups.map(g => g.month)]);
  const sortedMonths = Array.from(allMonths).sort((a, b) => b.localeCompare(a));

  const toggleMonth = (month: string) => {
    setExpandedMonths(prev => {
      const next = new Set(prev);
      if (next.has(month)) next.delete(month);
      else next.add(month);
      return next;
    });
  };

  const handleDeletePlan = async (id: number, title: string) => {
    if (!confirm(`确定要删除成就「${title}」吗？`)) return;
    try {
      await plansApi.delete(id);
      setCompletedPlans(prev => prev.filter(p => p.id !== id));
    } catch (err: any) {
      alert('删除失败：' + (err.message || '请重试'));
    }
  };

  const handleDeleteManual = async (id: number, title: string) => {
    if (!confirm(`确定要删除成就「${title}」吗？`)) return;
    try {
      await achievementsApi.delete(id);
      setManualAchievements(prev => prev.filter(a => a.id !== id));
    } catch (err: any) {
      alert('删除失败：' + (err.message || '请重试'));
    }
  };

  const handleCreate = async () => {
    if (!newTitle.trim() || !newDate) return;
    try {
      await achievementsApi.create({
        title: newTitle,
        description: newDesc || undefined,
        category: newCategory,
        achieved_at: newDate,
      });
      setNewTitle(''); setNewDesc(''); setNewCategory('personal');
      setNewDate(new Date().toISOString().split('T')[0]);
      setShowForm(false);
      loadData();
    } catch (err: any) {
      alert('创建失败：' + (err.message || '请重试'));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-2 md:gap-4">
        <h1 className="text-xl md:text-2xl font-bold text-white">成就殿堂</h1>
        <div className="flex items-center gap-2 md:gap-4">
          <GlassCard className="text-center">
            <div className="text-accent-gold font-bold text-base md:text-lg">{completedPlans.length + manualAchievements.length}</div>
            <div className="text-primary-400 text-xs">总成就数</div>
          </GlassCard>
          <button
            onClick={() => setShowForm(true)}
            className="px-3 md:px-4 py-1.5 md:py-2 text-sm md:text-base bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce"
          >
            + 添加成就
          </button>
        </div>
      </div>

      {loading ? (
        <GlassCard className="text-center text-primary-400 py-8">
          <p>加载中...</p>
        </GlassCard>
      ) : sortedMonths.length > 0 ? (
        <div className="space-y-6">
          {sortedMonths.map((month) => {
            const isExpanded = expandedMonths.has(month);
            const planItems = completedPlans.filter(p => {
              if (!p.completed_at) return false;
              const d = new Date(p.completed_at);
              return `${d.getFullYear()}年${d.getMonth() + 1}月` === month;
            });
            const manualItems = manualAchievements.filter(a => {
              const d = new Date(a.achieved_at);
              return `${d.getFullYear()}年${d.getMonth() + 1}月` === month;
            });
            const totalItems = planItems.length + manualItems.length;
            return (
            <div key={month}>
              <button
                onClick={() => toggleMonth(month)}
                className="text-sm font-medium text-cyber-cyan mb-3 flex items-center gap-2 hover:text-cyber-cyan/80 transition-colors w-full text-left"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`transition-transform ${isExpanded ? 'rotate-90' : ''}`}>
                  <path d="M9 18l6-6-6-6"/>
                </svg>
                <span className="w-2 h-2 rounded-full bg-cyber-cyan" />
                {month}
                <span className="text-primary-500 font-normal">({totalItems} 项)</span>
              </button>
              {isExpanded && (
              <div className="space-y-2">
                {/* 计划完成的成就 */}
                {planItems.map((plan) => (
                  <motion.div
                    key={`plan-${plan.id}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <GlassCard className="!p-3 !py-2.5 !pr-3 md:!pr-10 group relative">
                      <button
                        onClick={() => handleDeletePlan(plan.id, plan.title)}
                        className="absolute top-2 right-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 text-red-400/60 hover:text-red-400 transition-opacity text-sm"
                        title="删除"
                      >
                        ✕
                      </button>
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-1 md:gap-0">
                        <div className="flex flex-wrap items-center gap-2 md:gap-3">
                          <span className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 text-xs">✓</span>
                          <span className="text-white font-medium text-sm md:text-base line-through decoration-primary-500/50">{plan.title}</span>
                          <span className="px-2 py-0.5 rounded text-xs bg-primary-500/20 text-primary-300">
                            {typeLabels[plan.type] || plan.type}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 md:gap-4">
                          <span className="text-[11px] text-primary-600">
                            {plan.start_date} ~ {plan.end_date}
                          </span>
                          <span className="text-xs text-accent-gold">
                            {plan.completed_at ? new Date(plan.completed_at).toLocaleDateString('zh-CN') : ''}
                          </span>
                        </div>
                      </div>
                      {/* 进度条 */}
                      <div className="mt-2 w-full h-1 bg-dark-800 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-green-500 to-accent-gold rounded-full" style={{ width: '100%' }} />
                      </div>
                    </GlassCard>
                  </motion.div>
                ))}
                {/* 手动添加的成就 */}
                {manualItems.map((achievement) => (
                  <motion.div
                    key={`manual-${achievement.id}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <GlassCard className="!p-3 !py-2.5 !pr-3 md:!pr-10 group relative border-l-accent-gold/60">
                      <button
                        onClick={() => handleDeleteManual(achievement.id, achievement.title)}
                        className="absolute top-2 right-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 text-red-400/60 hover:text-red-400 transition-opacity text-sm"
                        title="删除"
                      >
                        ✕
                      </button>
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-1 md:gap-0">
                        <div className="flex flex-wrap items-center gap-2 md:gap-3">
                          <span className="w-5 h-5 rounded-full bg-accent-gold/20 flex items-center justify-center text-accent-gold text-xs">★</span>
                          <span className="text-white font-medium text-sm md:text-base">{achievement.title}</span>
                          <span className="px-2 py-0.5 rounded text-xs bg-accent-gold/20 text-accent-gold">
                            手动
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 md:gap-4">
                          {achievement.description && (
                            <span className="text-[11px] text-primary-400 truncate max-w-[150px] md:max-w-[200px]">
                              {achievement.description}
                            </span>
                          )}
                          <span className="text-xs text-accent-gold">
                            {new Date(achievement.achieved_at).toLocaleDateString('zh-CN')}
                          </span>
                        </div>
                      </div>
                    </GlassCard>
                  </motion.div>
                ))}
              </div>
              )}
            </div>
            );
          })}
        </div>
      ) : (
        <GlassCard className="text-center text-primary-400 py-12">
          <p className="text-lg mb-2">还没有成就记录</p>
          <p className="text-sm">完成计划或手动添加，记录你的成长轨迹！</p>
        </GlassCard>
      )}

      {/* 添加成就弹窗 */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="添加成就">
        <div className="space-y-3 md:space-y-4">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="成就标题..."
            className="w-full px-3 md:px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white text-sm md:text-base placeholder-primary-500 focus:outline-none focus:border-accent-gold/50"
          />
          <textarea
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="成就描述（可选）"
            rows={3}
            className="w-full px-3 md:px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white text-sm md:text-base placeholder-primary-500 focus:outline-none resize-none"
          />
          <div>
            <label className="block text-sm text-primary-300 mb-2">成就日期</label>
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full px-3 md:px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white text-sm md:text-base focus:outline-none focus:border-accent-gold/50"
            />
          </div>
          <button onClick={handleCreate} className="w-full py-2 text-sm md:text-base bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce">
            添加成就
          </button>
        </div>
      </Modal>
    </div>
  );
}
