import { cn } from "cn"

export function ProgressBar({
  value,
  max,
  className,
  barClassName,
  label,
}: {
  value: number
  max: number
  className?: string
  barClassName?: string
  label?: string
}) {
  const percentage = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}
    >
      <div
        className={cn("h-full rounded-full bg-primary transition-[width] duration-500", barClassName)}
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}
