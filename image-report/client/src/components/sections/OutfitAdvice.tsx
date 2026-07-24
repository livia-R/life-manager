import { OutfitAdvice } from '../../types';

interface Props {
  data: OutfitAdvice;
}

export default function OutfitAdviceSection({ data }: Props) {
  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-orange-400 flex items-center justify-center text-white text-lg">
          👔
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-800">穿搭建议</h2>
          <p className="text-sm text-gray-500">为你量身定制的穿搭方案</p>
        </div>
      </div>

      {/* 适合风格 */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">推荐风格</h3>
        <div className="grid gap-3">
          {data.styleTypes.map((style) => (
            <div key={style.name} className="flex items-center gap-4 bg-gradient-to-r from-pink-50 to-orange-50 rounded-xl p-4">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800">{style.name}</h4>
                <p className="text-sm text-gray-600 mt-0.5">{style.desc}</p>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-pink-600">{style.matchScore.toFixed(0)}%</div>
                <div className="text-xs text-gray-500">匹配度</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 推荐色彩 */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">推荐色彩搭配</h3>
        <div className="flex gap-3 flex-wrap">
          {data.colorPalette.map((color) => (
            <div key={color.name} className="flex flex-col items-center gap-1.5">
              <div
                className="w-14 h-14 rounded-xl shadow-md border border-white/60"
                style={{ backgroundColor: color.hex }}
              />
              <span className="text-xs text-gray-600 font-medium">{color.name}</span>
              <span className="text-[10px] text-gray-400">{color.hex}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 推荐单品 */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">推荐单品</h3>
        <div className="grid gap-2">
          {data.items.map((item, idx) => (
            <div key={idx} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-pink-100 text-pink-600 text-xs font-bold flex-shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-800 text-sm">{item.name}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">{item.category}</span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{item.reason}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
