import { FacialAnalysis } from '../../types';

interface Props {
  data: FacialAnalysis;
}

export default function FacialAnalysisSection({ data }: Props) {
  const maxScore = 10;

  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-lg">
          🔍
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">面部分析</h2>
          <p className="text-sm text-gray-500">基于面部特征的详细分析</p>
        </div>
      </div>

      {/* 脸型 */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-5 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-600">检测脸型</span>
          <span className="text-lg font-bold text-purple-700">{data.faceShape}</span>
        </div>
        <p className="text-sm text-gray-600">{data.faceShapeDesc}</p>
      </div>

      {/* 五官评分 */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">五官评分</h3>
        <div className="space-y-4">
          {data.features.map((feature) => (
            <div key={feature.name}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-gray-700">{feature.name}</span>
                <span className="text-sm font-bold text-purple-600">{feature.score.toFixed(1)}</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400 transition-all duration-1000"
                  style={{ width: `${(feature.score / maxScore) * 100}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">{feature.comment}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 皮肤状态 */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-5 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-600">皮肤状态</span>
          <span className="text-lg font-bold text-blue-700">{data.skinScore.toFixed(1)} / 10</span>
        </div>
        <p className="text-sm text-gray-600">{data.skinComment}</p>
      </div>

      {/* 面部综合评分 */}
      <div className="flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-2">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#f3e8ff" strokeWidth="8" />
              <circle
                cx="50" cy="50" r="42" fill="none" stroke="url(#facialGrad)" strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(data.overallScore / maxScore) * 264} 264`}
              />
              <defs>
                <linearGradient id="facialGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-purple-700">{data.overallScore.toFixed(1)}</span>
            </div>
          </div>
          <p className="text-sm text-gray-500">面部综合评分</p>
        </div>
      </div>
    </div>
  );
}
