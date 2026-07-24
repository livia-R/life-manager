import { OverallScore } from '../../types';

interface Props {
  data: OverallScore;
}

export default function OverallScoreSection({ data }: Props) {
  const getGrade = (score: number) => {
    if (score >= 9) return { grade: 'S', color: 'from-yellow-400 to-orange-500', text: '出类拔萃' };
    if (score >= 8.5) return { grade: 'A', color: 'from-purple-400 to-pink-500', text: '非常优秀' };
    if (score >= 8) return { grade: 'B+', color: 'from-blue-400 to-cyan-500', text: '表现良好' };
    return { grade: 'B', color: 'from-green-400 to-emerald-500', text: '潜力无限' };
  };

  const { grade, color, text } = getGrade(data.total);

  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-white text-lg">
          ⭐
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">综合评分</h2>
          <p className="text-sm text-gray-500">多维度形象评估与改善建议</p>
        </div>
      </div>

      {/* 总分展示 */}
      <div className="flex flex-col items-center mb-8">
        <div className="relative w-36 h-36 mb-4">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="#fef3c7" strokeWidth="6" />
            <circle
              cx="50" cy="50" r="42" fill="none" stroke="url(#overallGrad)" strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${(data.total / 10) * 264} 264`}
            />
            <defs>
              <linearGradient id="overallGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#ef4444" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-black bg-gradient-to-r ${color} bg-clip-text text-transparent`}>
              {grade}
            </span>
            <span className="text-lg font-bold text-gray-800">{data.total.toFixed(1)}</span>
          </div>
        </div>
        <span className={`inline-flex items-center px-4 py-1.5 rounded-full bg-gradient-to-r ${color} text-white text-sm font-medium`}>
          {text}
        </span>
      </div>

      {/* 各维度评分 */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">维度评分</h3>
        <div className="space-y-4">
          {data.dimensions.map((dim) => (
            <div key={dim.name}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-gray-700">{dim.name}</span>
                <span className="text-sm font-bold text-orange-600">{dim.score.toFixed(1)}</span>
              </div>
              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 transition-all duration-1000"
                  style={{ width: `${(dim.score / 10) * 100}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">{dim.comment}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 改善建议 */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">改善建议</h3>
        <div className="space-y-2">
          {data.suggestions.map((suggestion, idx) => (
            <div key={idx} className="flex items-start gap-3 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-orange-100 text-orange-600 text-xs font-bold flex-shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <p className="text-sm text-gray-700">{suggestion}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
