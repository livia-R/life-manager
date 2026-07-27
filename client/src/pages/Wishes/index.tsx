import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';
import Modal from '@/components/ui/Modal';
import { wishesApi } from '@/api/wishes.api';
import { useAppStore } from '@/store/useAppStore';
import type { Wish } from '@/types';

export default function Wishes() {
  const { userStats, fetchStats } = useAppStore();
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newXpCost, setNewXpCost] = useState(10);
  const [redeemMessage, setRedeemMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadWishes = () => {
    wishesApi.getAll().then(setWishes).catch(console.error);
  };

  useEffect(() => { 
    loadWishes(); 
    fetchStats();
  }, []);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    await wishesApi.create({ 
      title: newTitle, 
      description: newDesc || undefined,
      xp_cost: newXpCost 
    });
    setNewTitle(''); setNewDesc(''); setNewXpCost(10); setShowForm(false);
    loadWishes();
  };

  const handleDelete = async (id: number) => {
    await wishesApi.delete(id);
    loadWishes();
    fetchStats();
  };

  const handleRedeem = async (id: number) => {
    try {
      const result = await wishesApi.redeem(id);
      if (result.success) {
        setRedeemMessage({ type: 'success', text: result.message });
        loadWishes();
        fetchStats();
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || '兑换失败';
      setRedeemMessage({ type: 'error', text: msg });
    }
    setTimeout(() => setRedeemMessage(null), 3000);
  };

  const pendingWishes = wishes.filter(w => w.status === 'pending');
  const fulfilledWishes = wishes.filter(w => w.status === 'fulfilled');

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in">
      {/* 兑换提示 */}
      {redeemMessage && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }} 
          animate={{ opacity: 1, y: 0 }}
          className={`fixed top-4 right-4 z-50 px-4 md:px-6 py-2 md:py-3 rounded-lg shadow-lg ${
            redeemMessage.type === 'success' 
              ? 'bg-accent-gold/20 border border-accent-gold/40 text-accent-gold' 
              : 'bg-red-500/20 border border-red-500/40 text-red-400'
          }`}
        >
          {redeemMessage.text}
        </motion.div>
      )}

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 md:gap-0">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white">许愿池</h1>
          <p className="text-sm text-primary-400 mt-1">
            用完成计划获得的经验值兑换愿望 · 已实现 {fulfilledWishes.length} / {wishes.length} 个
          </p>
        </div>
        <div className="flex items-center gap-2 md:gap-4">
          <div className="px-3 md:px-4 py-1.5 md:py-2 bg-accent-gold/10 border border-accent-gold/30 rounded-lg">
            <span className="text-accent-gold font-bold text-sm md:text-base">{userStats?.xp ?? 0}</span>
            <span className="text-accent-gold/70 text-xs md:text-sm ml-1">XP</span>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="px-3 md:px-4 py-1.5 md:py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-sm md:text-base text-accent-gold hover:bg-accent-gold/30 btn-bounce"
          >
            + 许愿
          </button>
        </div>
      </div>

      {/* 待实现愿望 */}
      {pendingWishes.length > 0 && (
        <div>
          <h2 className="text-base md:text-lg font-bold text-primary-300 mb-2 md:mb-3">待实现的愿望</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            {pendingWishes.map((wish) => (
              <motion.div key={wish.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                <GlassCard className="border-l-blue-500/60 hover:border-l-blue-500">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-sm md:text-base text-white font-medium">{wish.title}</h3>
                      {wish.description && <p className="text-sm text-primary-400 mt-1">{wish.description}</p>}
                    </div>
                    <button onClick={() => handleDelete(wish.id)} className="text-red-400 hover:text-red-300 text-sm ml-2">✕</button>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1 px-2 py-1 bg-accent-gold/10 rounded">
                      <span className="text-accent-gold text-sm font-bold">{wish.xp_cost}</span>
                      <span className="text-accent-gold/70 text-xs">XP</span>
                    </div>
                    <button
                      onClick={() => handleRedeem(wish.id)}
                      disabled={(userStats?.xp ?? 0) < wish.xp_cost}
                      className={`px-2 md:px-3 py-0.5 md:py-1 rounded text-xs md:text-sm font-medium transition-colors ${
                        (userStats?.xp ?? 0) >= wish.xp_cost
                          ? 'bg-accent-gold/20 border border-accent-gold/40 text-accent-gold hover:bg-accent-gold/30 btn-bounce'
                          : 'bg-gray-500/10 border border-gray-500/30 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      {(userStats?.xp ?? 0) >= wish.xp_cost ? '兑换' : 'XP不足'}
                    </button>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* 已实现愿望 */}
      {fulfilledWishes.length > 0 && (
        <div>
          <h2 className="text-base md:text-lg font-bold text-accent-gold mb-2 md:mb-3">已实现的愿望</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
            {fulfilledWishes.map((wish) => (
              <GlassCard key={wish.id} className="border-l-accent-gold/60 bg-accent-gold/5 group relative">
                <button
                  onClick={() => {
                    if (confirm(`确定要删除愿望「${wish.title}」吗？`)) {
                      wishesApi.delete(wish.id).then(loadWishes).catch(console.error);
                    }
                  }}
                  className="absolute top-2 right-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 text-red-400 hover:text-red-300 transition-opacity"
                  title="删除愿望"
                >
                  ✕
                </button>
                <h3 className="text-sm md:text-base text-accent-gold font-medium pr-6">{wish.title}</h3>
                {wish.description && <p className="text-sm text-primary-400 mt-1">{wish.description}</p>}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                  <span className="text-xs text-primary-500">消耗 {wish.xp_cost} XP</span>
                  {wish.fulfilled_at && <span className="text-xs text-primary-500">实现于 {wish.fulfilled_at}</span>}
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {wishes.length === 0 && (
        <GlassCard className="text-center text-primary-400">
          <p>许愿池空空如也，许下你的第一个愿望吧！</p>
        </GlassCard>
      )}

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="许个愿望">
        <div className="space-y-4">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="你的愿望是..."
            className="w-full px-3 md:px-4 py-1.5 md:py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-accent-gold/50"
          />
          <textarea
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="详细描述（可选）"
            rows={3}
            className="w-full px-3 md:px-4 py-1.5 md:py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none resize-none"
          />
          <div>
            <label className="block text-sm text-primary-300 mb-2">经验值标价</label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                min="1"
                value={newXpCost}
                onChange={(e) => setNewXpCost(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-20 md:w-24 px-2 md:px-3 py-1.5 md:py-2 bg-dark-800 border border-white/10 rounded-lg text-sm md:text-base text-accent-gold font-bold focus:outline-none focus:border-accent-gold/50"
              />
              <span className="text-accent-gold/70 text-sm md:text-base">XP</span>
              <div className="flex gap-1.5 md:gap-2 ml-auto">
                {[5, 10, 20, 50].map(v => (
                  <button
                    key={v}
                    onClick={() => setNewXpCost(v)}
                    className={`px-1.5 md:px-2 py-0.5 md:py-1 rounded text-xs ${
                      newXpCost === v 
                        ? 'bg-accent-gold/30 text-accent-gold' 
                        : 'bg-dark-700 text-primary-400 hover:text-white'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button onClick={handleCreate} className="w-full py-1.5 md:py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-sm md:text-base text-accent-gold hover:bg-accent-gold/30 btn-bounce">
            投入许愿池
          </button>
        </div>
      </Modal>
    </div>
  );
}
