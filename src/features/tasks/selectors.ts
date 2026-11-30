import { toDateKey, type DateKey } from "@/lib/date"
import { PRIORITY_MAP } from "./constants"
import type { Task, TaskQuery } from "./types"

/** Comparable deadline string; tasks without a time sort to the end of their day. */
const deadlineOf = (t: Task) => (t.dueDate ? `${t.dueDate}T${t.dueTime ?? "23:59"}` : null)

export const completedDayKey = (t: Task): DateKey | null =>
  t.completedAt ? toDateKey(new Date(t.completedAt)) : null

export function isOverdue(task: Task, now: Date = new Date()) {
  if (task.completed || !task.dueDate) return false
  const today = toDateKey(now)
  if (task.dueDate < today) return true
  if (task.dueDate === today && task.dueTime) {
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
    return task.dueTime < hhmm
  }
  return false
}

export function compareByDeadline(a: Task, b: Task) {
  const da = deadlineOf(a)
  const db = deadlineOf(b)
  if (da && db) return da.localeCompare(db)
  if (da) return -1
  if (db) return 1
  return b.createdAt.localeCompare(a.createdAt)
}

export function compareByPriority(a: Task, b: Task) {
  const diff = PRIORITY_MAP[b.priority].weight - PRIORITY_MAP[a.priority].weight
  return diff !== 0 ? diff : compareByDeadline(a, b)
}

const SORTERS = {
  deadline: compareByDeadline,
  priority: compareByPriority,
  created: (a: Task, b: Task) => b.createdAt.localeCompare(a.createdAt),
}

/** Search, filter and sort. Completed tasks always sink below active ones. */
export function queryTasks(tasks: Task[], q: TaskQuery) {
  const needle = q.search.trim().toLowerCase()
  return tasks
    .filter((t) => {
      if (q.status === "active" && t.completed) return false
      if (q.status === "completed" && !t.completed) return false
      if (q.category !== "all" && t.category !== q.category) return false
      if (q.priority !== "all" && t.priority !== q.priority) return false
      if (needle && !`${t.title} ${t.description}`.toLowerCase().includes(needle)) return false
      return true
    })
    .sort((a, b) => Number(a.completed) - Number(b.completed) || SORTERS[q.sort](a, b))
}

/**
 * "Today's plate": everything due today, plus overdue work that's still open
 * or got finished today. This is what the daily progress bar measures.
 */
export function todaysTasks(tasks: Task[], today: DateKey) {
  return tasks
    .filter((t) => {
      if (!t.dueDate) return false
      if (t.dueDate === today) return true
      if (t.dueDate < today) return !t.completed || completedDayKey(t) === today
      return false
    })
    .sort((a, b) => Number(a.completed) - Number(b.completed) || compareByDeadline(a, b))
}

export function upcomingTasks(tasks: Task[], today: DateKey, limit = 5) {
  return tasks
    .filter((t) => !t.completed && t.dueDate !== null && t.dueDate > today)
    .sort(compareByDeadline)
    .slice(0, limit)
}

export function tasksOnDay(tasks: Task[], day: DateKey) {
  return tasks
    .filter((t) => t.dueDate === day)
    .sort((a, b) => Number(a.completed) - Number(b.completed) || compareByDeadline(a, b))
}

export function completedOn(tasks: Task[], day: DateKey) {
  return tasks.filter((t) => t.completed && completedDayKey(t) === day).length
}

export function progressOf(list: Task[]) {
  const total = list.length
  const done = list.filter((t) => t.completed).length
  return { total, done, percent: total === 0 ? 0 : Math.round((done / total) * 100) }
}
