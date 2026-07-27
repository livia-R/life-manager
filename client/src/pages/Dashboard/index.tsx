import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';
import MandalaGrid from '@/components/ui/MandalaGrid';
import Modal from '@/components/ui/Modal';
import { useAppStore } from '@/store/useAppStore';
import { plansApi } from '@/api/plans.api';
import { mandalaApi } from '@/api/mandala.api';
import { lifePathsApi } from '@/api/lifePaths.api';
import type { Plan, MandalaPlan, LifePath } from '@/types';

export default function Dashboard() {
  const { userStats } = useAppStore();
  const navigate = useNavigate();
  const [recentPlans, setRecentPlans] = useState<Plan[]>([]);
  const [mandala, setMandala] = useState<MandalaPlan | null>(null);
  const [lifePaths, setLifePaths] = useState<LifePath[]>([]);
  const [showPathForm, setShowPathForm] = useState(false);
  const [editingPath, setEditingPath] = useState<LifePath | null>(null);
  const [pathTitle, setPathTitle] = useState('');
  const [pathDesc, setPathDesc] = useState('');
  const [pathTargetDate, setPathTargetDate] = useState('');
  const [pathMandalaRef, setPathMandalaRef] = useState('');
  const [pathError, setPathError] = useState('');

  useEffect(() => {
    plansApi.getAll(undefined, 'active').then((plans) => setRecentPlans(plans.slice(0, 5))).catch(console.error);
    mandalaApi.get()
      .then((data) => {
        if (data) setMandala(data);
      })
      .catch(console.error);
    loadLifePaths();
  }, []);

  const loadLifePaths = () => {
    lifePathsApi.getAll().then(setLifePaths).catch(console.error);
  };

  // 获取所有可用的曼陀罗格子（有内容的）
  const getMandalaCells = (): { ref: string; content: string }[] => {
    if (!mandala) return [];
    const cells: { ref: string; content: string }[] = [];
    mandala.grids.forEach(grid => {
      grid.cells.forEach(cell => {
        if (cell.content.trim()) {
          cells.push({ ref: `${grid.grid_id}-${cell.cell_id}`, content: cell.content });
        }
      });
    });
    return cells;
  };

  const handleCreatePath = async () => {
    if (!pathTitle.trim()) { setPathError('请填写路径标题'); return; }
    try {
      setPathError('');
      if (editingPath) {
        await lifePathsApi.update(editingPath.id, {
          title: pathTitle,
          description: pathDesc,
          target_date: pathTargetDate || null,
          mandala_cell_ref: pathMandalaRef || null,
        });
      } else {
        await lifePathsApi.create({
          title: pathTitle,
          description: pathDesc,
          target_date: pathTargetDate || undefined,
          mandala_cell_ref: pathMandalaRef || undefined,
        });
      }
      closePathForm();
      loadLifePaths();
    } catch (err: any) {
      setPathError(err.message || '操作失败');
    }
  };

  const handleEditPath = (path: LifePath) => {
    setEditingPath(path);
    setPathTitle(path.title);
    setPathDesc(path.description || '');
    setPathTargetDate(path.target_date || '');
    setPathMandalaRef(path.mandala_cell_ref || '');
    setShowPathForm(true);
  };

  const handleDeletePath = async (id: number, title: string) => {
    if (!confirm(`确定删除路径「${title}」吗？`)) return;
    try {
      await lifePathsApi.delete(id);
      loadLifePaths();
    } catch (err: any) {
      alert('删除失败：' + (err.message || '请重试'));
    }
  };

  const handleTogglePathComplete = async (path: LifePath) => {
    try {
      const newStatus = path.status === 'completed' ? 'active' : 'completed';
      await lifePathsApi.update(path.id, { status: newStatus });
      loadLifePaths();
    } catch (err: any) {
      alert('操作失败：' + (err.message || '请重试'));
    }
  };

  const closePathForm = () => {
    setShowPathForm(false);
    setEditingPath(null);
    setPathTitle('');
    setPathDesc('');
    setPathTargetDate('');
    setPathMandalaRef('');
    setPathError('');
  };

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
      <div className="glass-card p-4 md:p-8 text-center neon-border-cyan">
        <h1 className="text-xl md:text-3xl font-bold text-glow-cyan mb-2">欢迎来到人生管理器</h1>
        <p className="text-cyber-cyan/80">把人生变成一场升级打怪的游戏</p>
        {userStats && (
          <div className="mt-4 flex flex-wrap justify-center gap-4 md:gap-8">
            <div>
              <div className="text-xl md:text-2xl font-bold text-glow-magenta">Lv.{userStats.level}</div>
              <div className="text-xs text-cyber-cyan/70">当前等级</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-cyber-cyan">{userStats.total_xp}</div>
              <div className="text-xs text-cyber-cyan/70">总经验值</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-cyber-cyan">{userStats.plans_completed}</div>
              <div className="text-xs text-cyber-cyan/70">完成计划</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-cyber-cyan">{userStats.wishes_fulfilled}</div>
              <div className="text-xs text-cyber-cyan/70">实现愿望</div>
            </div>
          </div>
        )}
      </div>

      {/* 关键路径 */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
            <span className="text-cyber-cyan">&#9670;</span> 关键路径
          </h2>
          <button
            onClick={() => setShowPathForm(true)}
            className="px-3 py-1.5 bg-cyber-cyan/10 border border-dashed border-cyber-cyan/40 rounded-lg text-cyber-cyan hover:bg-cyber-cyan/20 text-sm btn-bounce flex items-center gap-1"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
            添加路径
          </button>
        </div>

        {lifePaths.length > 0 ? (
          <div className="relative">
            {/* 路径连接线 */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-cyber-cyan/50 via-accent-gold/30 to-transparent" />
            
            <div className="space-y-4">
              {lifePaths.map((path, idx) => {
                const isCompleted = path.status === 'completed';
                const progress = path.plan_stats && path.plan_stats.total > 0
                  ? Math.round((path.plan_stats.completed / path.plan_stats.total) * 100)
                  : 0;
                const hasLink = !!path.mandala_cell_ref;
                
                return (
                  <motion.div
                    key={path.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="relative pl-14"
                  >
                    {/* 路径节点 */}
                    <div className={`absolute left-4 top-4 w-5 h-5 rounded-full border-2 flex items-center justify-center z-10 transition-all ${
                      isCompleted
                        ? 'bg-cyber-cyan border-cyber-cyan shadow-[0_0_12px_rgba(0,243,255,0.6)]'
                        : 'bg-dark-800 border-cyber-cyan/60'
                    }`}>
                      {isCompleted && (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>
                      )}
                    </div>

                    <GlassCard className={`${isCompleted ? 'opacity-80' : ''} hover:border-cyber-cyan/40 transition-all group`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className={`font-bold text-lg ${isCompleted ? 'line-through text-primary-500' : 'text-white'}`}>
                              {path.title}
                            </h3>
                            {hasLink && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] bg-accent-gold/20 text-accent-gold flex items-center gap-0.5" title={`关联曼陀罗: ${path.mandala_content}`}>
                                &#127919; {path.mandala_content || path.mandala_cell_ref}
                              </span>
                            )}
                          </div>
                          {path.description && (
                            <p className="text-sm text-primary-400 mt-1">{path.description}</p>
                          )}
                          <div className="flex items-center gap-3 mt-2 text-xs text-primary-500">
                            {path.target_date && (
                              <span>目标: {path.target_date}</span>
                            )}
                            {path.plan_stats && path.plan_stats.total > 0 && (
                              <span className="text-cyber-cyan">
                                计划进度: {path.plan_stats.completed}/{path.plan_stats.total}
                              </span>
                            )}
                          </div>
                          {/* 进度条 */}
                          {path.plan_stats && path.plan_stats.total > 0 && (
                            <div className="mt-2 w-full h-1 bg-dark-800 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-cyber-cyan to-accent-gold transition-all"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          )}
                        </div>
                        {/* 操作按钮 */}
                        <div className="flex flex-col md:flex-row items-center gap-1.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity flex-shrink-0">
                          {hasLink && (
                            <button
                              onClick={() => navigate(`/plans?mandala_ref=${path.mandala_cell_ref}&title=${encodeURIComponent(path.mandala_content || '')}`)}
                              className="px-2 py-1 text-[11px] bg-accent-gold/10 border border-accent-gold/30 text-accent-gold hover:bg-accent-gold/20 rounded transition-colors"
                              title="查看关联计划"
                            >
                              查看计划
                            </button>
                          )}
                          <button
                            onClick={() => handleTogglePathComplete(path)}
                            className={`px-2 py-1 text-[11px] rounded transition-colors ${
                              isCompleted
                                ? 'bg-primary-500/10 border border-primary-500/30 text-primary-400 hover:bg-primary-500/20'
                                : 'bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20'
                            }`}
                          >
                            {isCompleted ? '取消完成' : '标记完成'}
                          </button>
                          <button
                            onClick={() => handleEditPath(path)}
                            className="p-1 text-cyber-cyan/60 hover:text-cyber-cyan rounded transition-colors"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDeletePath(path.id, path.title)}
                            className="p-1 text-red-400/50 hover:text-red-400 rounded transition-colors"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z"/>
                            </svg>
                          </button>
                        </div>
                      </div>
                    </GlassCard>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ) : (
          <GlassCard className="text-center text-primary-400">
            <p>还没有定义关键路径，点击「添加路径」规划你的人生路线吧！</p>
            <p className="text-xs text-primary-500 mt-1">每个路径可以关联到曼陀罗计划表中的一个目标</p>
          </GlassCard>
        )}
      </div>

      {/* 曼陀罗计划表 */}
      {mandala && (
        <GlassCard>
          <MandalaGrid mandala={mandala} onUpdate={handleUpdateMandala} />
        </GlassCard>
      )}

      {/* 近期计划 */}
      <div>
        <h2 className="text-lg md:text-xl font-bold text-white mb-4">近期计划</h2>
        {recentPlans.length > 0 ? (
          <div className="space-y-2">
            {recentPlans.map((plan) => (
              <GlassCard key={plan.id}>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-white font-medium">{plan.title}</span>
                    <span className="ml-2 text-xs text-primary-400">{plan.start_date} ~ {plan.end_date}</span>
                  </div>
                  <span className={`px-2 py-1 rounded text-xs ${
                    plan.type === 'yearly' ? 'bg-accent-gold/20 text-accent-gold' :
                    plan.type === 'monthly' ? 'bg-cyber-cyan/20 text-cyber-cyan' :
                    'bg-primary-500/20 text-primary-300'
                  }`}>
                    {plan.type === 'yearly' ? '年度' : plan.type === 'monthly' ? '月度' : '每日'}
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <GlassCard className="text-center text-primary-400">
            <p>还没有进行中的计划，去创建一个吧！</p>
          </GlassCard>
        )}
      </div>

      {/* 快捷入口 */}
      <div>
        <h2 className="text-lg md:text-xl font-bold text-white mb-4">快速入口</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickLinks.map((link) => (
            <Link key={link.to} to={link.to}>
              <GlassCard className="hover:border-l-accent-gold/60 transition-colors">
                <h3 className="text-lg font-bold text-white">{link.title}</h3>
                <p className="text-sm text-primary-400">{link.desc}</p>
              </GlassCard>
            </Link>
          ))}
        </div>
      </div>

      {/* 关键路径编辑弹窗 */}
      <Modal isOpen={showPathForm} onClose={closePathForm} title={editingPath ? '编辑路径' : '添加关键路径'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-primary-400 mb-1">路径标题 *</label>
            <input
              value={pathTitle}
              onChange={(e) => setPathTitle(e.target.value)}
              placeholder="例如：找到理想工作、学会一门新技能..."
              className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-cyber-cyan/50"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm text-primary-400 mb-1">描述</label>
            <textarea
              value={pathDesc}
              onChange={(e) => setPathDesc(e.target.value)}
              placeholder="详细描述这个路径的目标和意义..."
              rows={2}
              className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-cyber-cyan/50 resize-none"
            />
          </div>
          <div>
            <label className="block text-sm text-primary-400 mb-1">目标日期</label>
            <input
              type="date"
              value={pathTargetDate}
              onChange={(e) => setPathTargetDate(e.target.value)}
              className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm text-primary-400 mb-1">关联曼陀罗计划</label>
            {getMandalaCells().length > 0 ? (
              <select
                value={pathMandalaRef}
                onChange={(e) => setPathMandalaRef(e.target.value)}
                className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none"
              >
                <option value="">不关联</option>
                {getMandalaCells().map(cell => (
                  <option key={cell.ref} value={cell.ref}>{cell.content}</option>
                ))}
              </select>
            ) : (
              <p className="text-xs text-primary-500 py-2">还没有曼陀罗计划，请先在曼陀罗计划表中添加目标</p>
            )}
          </div>
          {pathError && (
            <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
              ⚠️ {pathError}
            </div>
          )}
          <button onClick={handleCreatePath} className="w-full py-2 bg-cyber-cyan/20 border border-cyber-cyan/40 rounded-lg text-cyber-cyan hover:bg-cyber-cyan/30 btn-bounce">
            {editingPath ? '保存修改' : '添加路径'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
