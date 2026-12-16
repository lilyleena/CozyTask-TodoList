import { z } from "zod"
import { isoDateTimeSchema, lenientArray } from "@/lib/schema"

export const TIMER_MODES = ["focus", "short", "long"] as const
export const timerModeSchema = z.enum(TIMER_MODES)

export const SETTING_LIMITS = {
  focus: [1, 90],
  short: [1, 30],
  long: [1, 60],
  longEvery: [2, 8],
} as const

const minutes = (key: keyof typeof SETTING_LIMITS, fallback: number) =>
  z.number().int().min(SETTING_LIMITS[key][0]).max(SETTING_LIMITS[key][1]).catch(fallback)

export const timerSettingsSchema = z.object({
  focus: minutes("focus", 25),
  short: minutes("short", 5),
  long: minutes("long", 15),
  longEvery: minutes("longEvery", 4),
})

export const focusSessionSchema = z.object({
  id: z.string().min(1),
  mode: timerModeSchema,
  minutes: z.number().positive(),
  completedAt: isoDateTimeSchema,
})

export const persistedFocusSchema = z.object({
  settings: timerSettingsSchema.catch({ focus: 25, short: 5, long: 15, longEvery: 4 }),
  mode: timerModeSchema.catch("focus"),
  status: z.enum(["idle", "running", "paused"]).catch("idle"),
  endsAt: z.number().nullable().catch(null),
  remainingMs: z.number().min(0).catch(25 * 60_000),
  cycleCount: z.number().int().min(0).catch(0),
  history: lenientArray(focusSessionSchema),
  blockSites: z.boolean().catch(true),
})
