interface LevelBadgeProps {
  level: number;
}

export default function LevelBadge({ level }: LevelBadgeProps) {
  return (
    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-cyber-magenta/20 border border-cyber-magenta/40 shadow-[0_0_15px_rgba(255,0,255,0.3)]">
      <span className="text-cyber-magenta text-sm font-bold">Lv.{level}</span>
    </div>
  );
}
