import { cn } from "@/lib/utils"

interface PixelProgressProps {
  value: number
  /** Tailwind background class for the fill. */
  fill?: string
  className?: string
  size?: "sm" | "md" | "lg"
  label?: string
}

const HEIGHT = { sm: "h-3", md: "h-5", lg: "h-7" }

/** A chunky, segmented progress bar. Width animates when the value changes. */
export function PixelProgress({ value, fill = "bg-pink-500", className, size = "md", label }: PixelProgressProps) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      aria-label={label}
      className={cn(
        "relative w-full overflow-hidden rounded-md border-2 border-ink bg-muted",
        HEIGHT[size],
        className
      )}
    >
      <div
        className={cn("h-full transition-[width] duration-700 ease-[cubic-bezier(0.34,1.3,0.64,1)]", fill)}
        style={{ width: `${pct}%` }}
      >
        {/* glossy top highlight */}
        <div className="h-1/3 w-full bg-white/40" />
      </div>
      {/* pixel segment dividers */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent 0 10px, color-mix(in oklab, var(--ink) 18%, transparent) 10px 12px)",
        }}
      />
    </div>
  )
}
