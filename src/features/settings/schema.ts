import { z } from "zod"
import { categorySchema, prioritySchema } from "@/features/tasks/schema"
import { companionNameSchema, dailyGoalSchema } from "@/features/companion/schema"

export const USER_NAME_MAX = 24

export const userNameSchema = z.string().trim().max(USER_NAME_MAX, `Keep it under ${USER_NAME_MAX} characters.`)

export const weekStartSchema = z.union([z.literal(0), z.literal(1)])

export const persistedSettingsSchema = z.object({
  userName: userNameSchema.catch(""),
  weekStartsOn: weekStartSchema.catch(1),
  soundEnabled: z.boolean().catch(true),
  defaultCategory: categorySchema.catch("personal"),
  defaultPriority: prioritySchema.catch("medium"),
  onboarded: z.boolean().catch(false),
})

/* ----- forms ----- */

export const profileFormSchema = z.object({
  userName: userNameSchema,
  companionName: companionNameSchema,
})
export type ProfileFormValues = z.input<typeof profileFormSchema>

export const welcomeFormSchema = z.object({
  userName: userNameSchema,
  companionName: companionNameSchema,
  dailyGoal: dailyGoalSchema,
  starterTasks: z.boolean(),
})
export type WelcomeFormValues = z.input<typeof welcomeFormSchema>
