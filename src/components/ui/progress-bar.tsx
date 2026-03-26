import { cn } from "@/lib/utils"

interface ProgressBarProps {
  value: number
  max?: number
  color?: 'amber' | 'success' | 'info' | 'warning'
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  animated?: boolean
  className?: string
}

const colorMap = {
  amber: 'from-amber to-amber-glow',
  success: 'from-success to-emerald-400',
  info: 'from-info to-blue-400',
  warning: 'from-warning to-orange-400',
}

const sizeMap = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
}

export function ProgressBar({
  value,
  max = 100,
  color = 'amber',
  size = 'md',
  showLabel = false,
  animated = true,
  className,
}: ProgressBarProps) {
  const percentage = Math.min(Math.round((value / max) * 100), 100)

  return (
    <div className={cn("w-full flex items-center gap-3", className)}>
      <div className={cn("progress-bar flex-1", sizeMap[size])}>
        <div
          className={cn(
            "progress-bar-fill bg-gradient-to-r",
            colorMap[color],
            animated && "animate-progress-fill"
          )}
          style={{ width: `${percentage}%`, '--progress-value': `${percentage}%` } as React.CSSProperties}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-muted-foreground tabular-nums w-10 text-right">
          {percentage}%
        </span>
      )}
    </div>
  )
}
