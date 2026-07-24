import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReport } from '../store/useReportStore';
import FacialAnalysisSection from '../components/sections/FacialAnalysis';
import OutfitAdviceSection from '../components/sections/OutfitAdvice';
import HairstyleRecommendSection from '../components/sections/HairstyleRecommend';
import OverallScoreSection from '../components/sections/OverallScore';

export default function Report() {
  const { report } = useReport();
  const navigate = useNavigate();

  useEffect(() => {
    if (!report) {
      navigate('/');
    }
  }, [report, navigate]);

  if (!report) return null;

  const createdDate = new Date(report.createdAt);
  const dateStr = `${createdDate.getFullYear()}年${createdDate.getMonth() + 1}月${createdDate.getDate()}日`;

  return (
    <div className="min-h-screen py-8 px-4">
      {/* Header */}
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-purple-600 transition-colors mb-6"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            返回首页
          </button>

          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent mb-3">
            形象管理报告
          </h1>
          <p className="text-gray-500 text-sm">
            报告生成时间：{dateStr} | 报告编号：{report.id.slice(0, 8).toUpperCase()}
          </p>
        </div>

        {/* 上传的图片预览 */}
        {report.imageUrl && (
          <div className="flex justify-center mb-10">
            <div className="glass-card p-3 inline-block">
              <img
                src={report.imageUrl}
                alt="上传照片"
                className="w-32 h-32 md:w-40 md:h-40 object-cover rounded-xl"
              />
            </div>
          </div>
        )}

        {/* 报告内容 */}
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <FacialAnalysisSection data={report.facialAnalysis} />
          <OutfitAdviceSection data={report.outfitAdvice} />
          <HairstyleRecommendSection data={report.hairstyleRecommend} />
          <OverallScoreSection data={report.overallScore} />
        </div>

        {/* Footer */}
        <div className="text-center pb-8">
          <div className="glass-card inline-block px-8 py-4">
            <p className="text-sm text-gray-500 mb-3">
              本报告由 AI 智能分析引擎生成，仅供参考
            </p>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="btn-primary text-sm py-2 px-6"
              >
                重新生成
              </button>
              <button
                onClick={() => window.print()}
                className="btn-secondary text-sm"
              >
                打印报告
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
