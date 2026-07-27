interface LevelBadgeProps {
  level: number;
}

export default function LevelBadge({ level }: LevelBadgeProps) {
  return (
    <div className="flex items-center gap-1.5 md:gap-2 px-2 md:px-3 py-0.5 md:py-1 rounded-full bg-cyber-magenta/20 border border-cyber-magenta/40 shadow-[0_0_15px_rgba(255,0,255,0.3)]">
      <span className="text-cyber-magenta text-xs md:text-sm font-bold">Lv.{level}</span>
    </div>
  );
}
