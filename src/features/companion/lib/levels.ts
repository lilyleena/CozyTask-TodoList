import type { Priority } from "@/features/tasks/types"

export const XP_PER_PRIORITY: Record<Priority, number> = { low: 10, medium: 15, high: 25 }
export const DAILY_GOAL_BONUS = 50
export const TREAT_XP = 5

/** XP required to go from `level` to `level + 1`. Gentle linear curve. */
export const xpToNext = (level: number) => 100 + (level - 1) * 50

export function levelFromXp(totalXp: number) {
  let level = 1
  let remaining = Math.max(0, Math.floor(totalXp))
  while (remaining >= xpToNext(level)) {
    remaining -= xpToNext(level)
    level += 1
  }
  const needed = xpToNext(level)
  return { level, current: remaining, needed, percent: Math.round((remaining / needed) * 100) }
}

export const focusXp = (minutes: number) => Math.max(1, Math.round(minutes))

export interface Unlockable {
  id: "bow" | "flower" | "scarf" | "crown"
  label: string
  level: number
}

/** Cosmetic accessories the companion earns by leveling up. */
export const UNLOCKABLES: Unlockable[] = [
  { id: "bow", label: "Ribbon bow", level: 2 },
  { id: "flower", label: "Daisy clip", level: 3 },
  { id: "scarf", label: "Cozy scarf", level: 4 },
  { id: "crown", label: "Tiny crown", level: 6 },
]

export const unlockedAt = (level: number) => UNLOCKABLES.filter((u) => u.level <= level)
