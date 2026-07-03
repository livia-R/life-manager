interface XPBarProps {
  xp: number;
  xpToNext: number;
}

export default function XPBar({ xp, xpToNext }: XPBarProps) {
  const percentage = Math.min((xp / xpToNext) * 100, 100);

  return (
    <div className="flex items-center gap-2">
      <div className="w-32 h-3 bg-bg-secondary rounded-full overflow-hidden border border-cyber-cyan/30 shadow-[0_0_10px_rgba(0,243,255,0.2)]">
        <div
          className="h-full bg-gradient-to-r from-cyber-cyan to-cyber-magenta transition-all duration-500 ease-out shadow-[0_0_10px_rgba(0,243,255,0.5)]"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-xs text-cyber-cyan/70">
        {xp}/{xpToNext} XP
      </span>
    </div>
  );
}
