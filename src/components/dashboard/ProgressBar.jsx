export default function ProgressBar({ value, label = 'Tasks completed', className = '' }) {
  const percent = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${percent}% complete`}
      className={`h-2 w-full overflow-hidden rounded-full bg-cream-100/12 ${className}`}
    >
      <div
        className="h-full rounded-full bg-linear-to-r from-forest-300 to-cream-200 transition-[width] duration-700 ease-out"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
