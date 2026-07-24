import { useState } from 'react';

interface InfoFormProps {
  onSubmit: (data: { gender: string; age: number; stylePreference: string[]; description: string }) => void;
  isLoading: boolean;
}

const styleOptions = [
  { label: '简约', icon: '🎯' },
  { label: '时尚', icon: '✨' },
  { label: '优雅', icon: '🌸' },
  { label: '运动', icon: '⚡' },
];

export default function InfoForm({ onSubmit, isLoading }: InfoFormProps) {
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [description, setDescription] = useState('');

  const toggleStyle = (style: string) => {
    setSelectedStyles(prev =>
      prev.includes(style) ? prev.filter(s => s !== style) : [...prev, style]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gender || !age) return;
    onSubmit({
      gender,
      age: parseInt(age),
      stylePreference: selectedStyles,
      description,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 性别选择 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">性别</label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: 'male', label: '男生', icon: '👨' },
            { value: 'female', label: '女生', icon: '👩' },
          ].map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => setGender(option.value)}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 transition-all duration-200
                ${gender === option.value
                  ? 'border-purple-400 bg-purple-50 text-purple-700 shadow-sm'
                  : 'border-gray-200 bg-white/60 text-gray-600 hover:border-gray-300'
                }
              `}
            >
              <span className="text-xl">{option.icon}</span>
              <span className="font-medium">{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 年龄 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">年龄</label>
        <input
          type="number"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          placeholder="请输入你的年龄"
          min="10"
          max="100"
          className="input-field"
          required
        />
      </div>

      {/* 风格偏好 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">风格偏好（可多选）</label>
        <div className="grid grid-cols-2 gap-3">
          {styleOptions.map(option => (
            <button
              key={option.label}
              type="button"
              onClick={() => toggleStyle(option.label)}
              className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 transition-all duration-200
                ${selectedStyles.includes(option.label)
                  ? 'border-purple-400 bg-purple-50 text-purple-700 shadow-sm'
                  : 'border-gray-200 bg-white/60 text-gray-600 hover:border-gray-300'
                }
              `}
            >
              <span className="text-lg">{option.icon}</span>
              <span className="font-medium">{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 额外描述 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">补充描述（选填）</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="例如：我平时上班穿得比较正式，周末喜欢休闲风..."
          rows={3}
          className="input-field resize-none"
        />
      </div>

      {/* 提交按钮 */}
      <button
        type="submit"
        disabled={!gender || !age || isLoading}
        className="btn-primary w-full text-lg"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            AI 正在分析中...
          </span>
        ) : (
          '生成形象报告'
        )}
      </button>
    </form>
  );
}
