import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import GlassCard from '@/components/ui/GlassCard';
import Modal from '@/components/ui/Modal';
import PriorityTag from '@/components/ui/PriorityTag';
import { useAppStore } from '@/store/useAppStore';
import { tasksApi } from '@/api/tasks.api';
import type { Task, CompleteTaskResponse } from '@/types';

export default function Tasks() {
  const { fetchStats } = useAppStore();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<1|2|3|4>(2);
  const [newDeadline, setNewDeadline] = useState('');
  const [lootboxResult, setLootboxResult] = useState<CompleteTaskResponse['lootbox'] | null>(null);
  const [levelUpInfo, setLevelUpInfo] = useState<{ leveled: boolean; level: number } | null>(null);
  // 编辑状态
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPriority, setEditPriority] = useState<1|2|3|4>(2);
  const [editDeadline, setEditDeadline] = useState('');

  const loadTasks = () => {
    tasksApi.getAll().then(setTasks).catch(console.error);
  };

  useEffect(() => { loadTasks(); }, []);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    await tasksApi.create({ title: newTitle, priority: newPriority, deadline: newDeadline || undefined });
    setNewTitle(''); setNewDeadline(''); setShowForm(false);
    loadTasks();
  };

  const handleComplete = async (id: number) => {
    try {
      const result = await tasksApi.complete(id);
      // 五彩纸屑
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      // 升级提示
      if (result.leveled_up) {
        setLevelUpInfo({ leveled: true, level: result.new_level! });
        confetti({ particleCount: 200, spread: 120, origin: { y: 0.5 } });
      }
      // 宝箱结果
      setLootboxResult(result.lootbox);
      fetchStats();
      loadTasks();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDelete = async (id: number) => {
    await tasksApi.delete(id);
    loadTasks();
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditPriority(task.priority as 1|2|3|4);
    setEditDeadline(task.deadline || '');
  };

  const handleUpdate = async () => {
    if (!editingTask || !editTitle.trim()) return;
    await tasksApi.update(editingTask.id, {
      title: editTitle,
      priority: editPriority,
      deadline: editDeadline || undefined,
    });
    setEditingTask(null);
    loadTasks();
  };

  const renderTaskTree = (taskList: Task[], depth = 0) => (
    taskList.map((task) => (
      <motion.div
        key={task.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`mb-2 ${depth > 0 ? 'ml-6 border-l-2 border-primary-700 pl-4' : ''}`}
      >
        <GlassCard className="!p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {task.status !== 'completed' ? (
                <button
                  onClick={() => handleComplete(task.id)}
                  className="w-6 h-6 rounded-full border-2 border-accent-gold hover:bg-accent-gold/20 transition-colors btn-bounce flex items-center justify-center"
                >
                  ✓
                </button>
              ) : (
                <span className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">✓</span>
              )}
              <span className={`font-medium ${task.status === 'completed' ? 'line-through text-primary-500' : 'text-white'}`}>
                {task.title}
              </span>
              <PriorityTag priority={task.priority as 1|2|3|4} />
              {task.deadline && <span className="text-xs text-primary-400">{task.deadline}</span>}
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleEdit(task)} 
                className="p-1.5 text-cyber-cyan hover:text-cyber-cyan/80 hover:bg-cyber-cyan/10 rounded transition-colors btn-bounce"
                title="编辑"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                </svg>
              </button>
              <button 
                onClick={() => handleDelete(task.id)} 
                className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded transition-colors btn-bounce"
                title="删除"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  <line x1="10" y1="11" x2="10" y2="17"></line>
                  <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
              </button>
            </div>
          </div>
        </GlassCard>
        {task.children && task.children.length > 0 && renderTaskTree(task.children, depth + 1)}
      </motion.div>
    ))
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">任务管理</h1>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce"
        >
          + 新建任务
        </button>
      </div>

      {tasks.length > 0 ? renderTaskTree(tasks) : (
        <GlassCard className="text-center text-primary-400">
          <p>还没有任务，创建一个主线任务开始你的冒险吧！</p>
        </GlassCard>
      )}

      {/* 新建任务弹窗 */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="新建任务">
        <div className="space-y-4">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="任务标题..."
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-accent-gold/50"
          />
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(Number(e.target.value) as 1|2|3|4)}
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none"
          >
            <option value={1}>紧急</option>
            <option value={2}>重要</option>
            <option value={3}>普通</option>
            <option value={4}>低</option>
          </select>
          <input
            type="date"
            value={newDeadline}
            onChange={(e) => setNewDeadline(e.target.value)}
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none"
          />
          <button onClick={handleCreate} className="w-full py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce">
            创建任务
          </button>
        </div>
      </Modal>

      {/* 编辑任务弹窗 */}
      <Modal isOpen={!!editingTask} onClose={() => setEditingTask(null)} title="编辑任务">
        <div className="space-y-4">
          <input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="任务标题..."
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-accent-gold/50"
          />
          <select
            value={editPriority}
            onChange={(e) => setEditPriority(Number(e.target.value) as 1|2|3|4)}
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none"
          >
            <option value={1}>紧急</option>
            <option value={2}>重要</option>
            <option value={3}>普通</option>
            <option value={4}>低</option>
          </select>
          <input
            type="date"
            value={editDeadline}
            onChange={(e) => setEditDeadline(e.target.value)}
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white focus:outline-none"
          />
          <button onClick={handleUpdate} className="w-full py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce">
            保存修改
          </button>
        </div>
      </Modal>

      {/* 宝箱结果弹窗 */}
      <AnimatePresence>
        {lootboxResult && (
          <Modal isOpen={true} onClose={() => setLootboxResult(null)} title="惊喜宝箱">
            <div className="text-center space-y-4">
              {lootboxResult.wish ? (
                <div>
                  <p className="text-lg text-accent-gold">恭喜你抽中许愿池的愿望：</p>
                  <p className="text-xl font-bold text-white mt-2">「{lootboxResult.wish.title}」</p>
                </div>
              ) : (
                <div>
                  <p className="text-primary-300">许愿池空空，送你保底经验值！</p>
                  <p className="text-2xl font-bold text-accent-gold mt-2">+{lootboxResult.xp_gained} XP</p>
                </div>
              )}
              <button onClick={() => setLootboxResult(null)} className="px-6 py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce">
                太棒了！
              </button>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* 升级提示 */}
      <AnimatePresence>
        {levelUpInfo?.leveled && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50"
            onClick={() => setLevelUpInfo(null)}
          >
            <div className="text-center">
              <h2 className="text-4xl font-bold text-accent-gold text-glow-gold">等级提升！</h2>
              <p className="text-2xl text-white mt-2">Lv.{levelUpInfo.level}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
