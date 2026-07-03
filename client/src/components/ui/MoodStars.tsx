interface MoodStarsProps {
  value: number;
  onChange?: (value: number) => void;
  readonly?: boolean;
}

export default function MoodStars({ value, onChange, readonly = false }: MoodStarsProps) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(star)}
          className={`text-2xl transition-transform ${
            readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110 btn-bounce'
          }`}
        >
          {star <= value ? '⭐' : '☆'}
        </button>
      ))}
    </div>
  );
}
