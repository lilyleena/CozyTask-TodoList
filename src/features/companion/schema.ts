import { z } from "zod"
import { SPECIES_IDS } from "@/components/pixel/characters"
import { dateKeySchema } from "@/lib/schema"

export const COMPANION_NAME_MAX = 16

export const companionNameSchema = z
  .string()
  .trim()
  .min(1, "Your buddy needs a name!")
  .max(COMPANION_NAME_MAX, `Keep it under ${COMPANION_NAME_MAX} characters.`)

export const dailyGoalSchema = z.number().int().min(1).max(20)

const count = z.number().int().min(0).catch(0)

/** Every field falls back on its own, so one bad value never resets the rest. */
export const persistedCompanionSchema = z.object({
  name: companionNameSchema.catch("Mochi"),
  xp: count,
  dailyGoal: dailyGoalSchema.catch(3),
  awarded: z.record(z.string(), z.number().int().min(0)).catch({}),
  treats: z
    .object({ strawberry: count, cookie: count, onigiri: count })
    .catch({ strawberry: 0, cookie: 0, onigiri: 0 }),
  lastRewardDate: dateKeySchema.nullable().catch(null),
  rewardsClaimed: count,
  species: z.enum(SPECIES_IDS).catch("cat"),
  /** species -> chosen skin id, so each character remembers its own look. */
  skins: z.record(z.string(), z.string()).catch({}),
})

export const renameSchema = z.object({ name: companionNameSchema })
export type RenameValues = z.input<typeof renameSchema>
