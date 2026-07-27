import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';
import Modal from '@/components/ui/Modal';
import { plansApi } from '@/api/plans.api';
import { useAppStore } from '@/store/useAppStore';
import type { Plan } from '@/types';

export default function Plans() {
  const { fetchStats } = useAppStore();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const mandalaRef = searchParams.get('mandala_ref');
  const mandalaTitle = searchParams.get('title');

  const [plans, setPlans] = useState<Plan[]>([]);
  const [activeTab, setActiveTab] = useState<'yearly' | 'monthly' | 'daily'>('daily');
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newStartDate, setNewStartDate] = useState('');
  const [newEndDate, setNewEndDate] = useState('');
  const [createError, setCreateError] = useState('');
  // 编辑状态
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editError, setEditError] = useState('');
  // 曼陀罗关联计划
  const [mandalaPlan, setMandalaPlan] = useState<Plan | null>(null);
  const [mandalaLoading, setMandalaLoading] = useState(false);
  // 子计划创建
  const [showChildForm, setShowChildForm] = useState(false);
  const [newChildTitle, setNewChildTitle] = useState('');
  const [newChildStartDate, setNewChildStartDate] = useState('');
  const [newChildEndDate, setNewChildEndDate] = useState('');
  const [childError, setChildError] = useState('');
  // 孙计划（二级子计划）创建
  const [showGrandchildForm, setShowGrandchildForm] = useState(false);
  const [grandchildParentId, setGrandchildParentId] = useState<number | null>(null);
  const [newGrandchildTitle, setNewGrandchildTitle] = useState('');
  const [newGrandchildStartDate, setNewGrandchildStartDate] = useState('');
  const [newGrandchildEndDate, setNewGrandchildEndDate] = useState('');
  const [grandchildError, setGrandchildError] = useState('');
  // 展开的子计划ID（曼陀罗模式）
  const [expandedChildIds, setExpandedChildIds] = useState<Set<number>>(new Set());
  const toggleExpandChild = (id: number) => {
    setExpandedChildIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };
  // 展开的计划ID（普通列表）
  const [expandedPlanIds, setExpandedPlanIds] = useState<Set<number>>(new Set());

  // 加载曼陀罗关联计划
  useEffect(() => {
    if (!mandalaRef) return;
    let cancelled = false;
    setMandalaLoading(true);
    plansApi.getByMandalaCellRef(mandalaRef)
      .then((plans) => {
        if (cancelled) return;
        if (plans.length > 0) {
          setMandalaPlan(plans[0]);
        } else if (mandalaTitle) {
          // 自动创建关联计划（仅当不存在时）
          const today = new Date().toISOString().split('T')[0];
          const endOfYear = `${new Date().getFullYear()}-12-31`;
          return plansApi.create({
            title: mandalaTitle,
            type: 'yearly',
            start_date: today,
            end_date: endOfYear,
            mandala_cell_ref: mandalaRef,
          }).then((plan) => {
            if (!cancelled) setMandalaPlan(plan);
          });
        }
      })
      .catch(console.error)
      .finally(() => { if (!cancelled) setMandalaLoading(false); });
    return () => { cancelled = true; };
  }, [mandalaRef, mandalaTitle]);

  const loadPlans = () => {
    plansApi.getAll(activeTab)
      .then((data) => {
        // 去重：按 id 去重
        const seen = new Set<number>();
        const unique = data.filter(p => {
          if (seen.has(p.id)) return false;
          seen.add(p.id);
          return true;
        });
        setPlans(unique);
      })
      .catch(console.error);
  };

  useEffect(() => { loadPlans(); }, [activeTab]);

  // 清除曼陀罗参数
  const clearMandalaParams = () => {
    navigate('/plans');
  };

  const handleCreate = async () => {
    if (!newTitle.trim() || !newStartDate || !newEndDate) {
      setCreateError('请填写完整的计划标题和日期范围');
      return;
    }
    try {
      setCreateError('');
      await plansApi.create({ title: newTitle, description: newDescription, type: activeTab, start_date: newStartDate, end_date: newEndDate });
      setNewTitle(''); setNewDescription(''); setNewStartDate(''); setNewEndDate(''); setShowForm(false);
      loadPlans();
    } catch (err: any) {
      setCreateError(err.message || '创建失败，请重试');
    }
  };

  const handleComplete = async (id: number) => {
    try {
      await plansApi.complete(id);
      loadPlans();
      fetchStats();
      if (mandalaPlan && mandalaPlan.id === id) {
        setMandalaPlan({ ...mandalaPlan, status: 'completed', progress: 100 });
      }
    } catch (err: any) {
      alert('操作失败：' + (err.message || '请重试'));
    }
  };

  const handleEdit = (plan: Plan) => {
    setEditingPlan(plan);
    setEditTitle(plan.title);
    setEditDescription(plan.description || '');
    setEditStartDate(plan.start_date || '');
    setEditEndDate(plan.end_date || '');
    setEditError('');
  };

  const handleUpdate = async () => {
    if (!editingPlan || !editTitle.trim()) {
      setEditError('请填写计划标题');
      return;
    }
    if (!editStartDate || !editEndDate) {
      setEditError('请选择日期范围');
      return;
    }
    try {
      setEditError('');
      await plansApi.update(editingPlan.id, {
        title: editTitle,
        description: editDescription,
        start_date: editStartDate,
        end_date: editEndDate,
      });
      setEditingPlan(null);
      loadPlans();
      if (mandalaPlan && mandalaPlan.id === editingPlan.id) {
        setMandalaPlan({ ...mandalaPlan, title: editTitle, description: editDescription, start_date: editStartDate, end_date: editEndDate });
      }
    } catch (err: any) {
      setEditError(err.message || '保存失败，请重试');
    }
  };

  // 创建子计划
  const handleCreateChild = async () => {
    if (!mandalaPlan || !newChildTitle.trim()) {
      setChildError('请填写子计划标题');
      return;
    }
    try {
      setChildError('');
      await plansApi.create({
        title: newChildTitle,
        type: activeTab,
        start_date: newChildStartDate || mandalaPlan.start_date,
        end_date: newChildEndDate || mandalaPlan.end_date,
        parent_id: mandalaPlan.id,
      });
      setNewChildTitle(''); setNewChildStartDate(''); setNewChildEndDate(''); setShowChildForm(false);
      // 重新加载曼陀罗计划以获取更新的子计划
      if (mandalaRef) {
        const plans = await plansApi.getByMandalaCellRef(mandalaRef);
        if (plans.length > 0) setMandalaPlan(plans[0]);
      }
      loadPlans();
    } catch (err: any) {
      setChildError(err.message || '创建失败，请重试');
    }
  };

  // 完成子计划
  const handleCompleteChild = async (id: number) => {
    try {
      await plansApi.complete(id);
      fetchStats();
      if (mandalaRef) {
        const plans = await plansApi.getByMandalaCellRef(mandalaRef);
        if (plans.length > 0) setMandalaPlan(plans[0]);
      }
      loadPlans();
    } catch (err: any) {
      alert('操作失败：' + (err.message || '请重试'));
    }
  };

  // 创建孙计划（二级子计划）
  const handleCreateGrandchild = async () => {
    if (!grandchildParentId || !newGrandchildTitle.trim()) {
      setGrandchildError('请填写孙计划标题');
      return;
    }
    try {
      setGrandchildError('');
      const parentPlan = mandalaPlan?.children?.find(c => c.id === grandchildParentId);
      await plansApi.create({
        title: newGrandchildTitle,
        type: activeTab,
        start_date: newGrandchildStartDate || parentPlan?.start_date || mandalaPlan?.start_date,
        end_date: newGrandchildEndDate || parentPlan?.end_date || mandalaPlan?.end_date,
        parent_id: grandchildParentId,
      });
      setNewGrandchildTitle(''); setNewGrandchildStartDate(''); setNewGrandchildEndDate('');
      setShowGrandchildForm(false); setGrandchildParentId(null);
      // 重新加载曼陀罗计划
      if (mandalaRef) {
        const plans = await plansApi.getByMandalaCellRef(mandalaRef);
        if (plans.length > 0) setMandalaPlan(plans[0]);
      }
      loadPlans();
    } catch (err: any) {
      setGrandchildError(err.message || '创建失败，请重试');
    }
  };

  // 完成孙计划
  const handleCompleteGrandchild = async (id: number) => {
    try {
      await plansApi.complete(id);
      fetchStats();
      if (mandalaRef) {
        const plans = await plansApi.getByMandalaCellRef(mandalaRef);
        if (plans.length > 0) setMandalaPlan(plans[0]);
      }
      loadPlans();
    } catch (err: any) {
      alert('操作失败：' + (err.message || '请重试'));
    }
  };

  // 删除孙计划
  const handleDeleteGrandchild = async (id: number, title: string) => {
    if (!confirm(`确定要删除孙计划「${title}」吗？`)) return;
    try {
      await plansApi.delete(id);
      if (mandalaRef) {
        const plans = await plansApi.getByMandalaCellRef(mandalaRef);
        if (plans.length > 0) setMandalaPlan(plans[0]);
      }
      loadPlans();
    } catch (err: any) {
      alert('删除失败：' + (err.message || '请重试'));
    }
  };

  // 切换子计划展开/折叠
  const toggleChildExpand = (childId: number) => {
    setExpandedChildIds(prev => {
      const next = new Set(prev);
      if (next.has(childId)) next.delete(childId);
      else next.add(childId);
      return next;
    });
  };

  // 删除计划
  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`确定要删除计划「${title}」吗？\n删除后不可恢复。`)) return;
    try {
      await plansApi.delete(id);
      loadPlans();
      if (mandalaPlan && mandalaPlan.id === id) {
        setMandalaPlan(null);
        clearMandalaParams();
      }
    } catch (err: any) {
      alert('删除失败：' + (err.message || '请重试'));
    }
  };

  // 删除子计划
  const handleDeleteChild = async (id: number, title: string) => {
    if (!confirm(`确定要删除子计划「${title}」吗？`)) return;
    try {
      await plansApi.delete(id);
      if (mandalaRef) {
        const plans = await plansApi.getByMandalaCellRef(mandalaRef);
        if (plans.length > 0) setMandalaPlan(plans[0]);
      }
      loadPlans();
    } catch (err: any) {
      alert('删除失败：' + (err.message || '请重试'));
    }
  };

  const tabs = [
    { key: 'yearly' as const, label: '年度' },
    { key: 'monthly' as const, label: '月度' },
    { key: 'daily' as const, label: '每日' },
  ];

  // 计算子计划进度
  const getChildProgress = (plan: Plan): number => {
    if (!plan.children || plan.children.length === 0) return 0;
    const completed = plan.children.filter(c => c.status === 'completed').length;
    return Math.round((completed / plan.children.length) * 100);
  };

  // 切换展开/折叠
  const toggleExpand = (planId: number) => {
    setExpandedPlanIds(prev => {
      const next = new Set(prev);
      if (next.has(planId)) next.delete(planId);
      else next.add(planId);
      return next;
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl font-bold text-white">计划系统</h1>
        <button onClick={() => setShowForm(true)} className="px-3 md:px-4 py-1.5 md:py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce text-sm md:text-base">
          + 新建计划
        </button>
      </div>

      {/* 曼陀罗关联计划 */}
      {mandalaRef && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <button onClick={clearMandalaParams} className="text-cyber-cyan hover:text-cyber-cyan/80 text-sm flex items-center gap-1">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              返回全部计划
            </button>
            <span className="text-primary-400 text-sm">|</span>
            <span className="text-cyber-cyan text-sm">🎯 曼陀罗计划拆解</span>
          </div>

          {mandalaLoading ? (
            <GlassCard className="text-center text-primary-400 py-8">
              <div className="animate-pulse">加载中...</div>
            </GlassCard>
          ) : mandalaPlan ? (
            <>
              {/* 树形分支可视化 */}
              <div className="relative py-4">
                {/* 父计划节点 */}
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center">
                  <GlassCard className="min-w-full md:min-w-[320px] relative">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 md:gap-3">
                        <span className="text-xl md:text-2xl">🎯</span>
                        <div>
                          <h2 className={`text-lg md:text-xl font-bold ${mandalaPlan.status === 'completed' ? 'line-through text-primary-500' : 'text-white'}`}>
                            {mandalaPlan.title}
                          </h2>
                          <p className="text-xs text-primary-400 mt-1">
                            {mandalaPlan.start_date} ~ {mandalaPlan.end_date}
                            <span className="ml-2 px-2 py-0.5 rounded bg-cyber-cyan/20 text-cyber-cyan">来自曼陀罗</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleEdit(mandalaPlan)} className="p-1.5 text-cyber-cyan hover:text-cyber-cyan/80 hover:bg-cyber-cyan/10 rounded transition-colors">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>
                          </svg>
                        </button>
                        {mandalaPlan.status !== 'completed' && (
                          <button onClick={() => handleComplete(mandalaPlan.id)} className="px-3 py-1 text-green-400 hover:text-green-300 text-sm border border-green-400/30 rounded hover:bg-green-400/10">
                            完成
                          </button>
                        )}
                        <button onClick={() => handleDelete(mandalaPlan.id, mandalaPlan.title)} className="p-1.5 text-red-400/60 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors" title="删除">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 w-full h-2 bg-dark-800 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-cyber-cyan to-accent-gold transition-all" style={{ width: `${getChildProgress(mandalaPlan)}%` }} />
                    </div>
                    <div className="text-xs text-primary-400 mt-1 text-right">
                      子计划完成度: {getChildProgress(mandalaPlan)}%
                    </div>
                    {/* 父节点底部连接点 */}
                    <div className="absolute left-1/2 -translate-x-1/2 -bottom-2 w-3 h-3 rounded-full bg-cyber-cyan border-2 border-cyber-cyan/50 shadow-[0_0_8px_rgba(0,243,255,0.5)] z-10" />
                  </GlassCard>
                </motion.div>

                {/* 子计划区域 */}
                {mandalaPlan.children && mandalaPlan.children.length > 0 ? (
                  <div className="mt-6">
                    {/* 树干 + 分支 SVG */}
                    <div className="flex justify-center">
                      <div className="relative w-full md:w-auto" style={{ minWidth: '100%' }}>
                        <div className="overflow-x-auto md:overflow-x-visible">
                          <div style={{ width: `${Math.max(300, mandalaPlan.children.length * 220)}px`, margin: '0 auto' }}>
                            <svg width="100%" height="50" className="overflow-visible">
                              {/* 垂直主干 - 从父节点下来 */}
                              <line x1="50%" y1="0" x2="50%" y2="20" stroke="#00f3ff" strokeWidth="2" opacity="0.6" />
                              {/* 水平横干 */}
                              <line x1="10%" y1="20" x2="90%" y2="20" stroke="#00f3ff" strokeWidth="2" opacity="0.4" />
                              {/* 到每个子节点的分支 */}
                              {mandalaPlan.children.map((child, idx) => {
                                const total = mandalaPlan.children!.length;
                                const xPos = total === 1 ? 50 : 10 + (idx / (total - 1)) * 80;
                                return (
                                  <line key={child.id} x1={`${xPos}%`} y1="20" x2={`${xPos}%`} y2="45" stroke="#00f3ff" strokeWidth="1.5" opacity="0.3" strokeDasharray="4 3" />
                                );
                              })}
                              {/* 主干底部圆点 */}
                              <circle cx="50%" cy="20" r="3" fill="#00f3ff" opacity="0.5" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 子计划卡片行 - 手机端垂直堆叠，桌面端水平并排 */}
                    <div className="flex flex-col md:flex-row flex-wrap justify-center gap-3 mt-1">
                      {mandalaPlan.children.map((child, index) => (
                        <motion.div
                          key={child.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="relative w-full md:w-auto md:min-w-[180px] md:max-w-[240px]"
                        >
                          {/* 子节点顶部连接点 */}
                          <div className="flex justify-center -mt-1 mb-1">
                            <div className="w-2 h-2 rounded-full bg-cyber-cyan/70 border border-cyber-cyan/40 shadow-[0_0_6px_rgba(0,243,255,0.3)]" />
                          </div>
                          
                          {/* 子计划卡片 */}
                          <GlassCard className="">
                            <div className="flex items-start gap-2">
                              <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${child.status === 'completed' ? 'bg-green-400' : 'bg-primary-400'}`} />
                              <div className="flex-1 min-w-0">
                                <span className={`text-sm font-medium block truncate ${child.status === 'completed' ? 'line-through text-primary-500' : 'text-white'}`}>
                                  {child.title}
                                </span>
                                <span className="text-[11px] text-primary-400">{child.start_date} ~ {child.end_date}</span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                              <div className="flex items-center gap-1">
                                <button onClick={() => handleEdit(child)} className="p-1 text-cyber-cyan/60 hover:text-cyber-cyan rounded transition-colors">
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>
                                  </svg>
                                </button>
                                {child.status !== 'completed' && (
                                  <button onClick={() => handleCompleteChild(child.id)} className="text-green-400 hover:text-green-300 text-[11px] btn-bounce">
                                    完成
                                  </button>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button onClick={() => handleDeleteChild(child.id, child.title)} className="text-red-400/50 hover:text-red-400 text-[11px] transition-colors" title="删除">
                                  ✕
                                </button>
                                <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                                  child.status === 'completed' ? 'bg-green-500/20 text-green-300' : 'bg-blue-500/20 text-blue-300'
                                }`}>
                                  {child.status === 'completed' ? '已完成' : '进行中'}
                                </span>
                              </div>
                            </div>
                          </GlassCard>

                          {/* 孙计划区域 */}
                          {child.children && child.children.length > 0 && (
                            <div className="mt-2 ml-3 space-y-1.5 relative">
                              <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-accent-gold/40 to-accent-gold/10" />
                              {child.children.map((gc, gcIdx) => (
                                <motion.div
                                  key={gc.id}
                                  initial={{ opacity: 0, x: -5 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: gcIdx * 0.05 }}
                                  className="relative pl-4"
                                >
                                  <div className="absolute left-0 top-1/2 w-3 h-0.5 bg-accent-gold/30" />
                                  <GlassCard className="py-1.5 px-2">
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-1.5">
                                        <div className={`w-1.5 h-1.5 rounded-full ${gc.status === 'completed' ? 'bg-green-400' : 'bg-accent-gold/60'}`} />
                                        <span className={`text-xs ${gc.status === 'completed' ? 'line-through text-primary-500' : 'text-white'}`}>
                                          {gc.title}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-1">
                                        {gc.status !== 'completed' && (
                                          <button onClick={() => handleCompleteChild(gc.id)} className="text-green-400 hover:text-green-300 text-[10px] btn-bounce">完成</button>
                                        )}
                                        <button onClick={() => handleDeleteChild(gc.id, gc.title)} className="text-red-400/50 hover:text-red-400 text-[10px]">✕</button>
                                      </div>
                                    </div>
                                  </GlassCard>
                                </motion.div>
                              ))}
                            </div>
                          )}
                          {/* 添加孙计划按钮 */}
                          <button
                            onClick={() => { setGrandchildParentId(child.id); setShowGrandchildForm(true); }}
                            className="mt-1.5 ml-3 text-[11px] text-accent-gold/60 hover:text-accent-gold transition-colors flex items-center gap-0.5"
                          >
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
                            添加子计划
                          </button>
                        </motion.div>
                      ))}
                    </div>

                    {/* 添加子计划按钮 */}
                    <div className="flex justify-center mt-4">
                      <button onClick={() => setShowChildForm(true)} className="px-4 py-2 bg-cyber-cyan/10 border border-dashed border-cyber-cyan/40 rounded-lg text-cyber-cyan hover:bg-cyber-cyan/20 text-sm btn-bounce flex items-center gap-1">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 5v14M5 12h14"/>
                        </svg>
                        添加子计划
                      </button>
                    </div>
                  </div>
                ) : (
                  /* 空状态 */
                  <div className="flex flex-col items-center mt-6">
                    <div className="w-0.5 h-8 bg-gradient-to-b from-cyber-cyan/40 to-transparent" />
                    <div className="w-2 h-2 rounded-full bg-cyber-cyan/30 border border-cyber-cyan/20" />
                    <GlassCard className="text-center text-primary-400 mt-3">
                      <p className="text-sm">还没有子计划，点击下方按钮开始拆解目标吧！</p>
                    </GlassCard>
                    <div className="mt-4">
                      <button onClick={() => setShowChildForm(true)} className="px-4 py-2 bg-cyber-cyan/10 border border-dashed border-cyber-cyan/40 rounded-lg text-cyber-cyan hover:bg-cyber-cyan/20 text-sm btn-bounce flex items-center gap-1">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M12 5v14M5 12h14"/>
                        </svg>
                        添加子计划
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <GlassCard className="text-center text-primary-400 py-8">
              <p>未找到关联的曼陀罗计划</p>
              <button onClick={clearMandalaParams} className="mt-4 px-4 py-2 bg-cyber-cyan/20 border border-cyber-cyan/40 rounded-lg text-cyber-cyan hover:bg-cyber-cyan/30">
                返回全部计划
              </button>
            </GlassCard>
          )}
        </div>
      )}

      {/* 普通计划列表（非曼陀罗模式时显示） */}
      {!mandalaRef && (
        <>
          {/* Tab 切换 */}
          <div className="flex gap-1.5 md:gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg btn-bounce transition-colors text-sm md:text-base ${
                  activeTab === tab.key
                    ? 'bg-primary-600/30 text-accent-gold border border-accent-gold/30'
                    : 'text-primary-300 hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* 计划列表 */}
          {plans.length > 0 ? (
            <div className="space-y-3">
              {plans.map((plan) => {
                const hasChildren = plan.children && plan.children.length > 0;
                const isExpanded = expandedPlanIds.has(plan.id);
                return (
                  <div key={plan.id}>
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                      <GlassCard className={`${hasChildren ? 'cursor-pointer' : ''}`} onClick={hasChildren ? () => toggleExpand(plan.id) : undefined}>
                        <div className="flex items-center justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 md:gap-3 flex-wrap">
                              {/* 展开箭头 */}
                              {hasChildren && (
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`text-cyber-cyan/60 transition-transform ${isExpanded ? 'rotate-90' : ''}`}>
                                  <path d="M9 18l6-6-6-6"/>
                                </svg>
                              )}
                              <div className={`w-2.5 h-2.5 md:w-3 md:h-3 rounded-full ${plan.status === 'completed' ? 'bg-green-400' : 'bg-primary-400'}`} />
                              <span className={`font-medium text-sm md:text-base ${plan.status === 'completed' ? 'line-through text-primary-500' : 'text-white'}`}>
                                {plan.title}
                              </span>
                              <span className="text-xs text-primary-400">{plan.start_date} ~ {plan.end_date}</span>
                              {plan.mandala_cell_ref && (
                                <span className="text-xs px-1.5 py-0.5 rounded bg-cyber-cyan/20 text-cyber-cyan">🎯</span>
                              )}
                              {hasChildren && (
                                <span className="text-xs px-1.5 py-0.5 rounded bg-accent-gold/20 text-accent-gold">
                                  {plan.children!.length} 个子计划
                                </span>
                              )}
                            </div>
                            <textarea
                              value={plan.description || ''}
                              onChange={(e) => {
                                const val = e.target.value;
                                setPlans(prev => prev.map(p => p.id === plan.id ? { ...p, description: val } : p));
                              }}
                              onBlur={() => {
                                const current = plans.find(p => p.id === plan.id);
                                if (current) plansApi.update(plan.id, { description: current.description || '' });
                              }}
                              placeholder="记录执行计划的重要事项..."
                              rows={2}
                              className="w-full text-xs text-primary-300 mt-1 ml-6 bg-dark-800/50 border border-white/5 rounded px-2 py-1 focus:outline-none focus:border-cyber-cyan/30 resize-none placeholder-primary-600"
                            />
                          </div>
                          <div className="flex items-center gap-1 md:gap-2 flex-shrink-0 ml-2">
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleEdit(plan); }} 
                              className="p-1 md:p-1.5 text-cyber-cyan hover:text-cyber-cyan/80 hover:bg-cyber-cyan/10 rounded transition-colors btn-bounce"
                              title="编辑"
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                              </svg>
                            </button>
                            {plan.status !== 'completed' && (
                              <button onClick={(e) => { e.stopPropagation(); handleComplete(plan.id); }} className="text-green-400 hover:text-green-300 text-xs md:text-sm btn-bounce">完成</button>
                            )}
                            <button onClick={(e) => { e.stopPropagation(); handleDelete(plan.id, plan.title); }} className="p-1 md:p-1.5 text-red-400/60 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors" title="删除">
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z"/>
                              </svg>
                            </button>
                            <span className={`px-1.5 md:px-2 py-0.5 rounded text-[10px] md:text-xs ${
                              plan.status === 'completed' ? 'bg-green-500/20 text-green-300' : 'bg-blue-500/20 text-blue-300'
                            }`}>
                              {plan.status === 'completed' ? '已完成' : '进行中'}
                            </span>
                          </div>
                        </div>
                        {/* 进度条 */}
                        <div className="mt-2 w-full h-1.5 bg-dark-800 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-primary-500 to-accent-gold transition-all" style={{ width: `${plan.progress}%` }} />
                        </div>
                      </GlassCard>
                    </motion.div>

                    {/* 展开的子计划树 */}
                    {hasChildren && isExpanded && (
                      <div className="ml-8 mt-2 space-y-1.5 relative">
                        {/* 左侧垂直连接线 */}
                        <div className="absolute left-[-12px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-cyber-cyan/40 to-cyber-cyan/10" />
                        {plan.children!.map((child, idx) => (
                          <motion.div
                            key={child.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="relative"
                          >
                            {/* 水平分支线 */}
                            <div className="absolute left-[-12px] top-1/2 w-3 h-0.5 bg-cyber-cyan/30" />
                            <GlassCard className="">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <div className={`w-2 h-2 rounded-full ${child.status === 'completed' ? 'bg-green-400' : 'bg-primary-400'}`} />
                                  <span className={`text-sm ${child.status === 'completed' ? 'line-through text-primary-500' : 'text-white'}`}>
                                    {child.title}
                                  </span>
                                  <span className="text-[11px] text-primary-400">{child.start_date} ~ {child.end_date}</span>
                                  {child.children && child.children.length > 0 && (
                                    <span className="text-[10px] px-1 py-0.5 rounded bg-accent-gold/20 text-accent-gold">
                                      {child.children.length} 子计划
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <button onClick={() => handleEdit(child)} className="p-1 text-cyber-cyan/60 hover:text-cyber-cyan rounded transition-colors">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                      <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>
                                    </svg>
                                  </button>
                                  {child.status !== 'completed' && (
                                    <button onClick={() => handleCompleteChild(child.id)} className="text-green-400 hover:text-green-300 text-[11px] btn-bounce">
                                      完成
                                    </button>
                                  )}
                                  <button onClick={() => handleDeleteChild(child.id, child.title)} className="text-red-400/50 hover:text-red-400 text-[11px] transition-colors" title="删除">
                                    ✕
                                  </button>
                                  <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                                    child.status === 'completed' ? 'bg-green-500/20 text-green-300' : 'bg-blue-500/20 text-blue-300'
                                  }`}>
                                    {child.status === 'completed' ? '已完成' : '进行中'}
                                  </span>
                                </div>
                              </div>
                            </GlassCard>
                            {/* 孙计划展示 */}
                            {child.children && child.children.length > 0 && (
                              <div className="ml-6 mt-1 space-y-1 relative">
                                <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-accent-gold/30 to-accent-gold/10" />
                                {child.children.map((gc, gcIdx) => (
                                  <motion.div
                                    key={gc.id}
                                    initial={{ opacity: 0, x: -5 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: gcIdx * 0.05 }}
                                    className="relative pl-4"
                                  >
                                    <div className="absolute left-0 top-1/2 w-3 h-0.5 bg-accent-gold/30" />
                                    <GlassCard className="py-1.5 px-2">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-1.5">
                                          <div className={`w-1.5 h-1.5 rounded-full ${gc.status === 'completed' ? 'bg-green-400' : 'bg-accent-gold/60'}`} />
                                          <span className={`text-xs ${gc.status === 'completed' ? 'line-through text-primary-500' : 'text-white'}`}>
                                            {gc.title}
                                          </span>
                                          <span className="text-[10px] text-primary-500">{gc.start_date} ~ {gc.end_date}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                          {gc.status !== 'completed' && (
                                            <button onClick={() => handleCompleteChild(gc.id)} className="text-green-400 hover:text-green-300 text-[10px] btn-bounce">完成</button>
                                          )}
                                          <button onClick={() => handleDeleteChild(gc.id, gc.title)} className="text-red-400/50 hover:text-red-400 text-[10px]">✕</button>
                                        </div>
                                      </div>
                                    </GlassCard>
                                  </motion.div>
                                ))}
                              </div>
                            )}
                            {/* 添加孙计划按钮 */}
                            <button
                              onClick={() => { setGrandchildParentId(child.id); setShowGrandchildForm(true); }}
                              className="ml-6 mt-1 text-[10px] text-accent-gold/60 hover:text-accent-gold transition-colors flex items-center gap-0.5"
                            >
                              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
                              添加子计划
                            </button>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <GlassCard className="text-center text-primary-400">
              <p>还没有{tabs.find(t => t.key === activeTab)?.label}计划，创建一个吧！</p>
            </GlassCard>
          )}
        </>
      )}

      {/* 新建计划弹窗 */}
      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setCreateError(''); }} title={`新建${tabs.find(t => t.key === activeTab)?.label}计划`}>
        <div className="space-y-4">
          <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="计划标题..."
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-accent-gold/50" />
          <textarea value={newDescription} onChange={(e) => setNewDescription(e.target.value)} placeholder="记录执行计划的重要事项..."
            rows={3}
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-cyber-cyan/50 resize-none" />
          <div className="flex gap-2">
            <input type="date" value={newStartDate} onChange={(e) => setNewStartDate(e.target.value)}
              className="flex-1 px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none" />
            <span className="text-primary-400 self-center">~</span>
            <input type="date" value={newEndDate} onChange={(e) => setNewEndDate(e.target.value)}
              className="flex-1 px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none" />
          </div>
          {createError && (
            <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
              ⚠️ {createError}
            </div>
          )}
          <button onClick={handleCreate} className="w-full py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce">
            创建计划
          </button>
        </div>
      </Modal>

      {/* 编辑计划弹窗 */}
      <Modal isOpen={!!editingPlan} onClose={() => { setEditingPlan(null); setEditError(''); }} title="编辑计划">
        <div className="space-y-4">
          <input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="计划标题..."
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-accent-gold/50"
          />
          <div>
            <label className="block text-sm text-primary-400 mb-1">重要事项</label>
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="记录执行计划的重要事项..."
              rows={3}
              className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-cyber-cyan/50 resize-none"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="date"
              value={editStartDate}
              onChange={(e) => setEditStartDate(e.target.value)}
              className="flex-1 px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none"
            />
            <span className="text-primary-400 self-center">~</span>
            <input
              type="date"
              value={editEndDate}
              onChange={(e) => setEditEndDate(e.target.value)}
              className="flex-1 px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none"
            />
          </div>
          {editError && (
            <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
              ⚠️ {editError}
            </div>
          )}
          <button onClick={handleUpdate} className="w-full py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce">
            保存修改
          </button>
        </div>
      </Modal>

      {/* 新建子计划弹窗 */}
      <Modal isOpen={showChildForm} onClose={() => { setShowChildForm(false); setChildError(''); }} title="添加子计划">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-primary-400 mb-1">父计划</label>
            <div className="px-3 py-2 bg-cyber-cyan/10 border border-cyber-cyan/30 rounded-lg text-cyber-cyan text-sm">
              {mandalaPlan?.title}
            </div>
          </div>
          <input
            value={newChildTitle}
            onChange={(e) => setNewChildTitle(e.target.value)}
            placeholder="子计划标题..."
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-cyber-cyan/50"
          />
          <div className="flex gap-2">
            <input type="date" value={newChildStartDate} onChange={(e) => setNewChildStartDate(e.target.value)}
              className="flex-1 px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none" />
            <span className="text-primary-400 self-center">~</span>
            <input type="date" value={newChildEndDate} onChange={(e) => setNewChildEndDate(e.target.value)}
              className="flex-1 px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none" />
          </div>
          <p className="text-xs text-primary-400">💡 日期留空将自动使用父计划的日期范围</p>
          {childError && (
            <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
              ⚠️ {childError}
            </div>
          )}
          <button onClick={handleCreateChild} className="w-full py-2 bg-cyber-cyan/20 border border-cyber-cyan/40 rounded-lg text-cyber-cyan hover:bg-cyber-cyan/30 btn-bounce">
            添加子计划
          </button>
        </div>
      </Modal>

      {/* 新建孙计划弹窗 */}
      <Modal isOpen={showGrandchildForm} onClose={() => { setShowGrandchildForm(false); setGrandchildParentId(null); setGrandchildError(''); }} title="添加子计划（二级）">
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-primary-400 mb-1">父计划</label>
            <div className="px-3 py-2 bg-accent-gold/10 border border-accent-gold/30 rounded-lg text-accent-gold text-sm">
              {mandalaPlan?.children?.find(c => c.id === grandchildParentId)?.title || ''}
            </div>
          </div>
          <input
            value={newGrandchildTitle}
            onChange={(e) => setNewGrandchildTitle(e.target.value)}
            placeholder="孙计划标题..."
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-accent-gold/50"
          />
          <div className="flex gap-2">
            <input type="date" value={newGrandchildStartDate} onChange={(e) => setNewGrandchildStartDate(e.target.value)}
              className="flex-1 px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none" />
            <span className="text-primary-400 self-center">~</span>
            <input type="date" value={newGrandchildEndDate} onChange={(e) => setNewGrandchildEndDate(e.target.value)}
              className="flex-1 px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none" />
          </div>
          <p className="text-xs text-primary-400">💡 日期留空将自动使用父计划的日期范围</p>
          {grandchildError && (
            <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
              ⚠️ {grandchildError}
            </div>
          )}
          <button onClick={handleCreateGrandchild} className="w-full py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce">
            添加子计划
          </button>
        </div>
      </Modal>
    </div>
  );
}
