"use client"

import { useMemo } from "react"
import { getDayOfYear } from "date-fns"
import { toDateKey } from "@/lib/date"
import { useNow } from "@/hooks/use-now"
import { useTaskStore } from "@/features/tasks/store"
import { isOverdue, progressOf, todaysTasks } from "@/features/tasks/selectors"
import { useFocusStore } from "@/features/focus/store"
import { useCompanionStore } from "./store"
import { levelFromXp, unlockedAt } from "./lib/levels"
import { moodFor, moodLine } from "./lib/mood"

/** Everything the UI needs about "today", recomputed each minute. */
export function useToday() {
  const now = useNow(60_000)
  const tasks = useTaskStore((s) => s.tasks)
  const history = useFocusStore((s) => s.history)

  return useMemo(() => {
    const date = new Date(now)
    const today = toDateKey(date)
    const list = todaysTasks(tasks, today)
    const progress = progressOf(list)
    const overdue = tasks.filter((t) => isOverdue(t, date)).length
    const focusMinutesToday = history
      .filter((h) => h.mode === "focus" && toDateKey(new Date(h.completedAt)) === today)
      .reduce((sum, h) => sum + h.minutes, 0)
    return { date, today, list, progress, overdue, focusMinutesToday }
  }, [now, tasks, history])
}

export function useCompanion() {
  const { progress, overdue, focusMinutesToday, date } = useToday()
  const xp = useCompanionStore((s) => s.xp)
  const name = useCompanionStore((s) => s.name)
  const level = levelFromXp(xp)
  const mood = moodFor({ todayTotal: progress.total, todayDone: progress.done, overdue, focusMinutesToday })
  return {
    name,
    xp,
    ...level,
    mood,
    line: moodLine(mood, getDayOfYear(date)),
    accessories: unlockedAt(level.level).map((u) => u.id),
  }
}
