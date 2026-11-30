import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { PixelSprite } from "./pixel-sprite"
import { CAT_PALETTE, catGrid, SPROUT } from "./sprites"

interface EmptyStateProps {
  title: string
  message?: string
  art?: "sprout" | "cat"
  action?: ReactNode
  className?: string
  compact?: boolean
}

export function EmptyState({ title, message, art = "sprout", action, className, compact }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line bg-pink-50/50 text-center",
        compact ? "gap-2 px-4 py-6" : "gap-3 px-6 py-10",
        className
      )}
    >
      {art === "sprout" ? (
        <PixelSprite grid={SPROUT.grid} palette={SPROUT.palette} className={cn("animate-bob", compact ? "h-10" : "h-14")} />
      ) : (
        <div className="relative">
          <PixelSprite grid={catGrid("sleepy")} palette={CAT_PALETTE} className={compact ? "h-12" : "h-16"} />
          <span className="font-pixel absolute -top-1 -right-3 text-xs text-ink-soft [animation:zzz_2s_ease-out_infinite]">
            z
          </span>
        </div>
      )}
      <div className="space-y-1">
        <p className="font-pixel text-base text-ink">{title}</p>
        {message && <p className="max-w-xs text-sm text-ink-soft">{message}</p>}
      </div>
      {action}
    </div>
  )
}
