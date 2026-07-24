import { HairstyleRecommend } from '../../types';

interface Props {
  data: HairstyleRecommend;
}

export default function HairstyleRecommendSection({ data }: Props) {
  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-lg">
          💇
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">发型推荐</h2>
          <p className="text-sm text-gray-500">根据你的脸型定制发型方案</p>
        </div>
      </div>

      {/* 脸型匹配 */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4 mb-6">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">匹配脸型：</span>
          <span className="font-bold text-blue-700">{data.faceShapeMatch}</span>
        </div>
      </div>

      {/* 推荐发型 */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">推荐发型</h3>
        <div className="grid gap-3">
          {data.hairstyles.map((hairstyle, idx) => (
            <div key={idx} className="bg-white/80 border border-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-2">
                <h4 className="font-semibold text-gray-800">{hairstyle.name}</h4>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-bold text-blue-600">{hairstyle.matchScore.toFixed(0)}%</span>
                  <span className="text-xs text-gray-400">匹配</span>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-3">{hairstyle.desc}</p>
              <div className="flex flex-wrap gap-1.5">
                {hairstyle.tags.map(tag => (
                  <span key={tag} className="text-xs px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 font-medium">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 推荐发色 */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">推荐发色</h3>
        <div className="grid gap-3">
          {data.hairColors.map((color) => (
            <div key={color.name} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
              <div
                className="w-12 h-12 rounded-full shadow-inner border-2 border-white"
                style={{ backgroundColor: color.hex }}
              />
              <div className="flex-1">
                <h4 className="font-medium text-gray-800 text-sm">{color.name}</h4>
                <p className="text-xs text-gray-500 mt-0.5">{color.reason}</p>
              </div>
              <span className="text-xs text-gray-400 font-mono">{color.hex}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
