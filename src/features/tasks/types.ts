import type { z } from "zod"
import type { categorySchema, prioritySchema, taskInputSchema, taskSchema } from "./schema"

export type Priority = z.infer<typeof prioritySchema>
export type CategoryId = z.infer<typeof categorySchema>

/** Stored task. Dates are local "yyyy-MM-dd" keys, times are 24h "HH:mm". */
export type Task = z.infer<typeof taskSchema>

export type TaskInput = z.output<typeof taskInputSchema>

export type StatusFilter = "all" | "active" | "completed"
export type SortKey = "deadline" | "priority" | "created"

export interface TaskQuery {
  search: string
  status: StatusFilter
  category: CategoryId | "all"
  priority: Priority | "all"
  sort: SortKey
}
