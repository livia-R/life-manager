import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';
import Modal from '@/components/ui/Modal';
import { wishesApi } from '@/api/wishes.api';
import type { Wish } from '@/types';

export default function Wishes() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const loadWishes = () => {
    wishesApi.getAll().then(setWishes).catch(console.error);
  };

  useEffect(() => { loadWishes(); }, []);

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    await wishesApi.create({ title: newTitle, description: newDesc || undefined });
    setNewTitle(''); setNewDesc(''); setShowForm(false);
    loadWishes();
  };

  const handleDelete = async (id: number) => {
    await wishesApi.delete(id);
    loadWishes();
  };

  const pendingWishes = wishes.filter(w => w.status === 'pending');
  const fulfilledWishes = wishes.filter(w => w.status === 'fulfilled');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">许愿池</h1>
          <p className="text-sm text-primary-400 mt-1">
            已实现 {fulfilledWishes.length} / {wishes.length} 个愿望
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce"
        >
          + 许愿
        </button>
      </div>

      {/* 待实现愿望 */}
      {pendingWishes.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-primary-300 mb-3">待实现的愿望</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingWishes.map((wish) => (
              <motion.div key={wish.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                <GlassCard className="border-blue-500/20 hover:border-blue-500/40">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-white font-medium">{wish.title}</h3>
                      {wish.description && <p className="text-sm text-primary-400 mt-1">{wish.description}</p>}
                    </div>
                    <button onClick={() => handleDelete(wish.id)} className="text-red-400 hover:text-red-300 text-sm">✕</button>
                  </div>
                  <div className="mt-3 text-xs text-blue-400">等待宝箱抽取</div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* 已实现愿望 */}
      {fulfilledWishes.length > 0 && (
        <div>
          <h2 className="text-lg font-bold text-accent-gold mb-3">已实现的愿望</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {fulfilledWishes.map((wish) => (
              <GlassCard key={wish.id} className="border-accent-gold/20 bg-accent-gold/5">
                <h3 className="text-accent-gold font-medium">{wish.title}</h3>
                {wish.description && <p className="text-sm text-primary-400 mt-1">{wish.description}</p>}
                {wish.fulfilled_at && <div className="mt-2 text-xs text-primary-500">实现于 {wish.fulfilled_at}</div>}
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
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-accent-gold/50"
          />
          <textarea
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="详细描述（可选）"
            rows={3}
            className="w-full px-4 py-2 bg-dark-800 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none resize-none"
          />
          <button onClick={handleCreate} className="w-full py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce">
            投入许愿池
          </button>
        </div>
      </Modal>
    </div>
  );
}
