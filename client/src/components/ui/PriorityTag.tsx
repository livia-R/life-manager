const priorityMap = {
  1: { label: '紧急', color: 'bg-red-500/20 text-red-300 border-red-500/30' },
  2: { label: '重要', color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
  3: { label: '普通', color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  4: { label: '低', color: 'bg-gray-500/20 text-gray-300 border-gray-500/30' },
};

interface PriorityTagProps {
  priority: 1 | 2 | 3 | 4;
}

export default function PriorityTag({ priority }: PriorityTagProps) {
  const config = priorityMap[priority];
  return (
    <span className={`px-2 py-0.5 rounded text-xs border ${config.color}`}>
      {config.label}
    </span>
  );
}
