import { z } from "zod"
import { dateKeySchema, isoDateTimeSchema, lenientArray, timeSchema } from "@/lib/schema"
import { isDateKey, isTimeValue } from "@/lib/date"

export const TITLE_MAX = 80
export const DESCRIPTION_MAX = 400

export const CATEGORY_IDS = ["personal", "work", "study", "health", "home", "errands"] as const
export const PRIORITY_IDS = ["low", "medium", "high"] as const

export const categorySchema = z.enum(CATEGORY_IDS)
export const prioritySchema = z.enum(PRIORITY_IDS)

const titleSchema = z
  .string()
  .trim()
  .min(1, "Give your task a name.")
  .max(TITLE_MAX, `Keep it under ${TITLE_MAX} characters.`)

/** What a user supplies when creating / editing a task (also the future API payload). */
export const taskInputSchema = z
  .object({
    title: titleSchema,
    description: z.string().trim().max(DESCRIPTION_MAX, `Max ${DESCRIPTION_MAX} characters.`),
    category: categorySchema,
    priority: prioritySchema,
    dueDate: dateKeySchema.nullable(),
    dueTime: timeSchema.nullable(),
  })
  .transform((t) => ({ ...t, dueTime: t.dueDate ? t.dueTime : null }))

/** A stored task. */
export const taskSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(TITLE_MAX * 2),
  description: z.string().catch(""),
  category: categorySchema.catch("personal"),
  priority: prioritySchema.catch("medium"),
  dueDate: dateKeySchema.nullable().catch(null),
  dueTime: timeSchema.nullable().catch(null),
  completed: z.boolean(),
  completedAt: isoDateTimeSchema.nullable().catch(null),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
})

/** Persisted slice: invalid tasks are dropped instead of wiping the whole list. */
export const persistedTasksSchema = z.object({ tasks: lenientArray(taskSchema) })

/* ------------------------------------------------------------------
 * Form schemas (React Hook Form works with strings; "" means "not set")
 * ------------------------------------------------------------------ */

export const taskFormSchema = z
  .object({
    title: titleSchema,
    description: z.string().trim().max(DESCRIPTION_MAX, `Max ${DESCRIPTION_MAX} characters.`),
    category: categorySchema,
    priority: prioritySchema,
    dueDate: z.string().refine((v) => v === "" || isDateKey(v), "That date doesn't look right."),
    dueTime: z.string().refine((v) => v === "" || isTimeValue(v), "That time doesn't look right."),
  })
  .refine((v) => v.dueTime === "" || v.dueDate !== "", {
    path: ["dueTime"],
    message: "Pick a date to go with the time.",
  })

export type TaskFormValues = z.input<typeof taskFormSchema>

export const quickAddSchema = z.object({ title: titleSchema })
export type QuickAddValues = z.input<typeof quickAddSchema>
