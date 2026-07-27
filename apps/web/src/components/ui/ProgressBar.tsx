interface ProgressBarProps {
  value: number;
  label?: string;
  showPercent?: boolean;
  className?: string;
}

export default function ProgressBar({ value, label, showPercent = true, className }: ProgressBarProps) {
  return (
    <div className={['space-y-1', className].filter(Boolean).join(' ')}>
      {(label || showPercent) && (
        <div className="flex justify-between text-sm text-gray-600">
          {label && <span>{label}</span>}
          {showPercent && <span>{value}%</span>}
        </div>
      )}
      <div className="h-2 w-full rounded-full bg-gray-200">
        <div
          className="h-2 rounded-full bg-primary-600 transition-all duration-300"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  );
}
