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
  const [activeTab, setActiveTab] = useState<'main' | 'emotion' | 'happiness' | 'upup' | 'history'>('main');
  
  // 情绪拥抱字段
  const [emotionEmbrace, setEmotionEmbrace] = useState('');
  const [emotionFeeling, setEmotionFeeling] = useState('');
  const [emotionThoughts, setEmotionThoughts] = useState('');
  const [emotionPhysical, setEmotionPhysical] = useState('');
  
  // 小确幸字段
  const [littleHappiness, setLittleHappiness] = useState('');
  
  // UpUp能量字段
  const [upupEnergy, setUpupEnergy] = useState('');

  const loadDiaries = () => {
    diariesApi.getAll().then(setDiaries).catch(console.error);
  };

  useEffect(() => { loadDiaries(); }, []);

  useEffect(() => {
    diariesApi.getByDate(selectedDate).then(d => {
      setCurrentDiary(d || null);
      setContent(d?.content || '');
      setMood(d?.mood || null);
      setEmotionEmbrace(d?.emotion_embrace || '');
      setEmotionFeeling(d?.emotion_feeling || '');
      setEmotionThoughts(d?.emotion_thoughts || '');
      setEmotionPhysical(d?.emotion_physical || '');
      setLittleHappiness(d?.little_happiness || '');
      setUpupEnergy(d?.upup_energy || '');
    }).catch(() => {
      setCurrentDiary(null);
      setContent('');
      setMood(null);
      setEmotionEmbrace('');
      setEmotionFeeling('');
      setEmotionThoughts('');
      setEmotionPhysical('');
      setLittleHappiness('');
      setUpupEnergy('');
    });
  }, [selectedDate]);

  const handleSave = async () => {
    // 根据当前标签页只发送对应字段，避免跨标签页覆盖
    const baseData: any = { date: selectedDate };

    if (activeTab === 'main') {
      baseData.content = content;
      baseData.mood = mood || undefined;
    } else if (activeTab === 'emotion') {
      baseData.emotion_embrace = emotionEmbrace;
      baseData.emotion_feeling = emotionFeeling;
      baseData.emotion_thoughts = emotionThoughts;
      baseData.emotion_physical = emotionPhysical;
    } else if (activeTab === 'happiness') {
      baseData.little_happiness = littleHappiness;
    } else if (activeTab === 'upup') {
      baseData.upup_energy = upupEnergy;
    }

    await diariesApi.createOrUpdate(baseData);
    loadDiaries();
    alert('保存成功！');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">日记本</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => generateReport()} className="px-4 py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce">
            生成我的年度报告
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 日历侧栏 */}
        <div className="lg:col-span-1">
          <GlassCard>
            <h3 className="text-lg font-bold text-white mb-3">日记列表</h3>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 bg-dark-800 border border-white/10 rounded-lg text-white text-sm focus:outline-none mb-3"
            />
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {diaries.slice(0, 20).map((diary) => (
                <button
                  key={diary.id}
                  onClick={() => setSelectedDate(diary.date)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                    diary.date === selectedDate ? 'bg-primary-600/30 border border-accent-gold/30' : 'hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-white">{diary.date}</span>
                    <span>{diary.mood ? '⭐'.repeat(diary.mood) : ''}</span>
                  </div>
                  <p className="text-xs text-primary-400 truncate mt-1">{diary.content.slice(0, 50)}</p>
                </button>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* 编辑器 */}
        <div className="lg:col-span-2">
          <GlassCard>
            {/* 标签页导航 */}
            <div className="flex gap-2 mb-4 border-b border-cyber-cyan/20 pb-3">
              <button
                onClick={() => setActiveTab('main')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  activeTab === 'main'
                    ? 'bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/50'
                    : 'text-white/70 hover:text-cyber-cyan hover:bg-cyber-cyan/10'
                }`}
              >
                日记
              </button>
              <button
                onClick={() => setActiveTab('emotion')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  activeTab === 'emotion'
                    ? 'bg-cyber-magenta/20 text-cyber-magenta border border-cyber-magenta/50'
                    : 'text-white/70 hover:text-cyber-magenta hover:bg-cyber-magenta/10'
                }`}
              >
                拥抱情绪
              </button>
              <button
                onClick={() => setActiveTab('happiness')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  activeTab === 'happiness'
                    ? 'bg-cyber-green/20 text-cyber-green border border-cyber-green/50'
                    : 'text-white/70 hover:text-cyber-green hover:bg-cyber-green/10'
                }`}
              >
                小确幸
              </button>
              <button
                onClick={() => setActiveTab('upup')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  activeTab === 'upup'
                    ? 'bg-cyber-blue/20 text-cyber-blue border border-cyber-blue/50'
                    : 'text-white/70 hover:text-cyber-blue hover:bg-cyber-blue/10'
                }`}
              >
                UpUp能量
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  activeTab === 'history'
                    ? 'bg-accent-gold/20 text-accent-gold border border-accent-gold/50'
                    : 'text-white/70 hover:text-accent-gold hover:bg-accent-gold/10'
                }`}
              >
                历史记录
              </button>
            </div>
        
            {/* 主日记内容 */}
            {activeTab === 'main' && (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white">{selectedDate} 的日记</h3>
                  <MoodStars value={mood || 0} onChange={setMood} />
                </div>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="今天发生了什么？写下你的心情..."
                  rows={12}
                  className="w-full px-4 py-3 bg-dark-800/50 border border-white/10 rounded-lg text-white placeholder-primary-500 focus:outline-none focus:border-accent-gold/30 resize-none"
                />
              </>
            )}
        
            {/* 拥抱情绪 */}
            {activeTab === 'emotion' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-cyber-magenta mb-2">拥抱情绪</h3>
                <p className="text-sm text-white/60 mb-4">记录你的情绪体验，接纳并理解自己的感受</p>
                      
                <div>
                  <label className="block text-sm text-cyber-magenta/80 mb-2">发生了什么事情？</label>
                  <textarea
                    value={emotionEmbrace}
                    onChange={(e) => setEmotionEmbrace(e.target.value)}
                    placeholder="描述触发情绪的事件..."
                    rows={3}
                    className="w-full px-4 py-3 glass border border-cyber-magenta/30 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-cyber-magenta resize-none"
                  />
                </div>
                      
                <div>
                  <label className="block text-sm text-cyber-magenta/80 mb-2">产生了什么样的情绪？</label>
                  <textarea
                    value={emotionFeeling}
                    onChange={(e) => setEmotionFeeling(e.target.value)}
                    placeholder="愤怒、悲伤、喜悦、焦虑..."
                    rows={2}
                    className="w-full px-4 py-3 glass border border-cyber-magenta/30 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-cyber-magenta resize-none"
                  />
                </div>
                      
                <div>
                  <label className="block text-sm text-cyber-magenta/80 mb-2">我有什么想法？</label>
                  <textarea
                    value={emotionThoughts}
                    onChange={(e) => setEmotionThoughts(e.target.value)}
                    placeholder="你对这个事件的看法和思考..."
                    rows={3}
                    className="w-full px-4 py-3 glass border border-cyber-magenta/30 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-cyber-magenta resize-none"
                  />
                </div>
                      
                <div>
                  <label className="block text-sm text-cyber-magenta/80 mb-2">是否有生理上的反应？</label>
                  <textarea
                    value={emotionPhysical}
                    onChange={(e) => setEmotionPhysical(e.target.value)}
                    placeholder="心跳加速、手心出汗、胃部不适..."
                    rows={2}
                    className="w-full px-4 py-3 glass border border-cyber-magenta/30 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-cyber-magenta resize-none"
                  />
                </div>
              </div>
            )}
        
            {/* 小确幸 */}
            {activeTab === 'happiness' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-cyber-green mb-2">小确幸</h3>
                <p className="text-sm text-white/60 mb-4">记录生活中那些微小而美好的瞬间</p>
                      
                <div>
                  <label className="block text-sm text-cyber-green/80 mb-2">今天的小惊喜是什么？</label>
                  <textarea
                    value={littleHappiness}
                    onChange={(e) => setLittleHappiness(e.target.value)}
                    placeholder="一杯温暖的咖啡、路边的野花、陌生人的微笑..."
                    rows={10}
                    className="w-full px-4 py-3 glass border border-cyber-green/30 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-cyber-green resize-none"
                  />
                </div>
              </div>
            )}
        
            {/* UpUp能量 */}
            {activeTab === 'upup' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-cyber-blue mb-2">UpUp能量</h3>
                <p className="text-sm text-white/60 mb-4">记录那些让你充满能量的人和事</p>
                      
                <div>
                  <label className="block text-sm text-cyber-blue/80 mb-2">什么让你能量满满？</label>
                  <textarea
                    value={upupEnergy}
                    onChange={(e) => setUpupEnergy(e.target.value)}
                    placeholder="激励你的人、启发你的书、让你成长的经历..."
                    rows={10}
                    className="w-full px-4 py-3 glass border border-cyber-blue/30 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-cyber-blue resize-none"
                  />
                </div>
              </div>
            )}

            {/* 历史记录 - 汇总查看所有小确幸和UpUp记录 */}
            {activeTab === 'history' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-accent-gold mb-2">历史记录</h3>
                <p className="text-sm text-white/60 mb-4">查看所有小确幸和UpUp能量的记录</p>

                {/* 小确幸历史 */}
                <div className="space-y-3">
                  <h4 className="text-md font-bold text-cyber-green flex items-center gap-2">
                    小确幸 ({diaries.filter(d => d.little_happiness).length}条)
                  </h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {diaries.filter(d => d.little_happiness).length === 0 ? (
                      <p className="text-white/40 text-sm py-4 text-center">暂无记录</p>
                    ) : (
                      diaries.filter(d => d.little_happiness).map(d => (
                        <div key={d.id} className="p-3 bg-cyber-green/5 border border-cyber-green/20 rounded-lg">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-cyber-green/70">{d.date}</span>
                          </div>
                          <p className="text-white text-sm whitespace-pre-wrap">{d.little_happiness}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* UpUp能量历史 */}
                <div className="space-y-3">
                  <h4 className="text-md font-bold text-cyber-blue flex items-center gap-2">
                    UpUp能量 ({diaries.filter(d => d.upup_energy).length}条)
                  </h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {diaries.filter(d => d.upup_energy).length === 0 ? (
                      <p className="text-white/40 text-sm py-4 text-center">暂无记录</p>
                    ) : (
                      diaries.filter(d => d.upup_energy).map(d => (
                        <div key={d.id} className="p-3 bg-cyber-blue/5 border border-cyber-blue/20 rounded-lg">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs text-cyber-blue/70">{d.date}</span>
                          </div>
                          <p className="text-white text-sm whitespace-pre-wrap">{d.upup_energy}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
        
            <div className="flex justify-end mt-4">
              <button onClick={handleSave} className="px-6 py-2 bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce">
                保存日记
              </button>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

function generateReport() {
  // Will be connected to report page
  window.location.href = '/report';
}
