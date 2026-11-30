"use client"

import Link from "next/link"
import { Pause, Play } from "lucide-react"
import { useNow } from "@/hooks/use-now"
import { cn } from "@/lib/utils"
import { formatClock } from "../format"
import { MODE_META, remainingOf, useFocusStore } from "../store"

/** Tiny live countdown shown in the navigation while a session is active. */
export function MiniTimer({ className, compact }: { className?: string; compact?: boolean }) {
  const s = useFocusStore()
  useNow(500, s.status === "running")
  if (s.status === "idle") return null

  const running = s.status === "running"
  return (
    <Link
      href="/focus"
      aria-label={`${MODE_META[s.mode].label} timer: ${formatClock(remainingOf(s))} ${running ? "remaining" : "paused"}`}
      className={cn(
        "flex items-center gap-2 rounded-xl border-2 border-ink px-2.5 py-1.5 text-sm font-bold shadow-[0_2px_0_0_var(--ink)] transition-transform hover:-translate-y-px",
        s.mode === "focus" ? "bg-coral-300/60" : "bg-sage-300",
        className
      )}
    >
      {running ? <Play className="size-3.5 fill-current" /> : <Pause className="size-3.5 fill-current" />}
      <span className="font-pixel tabular-nums">{formatClock(remainingOf(s))}</span>
      {!compact && <span className="text-xs text-ink-soft">{MODE_META[s.mode].short}</span>}
    </Link>
  )
}
