import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '@/components/ui/GlassCard';
import { littleHappinessApi, type LittleHappiness } from '@/api/little-happiness.api';

export default function LittleHappiness() {
  const [records, setRecords] = useState<LittleHappiness[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  const loadRecords = () => {
    littleHappinessApi.getAll().then(setRecords).catch(console.error);
  };

  useEffect(() => { 
    loadRecords(); 
  }, []);

  useEffect(() => {
    // 加载当前日期的记录
    littleHappinessApi.getByDate(selectedDate).then(records => {
      if (records.length > 0) {
        setContent(records[0].content);
        setEditingId(records[0].id);
      } else {
        setContent('');
        setEditingId(null);
      }
    }).catch(() => {
      setContent('');
      setEditingId(null);
    });
  }, [selectedDate]);

  const handleSave = async () => {
    if (!content.trim()) return;

    try {
      if (editingId) {
        await littleHappinessApi.update(editingId, content);
      } else {
        await littleHappinessApi.create(content, selectedDate);
      }
      loadRecords();
      alert('保存成功！');
    } catch (error) {
      console.error(error);
      alert('保存失败');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这条记录吗？')) return;
    
    try {
      await littleHappinessApi.delete(id);
      loadRecords();
      if (editingId === id) {
        setContent('');
        setEditingId(null);
      }
    } catch (error) {
      console.error(error);
      alert('删除失败');
    }
  };

  // 按日期分组显示
  const groupedByDate = records.reduce((acc, record) => {
    if (!acc[record.date]) {
      acc[record.date] = [];
    }
    acc[record.date].push(record);
    return acc;
  }, {} as Record<string, LittleHappiness[]>);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-1 md:gap-0">
        <h1 className="text-xl md:text-2xl font-bold text-cyber-green">小确幸</h1>
        <p className="text-white/60 text-sm">记录生活中那些微小而美好的瞬间</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {/* 左侧：输入区域 */}
        <div className="lg:col-span-1">
          <GlassCard>
            <h3 className="text-base md:text-lg font-bold text-cyber-green mb-3 md:mb-4">添加新记录</h3>
            
            <div className="mb-4">
              <label className="block text-sm text-white/70 mb-2">选择日期</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 md:px-4 py-2 bg-dark-800/50 border border-white/10 rounded-lg text-white text-sm md:text-base focus:outline-none focus:border-cyber-green/30"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm text-cyber-green/80 mb-2">今天的小惊喜是什么？</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="一杯温暖的咖啡、路边的野花、陌生人的微笑..."
                rows={8}
                className="w-full px-3 md:px-4 py-2 md:py-3 glass border border-cyber-green/30 rounded-lg text-white text-sm md:text-base placeholder-white/40 focus:outline-none focus:border-cyber-green resize-none"
              />
            </div>

            <button
              onClick={handleSave}
              disabled={!content.trim()}
              className="w-full py-2 md:py-3 text-sm md:text-base bg-cyber-green/20 border border-cyber-green/40 rounded-lg text-cyber-green hover:bg-cyber-green/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed btn-bounce"
            >
              {editingId ? '更新记录' : '添加记录'}
            </button>
          </GlassCard>
        </div>

        {/* 右侧：历史记录 */}
        <div className="lg:col-span-2">
          <GlassCard>
            <h3 className="text-base md:text-lg font-bold text-cyber-green mb-3 md:mb-4 flex items-center justify-between">
              <span>历史记录 ({records.length}条)</span>
              <span className="text-xs text-white/50 font-normal">共 {Object.keys(groupedByDate).length} 天</span>
            </h3>

            {records.length === 0 ? (
              <div className="text-center py-12 text-white/40">
                <p>还没有记录，开始记录你的小确幸吧！</p>
              </div>
            ) : (
              <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2">
                {Object.entries(groupedByDate)
                  .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
                  .map(([date, dayRecords]) => (
                    <div key={date}>
                      <h4 className="text-sm font-bold text-white/70 mb-3 pb-2 border-b border-white/10">
                        {date}
                      </h4>
                      <div className="space-y-3">
                        {dayRecords.map((record) => (
                          <motion.div
                            key={record.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-3 md:p-4 bg-cyber-green/5 border border-cyber-green/20 rounded-lg group relative"
                          >
                            <p className="text-white text-sm whitespace-pre-wrap">{record.content}</p>
                            <div className="absolute top-2 right-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => handleDelete(record.id)}
                                className="px-2 py-1 text-xs text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded"
                              >
                                删除
                              </button>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
