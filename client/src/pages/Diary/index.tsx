import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';
import MoodStars from '@/components/ui/MoodStars';
import { diariesApi } from '@/api/diaries.api';
import type { Diary } from '@/types';

export default function Diary() {
  const [diaries, setDiaries] = useState<Diary[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<number | null>(null);
  const [currentDiary, setCurrentDiary] = useState<Diary | null>(null);
  
  // 情绪拥抱字段
  const [emotionEmbrace, setEmotionEmbrace] = useState('');
  const [emotionFeeling, setEmotionFeeling] = useState('');
  const [emotionThoughts, setEmotionThoughts] = useState('');
  const [emotionPhysical, setEmotionPhysical] = useState('');

  const loadDiaries = () => {
    diariesApi.getAll().then(res => setDiaries(res.data)).catch(console.error);
  };

  useEffect(() => { loadDiaries(); }, []);

  useEffect(() => {
    diariesApi.getByDate(selectedDate).then(res => {
      const d = res.data;
      setCurrentDiary(d || null);
      setContent(d?.content || '');
      setMood(d?.mood || null);
      setEmotionEmbrace(d?.emotion_embrace || '');
      setEmotionFeeling(d?.emotion_feeling || '');
      setEmotionThoughts(d?.emotion_thoughts || '');
      setEmotionPhysical(d?.emotion_physical || '');
    }).catch(() => {
      setCurrentDiary(null);
      setContent('');
      setMood(null);
      setEmotionEmbrace('');
      setEmotionFeeling('');
      setEmotionThoughts('');
      setEmotionPhysical('');
    });
  }, [selectedDate]);

  const handleSave = async () => {
    const baseData: any = { date: selectedDate };
    baseData.content = content;
    baseData.mood = mood || undefined;
    baseData.emotion_embrace = emotionEmbrace;
    baseData.emotion_feeling = emotionFeeling;
    baseData.emotion_thoughts = emotionThoughts;
    baseData.emotion_physical = emotionPhysical;

    await diariesApi.createOrUpdate(baseData);
    loadDiaries();
    alert('保存成功！');
  };

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl font-bold text-white">日记本</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* 日历侧栏 */}
        <div className="lg:col-span-1">
          <GlassCard>
            <h3 className="text-base md:text-lg font-bold text-white mb-2 md:mb-3">日记列表</h3>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 bg-dark-800 border border-white/10 rounded-lg text-white text-sm focus:outline-none mb-2 md:mb-3"
            />
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {diaries.slice(0, 20).map((diary) => (
                <div
                  key={diary.id}
                  className={`group flex items-center rounded-lg transition-colors ${
                    diary.date === selectedDate ? 'bg-primary-600/30 border border-accent-gold/30' : 'hover:bg-white/5'
                  }`}
                >
                  <button
                    onClick={() => setSelectedDate(diary.date)}
                    className="flex-1 text-left px-3 py-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-white">{diary.date}</span>
                      <span>{diary.mood ? '⭐'.repeat(diary.mood) : ''}</span>
                    </div>
                    <p className="text-xs text-primary-400 truncate mt-1">{diary.content.slice(0, 50)}</p>
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`确定要删除 ${diary.date} 的日记吗？`)) {
                        diariesApi.delete(diary.id).then(() => {
                          loadDiaries();
                          if (selectedDate === diary.date) {
                            setSelectedDate(new Date().toISOString().split('T')[0]);
                          }
                        }).catch(console.error);
                      }
                    }}
                    className="opacity-100 md:opacity-0 md:group-hover:opacity-100 px-2 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-r-lg transition-all"
                    title="删除日记"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* 编辑器 */}
        <div className="lg:col-span-2 space-y-4 md:space-y-6">
          {/* 主日记内容 */}
          <GlassCard>
            <div className="flex items-center justify-between mb-3 md:mb-4">
              <h3 className="text-base md:text-lg font-bold text-white">{selectedDate} 的日记</h3>
              <MoodStars value={mood || 0} onChange={setMood} />
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="今天发生了什么？写下你的心情..."
              rows={8}
              className="w-full px-3 md:px-4 py-3 bg-dark-800/50 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-accent-gold/30 resize-none"
            />
            <div className="mt-4 flex justify-end">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSave}
                className="px-4 md:px-6 py-1.5 md:py-2 text-sm md:text-base bg-gradient-to-r from-cyber-cyan to-cyber-blue text-white rounded-lg shadow-[0_0_20px_rgba(0,243,255,0.3)] hover:shadow-[0_0_30px_rgba(0,243,255,0.5)] transition-all btn-bounce"
              >
                💾 保存日记
              </motion.button>
            </div>
          </GlassCard>

          {/* 拥抱情绪 */}
          <GlassCard>
            <h3 className="text-base md:text-lg font-bold text-cyber-magenta mb-3 md:mb-4">拥抱情绪</h3>
            <p className="text-sm text-white/60 mb-3 md:mb-4">记录你的情绪体验，接纳并理解自己的感受</p>
            
            <div className="space-y-3 md:space-y-4">
              <div>
                <label className="block text-sm text-cyber-magenta/80 mb-2">发生了什么事情？</label>
                <textarea
                  value={emotionEmbrace}
                  onChange={(e) => setEmotionEmbrace(e.target.value)}
                  placeholder="描述触发情绪的事件..."
                  rows={3}
                  className="w-full px-3 md:px-4 py-3 glass border border-cyber-magenta/30 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-cyber-magenta resize-none"
                />
              </div>
              
              <div>
                <label className="block text-sm text-cyber-magenta/80 mb-2">产生了什么样的情绪？</label>
                <textarea
                  value={emotionFeeling}
                  onChange={(e) => setEmotionFeeling(e.target.value)}
                  placeholder="愤怒、悲伤、喜悦、焦虑..."
                  rows={2}
                  className="w-full px-3 md:px-4 py-3 glass border border-cyber-magenta/30 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-cyber-magenta resize-none"
                />
              </div>
              
              <div>
                <label className="block text-sm text-cyber-magenta/80 mb-2">我有什么想法？</label>
                <textarea
                  value={emotionThoughts}
                  onChange={(e) => setEmotionThoughts(e.target.value)}
                  placeholder="你对这个事件的看法和思考..."
                  rows={3}
                  className="w-full px-3 md:px-4 py-3 glass border border-cyber-magenta/30 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-cyber-magenta resize-none"
                />
              </div>
              
              <div>
                <label className="block text-sm text-cyber-magenta/80 mb-2">是否有生理上的反应？</label>
                <textarea
                  value={emotionPhysical}
                  onChange={(e) => setEmotionPhysical(e.target.value)}
                  placeholder="心跳加速、手心出汗、胃部不适..."
                  rows={2}
                  className="w-full px-3 md:px-4 py-3 glass border border-cyber-magenta/30 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-cyber-magenta resize-none"
                />
              </div>
              
              <div className="flex justify-end">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  className="px-4 md:px-6 py-1.5 md:py-2 text-sm md:text-base bg-gradient-to-r from-cyber-magenta to-purple-600 text-white rounded-lg shadow-[0_0_20px_rgba(255,0,255,0.3)] hover:shadow-[0_0_30px_rgba(255,0,255,0.5)] transition-all btn-bounce"
                >
                  💾 保存情绪记录
                </motion.button>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
