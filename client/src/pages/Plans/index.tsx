import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';
import Modal from '@/components/ui/Modal';
import { plansApi } from '@/api/plans.api';
import type { Plan } from '@/types';

export default function Plans() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [activeTab, setActiveTab] = useState<'yearly' | 'monthly' | 'daily'>('daily');
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newStartDate, setNewStartDate] = useState('');
  const [newEndDate, setNewEndDate] = useState('');
  // 编辑状态
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');

  const loadPlans = () => {
    plansApi.getAll(activeTab).then(setPlans).catch(console.error);
  };

  useEffect(() => { loadPlans(); }, [activeTab]);

  const handleCreate = async () => {
    if (!newTitle.trim() || !newStartDate || !newEndDate) return;
    await plansApi.create({ title: newTitle, type: activeTab, start_date: newStartDate, end_date: newEndDate });
    setNewTitle(''); setNewStartDate(''); setNewEndDate(''); setShowForm(false);
    loadPlans();
  };

  const handleComplete = async (id: number) => {
    await plansApi.complete(id);
    loadPlans();
  };

  const handleEdit = (plan: Plan) => {
    setEditingPlan(plan);
    setEditTitle(plan.title);
    setEditStartDate(plan.start_date);
    setEditEndDate(plan.end_date);
  };

  const handleUpdate = async () => {
    if (!editingPlan || !editTitle.trim() || !editStartDate || !editEndDate) return;
    await plansApi.update(editingPlan.id, {
      title: editTitle,
      start_date: editStartDate,
      end_date: editEndDate,
    });
    setEditingPlan(null);
    loadPlans();
  };

  const tabs = [
    { key: 'yearly' as const, label: '年度' },
    { key: 'monthly' as const, label: '月度' },
    { key: 'daily' as const, label: '每日' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">计划系统</h1>
        <button onClick={() => setShowForm(true)} className="px-4 py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce">
          + 新建计划
        </button>
      </div>

      {/* Tab 切换 */}
      <div className="flex gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg btn-bounce transition-colors ${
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
          {plans.map((plan) => (
            <motion.div key={plan.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <GlassCard className="!p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${plan.status === 'completed' ? 'bg-green-400' : 'bg-primary-400'}`} />
                    <span className={`font-medium ${plan.status === 'completed' ? 'line-through text-primary-500' : 'text-white'}`}>
                      {plan.title}
                    </span>
                    <span className="text-xs text-primary-400">{plan.start_date} ~ {plan.end_date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleEdit(plan)} 
                      className="p-1.5 text-cyber-cyan hover:text-cyber-cyan/80 hover:bg-cyber-cyan/10 rounded transition-colors btn-bounce"
                      title="编辑"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                      </svg>
                    </button>
                    {plan.status !== 'completed' && (
                      <button onClick={() => handleComplete(plan.id)} className="text-green-400 hover:text-green-300 text-sm btn-bounce">完成</button>
                    )}
                    <span className={`px-2 py-0.5 rounded text-xs ${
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
          ))}
        </div>
      ) : (
        <GlassCard className="text-center text-primary-400">
          <p>还没有{tabs.find(t => t.key === activeTab)?.label}计划，创建一个吧！</p>
        </GlassCard>
      )}

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={`新建${tabs.find(t => t.key === activeTab)?.label}计划`}>
        <div className="space-y-4">
          <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="计划标题..."
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-accent-gold/50" />
          <div className="flex gap-2">
            <input type="date" value={newStartDate} onChange={(e) => setNewStartDate(e.target.value)}
              className="flex-1 px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none" />
            <span className="text-primary-400 self-center">~</span>
            <input type="date" value={newEndDate} onChange={(e) => setNewEndDate(e.target.value)}
              className="flex-1 px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none" />
          </div>
          <button onClick={handleCreate} className="w-full py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce">
            创建计划
          </button>
        </div>
      </Modal>

      {/* 编辑计划弹窗 */}
      <Modal isOpen={!!editingPlan} onClose={() => setEditingPlan(null)} title="编辑计划">
        <div className="space-y-4">
          <input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="计划标题..."
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-accent-gold/50"
          />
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
          <button onClick={handleUpdate} className="w-full py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce">
            保存修改
          </button>
        </div>
      </Modal>
    </div>
  );
}
