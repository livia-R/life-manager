import { useEffect, useState } from 'react';
import GlassCard from '@/components/ui/GlassCard';
import { reportsApi } from '@/api/reports.api';
import type { YearlyReport } from '@/types';

export default function Report() {
  const [report, setReport] = useState<YearlyReport | null>(null);
  const [availability, setAvailability] = useState<{ available: boolean; days_until: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const year = new Date().getFullYear();

  useEffect(() => {
    reportsApi.checkAvailability().then(setAvailability).catch(console.error);
    reportsApi.get(year).then(setReport).catch(() => {});
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await reportsApi.generate(year, 'data_only');
      setReport(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!availability) return <div className="text-center text-primary-400">加载中...</div>;

  if (!availability.available) {
    return (
      <div className="space-y-6 animate-fade-in">
        <h1 className="text-xl md:text-2xl font-bold text-white">年度报告</h1>
        <GlassCard className="text-center py-8 md:py-12">
          <h2 className="text-lg md:text-xl font-bold text-white mb-2">年度报告尚未解锁</h2>
          <p className="text-primary-400">距离 {year} 年度报告解锁还有 <span className="text-accent-gold font-bold">{availability.days_until}</span> 天</p>
          <p className="text-sm text-primary-500 mt-2">每年 12 月 20 日后可以生成年度报告</p>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-2 md:gap-4">
        <h1 className="text-xl md:text-2xl font-bold text-white">{year} 年度报告</h1>
        {!report && (
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="px-3 md:px-6 py-1.5 md:py-2 text-sm md:text-base bg-accent-gold/20 border border-accent-gold/40 rounded-lg text-accent-gold hover:bg-accent-gold/30 btn-bounce disabled:opacity-50"
          >
            {loading ? '生成中...' : '生成我的年度报告'}
          </button>
        )}
      </div>

      {error && <GlassCard className="text-red-400">{error}</GlassCard>}

      {report && (
        <div className="space-y-6">
          {/* 数据看板 */}
          <GlassCard>
            <h2 className="text-lg md:text-xl font-bold text-accent-gold mb-3 md:mb-4">数据看板</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">{report.stats_snapshot.total_tasks}</div>
                <div className="text-xs md:text-sm text-primary-400">完成任务</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">{report.stats_snapshot.total_xp}</div>
                <div className="text-xs md:text-sm text-primary-400">获得经验</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-accent-gold">Lv.{report.stats_snapshot.level_end}</div>
                <div className="text-xs md:text-sm text-primary-400">最终等级</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">{report.stats_snapshot.wishes_fulfilled}</div>
                <div className="text-xs md:text-sm text-primary-400">实现愿望</div>
              </div>
            </div>
          </GlassCard>

          {/* 年度关键词 */}
          {report.report_data.keywords && (
            <GlassCard>
              <h2 className="text-lg md:text-xl font-bold text-accent-gold mb-3 md:mb-4">年度关键词</h2>
              <div className="flex flex-wrap gap-2 md:gap-3">
                {report.report_data.keywords.map((kw, i) => (
                  <span key={i} className="px-3 md:px-4 py-1.5 md:py-2 bg-primary-600/20 border border-primary-500/30 rounded-full text-primary-200 text-base md:text-lg">
                    {kw}
                  </span>
                ))}
              </div>
            </GlassCard>
          )}

          {/* 高光时刻 */}
          {report.report_data.highlights && (
            <GlassCard>
              <h2 className="text-lg md:text-xl font-bold text-accent-gold mb-3 md:mb-4">高光时刻</h2>
              <div className="space-y-2">
                {report.report_data.highlights.map((h, i) => (
                  <div key={i} className="flex items-center gap-2 text-primary-200">
                    <span className="text-accent-gold">#{i + 1}</span>
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* AI 寄语 */}
          {report.report_data.message && (
            <GlassCard>
              <h2 className="text-lg md:text-xl font-bold text-accent-gold mb-3 md:mb-4">年度寄语</h2>
              <p className="text-sm md:text-base text-primary-200 leading-relaxed whitespace-pre-wrap">{report.report_data.message}</p>
            </GlassCard>
          )}

          {/* 操作按钮 */}
          <div className="flex flex-wrap gap-2 md:gap-4 justify-center">
            <button className="px-4 md:px-6 py-1.5 md:py-2 text-sm md:text-base bg-primary-600/20 border border-primary-500/30 rounded-lg text-primary-200 hover:bg-primary-600/30 btn-bounce">
              下载为图片
            </button>
            <button
              onClick={() => {
                const text = `${year}年度报告：完成${report.stats_snapshot.total_tasks}个任务，获得${report.stats_snapshot.total_xp}XP，达到Lv.${report.stats_snapshot.level_end}！`;
                navigator.clipboard.writeText(text);
                alert('已复制到剪贴板！');
              }}
              className="px-4 md:px-6 py-1.5 md:py-2 text-sm md:text-base bg-primary-600/20 border border-primary-500/30 rounded-lg text-primary-200 hover:bg-primary-600/30 btn-bounce"
            >
              复制分享文案
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
