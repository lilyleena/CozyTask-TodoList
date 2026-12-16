"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { validatedMerge } from "@/lib/schema"
import { persistStorage, storageKey } from "@/lib/storage"
import { COMPANION_NAME_MAX, persistedCompanionSchema } from "./schema"
import type { DateKey } from "@/lib/date"
import type { SpeciesId } from "@/components/pixel/characters"
import { DAILY_GOAL_BONUS, levelFromXp, TREAT_XP } from "./lib/levels"
import { randomTreat, type TreatId } from "./lib/treats"

export interface XpResult {
  gained: number
  level: number
  leveledUp: boolean
}

interface CompanionState {
  name: string
  xp: number
  dailyGoal: number
  /** taskId -> XP granted, so un-completing refunds exactly what was given. */
  awarded: Record<string, number>
  treats: Record<TreatId, number>
  lastRewardDate: DateKey | null
  rewardsClaimed: number
  species: SpeciesId
  /** species -> chosen skin id. */
  skins: Record<string, string>
  /** Bumped on interactions so the sprite can play a reaction. */
  lastReactionAt: number

  rename: (name: string) => void
  setSpecies: (species: SpeciesId) => void
  setSkin: (species: SpeciesId, skin: string) => void
  setDailyGoal: (goal: number) => void
  grantForTask: (taskId: string, xp: number) => XpResult
  revokeForTask: (taskId: string) => number
  grantXp: (xp: number) => XpResult
  /** Returns the treat won, or null if today's reward was already claimed. */
  claimDailyReward: (today: DateKey) => (XpResult & { treat: TreatId }) | null
  feed: (treat: TreatId) => XpResult | null
  poke: () => void
}

export const useCompanionStore = create<CompanionState>()(
  persist(
    (set, get) => {
      const addXp = (amount: number, extra: Partial<CompanionState> = {}): XpResult => {
        const before = levelFromXp(get().xp).level
        const xp = Math.max(0, get().xp + amount)
        set({ xp, lastReactionAt: Date.now(), ...extra })
        const after = levelFromXp(xp).level
        return { gained: amount, level: after, leveledUp: after > before }
      }

      return {
        name: "Mochi",
        xp: 0,
        dailyGoal: 3,
        awarded: {},
        treats: { strawberry: 0, cookie: 0, onigiri: 0 },
        lastRewardDate: null,
        rewardsClaimed: 0,
        species: "cat",
        skins: {},
        lastReactionAt: 0,

        setSpecies: (species) => set({ species, lastReactionAt: Date.now() }),
        setSkin: (species, skin) => set({ skins: { ...get().skins, [species]: skin }, lastReactionAt: Date.now() }),

        rename: (name) => set({ name: name.trim().slice(0, COMPANION_NAME_MAX) || "Mochi" }),
        setDailyGoal: (goal) => set({ dailyGoal: Math.min(20, Math.max(1, Math.round(goal))) }),

        grantForTask: (taskId, xp) => {
          if (get().awarded[taskId]) return { gained: 0, level: levelFromXp(get().xp).level, leveledUp: false }
          return addXp(xp, { awarded: { ...get().awarded, [taskId]: xp } })
        },

        revokeForTask: (taskId) => {
          const amount = get().awarded[taskId]
          if (!amount) return 0
          const awarded = { ...get().awarded }
          delete awarded[taskId]
          set({ xp: Math.max(0, get().xp - amount), awarded })
          return amount
        },

        grantXp: (xp) => addXp(xp),

        claimDailyReward: (today) => {
          if (get().lastRewardDate === today) return null
          const treat = randomTreat()
          const treats = { ...get().treats, [treat]: get().treats[treat] + 1 }
          const result = addXp(DAILY_GOAL_BONUS, {
            lastRewardDate: today,
            treats,
            rewardsClaimed: get().rewardsClaimed + 1,
          })
          return { ...result, treat }
        },

        feed: (treat) => {
          if (get().treats[treat] <= 0) return null
          return addXp(TREAT_XP, { treats: { ...get().treats, [treat]: get().treats[treat] - 1 } })
        },

        poke: () => set({ lastReactionAt: Date.now() }),
      }
    },
    {
      name: storageKey("companion"),
      storage: persistStorage,
      version: 1,
      merge: validatedMerge(persistedCompanionSchema),
      partialize: (s) => ({
        name: s.name,
        xp: s.xp,
        dailyGoal: s.dailyGoal,
        awarded: s.awarded,
        treats: s.treats,
        lastRewardDate: s.lastRewardDate,
        rewardsClaimed: s.rewardsClaimed,
        species: s.species,
        skins: s.skins,
      }),
    }
  )
)
