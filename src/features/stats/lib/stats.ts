import { addDays, getDay, startOfWeek, subDays } from "date-fns"
import { shiftDateKey, toDateKey, type DateKey } from "@/lib/date"
import { completedDayKey } from "@/features/tasks/selectors"
import type { CategoryId, Task } from "@/features/tasks/types"
import type { FocusSession } from "@/features/focus/store"

export function completionsByDay(tasks: Task[]) {
  const map = new Map<DateKey, number>()
  for (const t of tasks) {
    if (!t.completed) continue
    const key = completedDayKey(t)
    if (key) map.set(key, (map.get(key) ?? 0) + 1)
  }
  return map
}

export function lastNDays(byDay: Map<DateKey, number>, n: number, today: Date) {
  return Array.from({ length: n }, (_, i) => {
    const date = subDays(today, n - 1 - i)
    const key = toDateKey(date)
    return { key, date, count: byDay.get(key) ?? 0 }
  })
}

/** Current streak counts back from today — or from yesterday if today has no completions yet. */
export function streaks(byDay: Map<DateKey, number>, today: DateKey) {
  let cursor = byDay.get(today) ? today : shiftDateKey(today, -1)
  let current = 0
  while (byDay.get(cursor)) {
    current++
    cursor = shiftDateKey(cursor, -1)
  }

  const keys = [...byDay.keys()].filter((k) => (byDay.get(k) ?? 0) > 0).sort()
  let best = 0
  let run = 0
  let prev: DateKey | null = null
  for (const k of keys) {
    run = prev && shiftDateKey(prev, 1) === k ? run + 1 : 1
    best = Math.max(best, run)
    prev = k
  }
  return { current, best: Math.max(best, current) }
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

export function mostProductiveWeekday(tasks: Task[]) {
  const counts = new Array(7).fill(0) as number[]
  for (const t of tasks) if (t.completed && t.completedAt) counts[getDay(new Date(t.completedAt))]++
  const max = Math.max(...counts)
  if (max === 0) return null
  const index = counts.indexOf(max)
  return { day: WEEKDAYS[index], count: max }
}

export function categoryBreakdown(tasks: Task[]) {
  const counts: Partial<Record<CategoryId, number>> = {}
  for (const t of tasks) if (t.completed) counts[t.category] = (counts[t.category] ?? 0) + 1
  return counts
}

/** Weeks × 7 grid ending with the current week. */
export function heatmapWeeks(byDay: Map<DateKey, number>, today: Date, weeks: number, weekStartsOn: 0 | 1 = 1) {
  const start = startOfWeek(subDays(today, (weeks - 1) * 7), { weekStartsOn })
  const todayKeyStr = toDateKey(today)
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const date = addDays(start, w * 7 + d)
      const key = toDateKey(date)
      return { key, date, count: byDay.get(key) ?? 0, future: key > todayKeyStr }
    })
  )
}

export function focusMinutesSince(history: FocusSession[], since: Date) {
  return history
    .filter((h) => h.mode === "focus" && new Date(h.completedAt) >= since)
    .reduce((sum, h) => sum + h.minutes, 0)
}
