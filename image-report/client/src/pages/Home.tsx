import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ImageUploader from '../components/ImageUploader';
import InfoForm from '../components/InfoForm';
import { generateReport } from '../api/report.api';
import { setReport } from '../store/useReportStore';

export default function Home() {
  const [image, setImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (formData: { gender: string; age: number; stylePreference: string[]; description: string }) => {
    if (!image) {
      setError('请先上传一张照片');
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      const report = await generateReport({
        image,
        ...formData,
      });
      setReport(report);
      navigate('/report');
    } catch (err: any) {
      setError(err.response?.data?.error || '生成报告失败，请稍后重试');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4">
      {/* Header */}
      <div className="max-w-4xl mx-auto text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-white/60 backdrop-blur-sm px-4 py-2 rounded-full text-sm text-purple-600 mb-6">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          AI 智能分析引擎已就绪
        </div>
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent mb-4">
          形象管理报告
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          上传一张照片，AI 将从面部分析、穿搭建议、发型推荐等多维度为你生成专属形象管理报告
        </p>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Left - Image Upload */}
          <div className="section-card">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600 text-sm font-bold">1</span>
              上传照片
            </h2>
            <ImageUploader onImageSelect={setImage} selectedImage={image} />
            {image && (
              <p className="mt-3 text-sm text-green-600 flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                已选择: {image.name}
              </p>
            )}
          </div>

          {/* Right - Info Form */}
          <div className="section-card">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-pink-100 flex items-center justify-center text-pink-600 text-sm font-bold">2</span>
              填写信息
            </h2>
            <InfoForm onSubmit={handleSubmit} isLoading={isLoading} />
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-6 max-w-md mx-auto bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-center text-sm">
            {error}
          </div>
        )}

        {/* Features */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: '🔍', title: '面部分析', desc: '脸型/五官/肤质' },
            { icon: '👔', title: '穿搭建议', desc: '风格/色彩/单品' },
            { icon: '💇', title: '发型推荐', desc: '发型/发色' },
            { icon: '⭐', title: '综合评分', desc: '多维度评估' },
          ].map(feature => (
            <div key={feature.title} className="glass-card p-4 text-center hover:scale-105 transition-transform duration-200">
              <div className="text-3xl mb-2">{feature.icon}</div>
              <h3 className="font-semibold text-gray-800 text-sm">{feature.title}</h3>
              <p className="text-xs text-gray-500 mt-1">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
