"use client"

import { useMemo } from "react"
import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { z } from "zod"
import { validatedMerge } from "@/lib/schema"
import { persistStorage, storageKey } from "@/lib/storage"
import { persistedSettingsSchema } from "./schema"

export type Settings = z.infer<typeof persistedSettingsSchema>

interface SettingsState extends Settings {
  update: (patch: Partial<Settings>) => void
}

export const DEFAULT_SETTINGS: Settings = {
  userName: "",
  weekStartsOn: 1,
  soundEnabled: true,
  defaultCategory: "personal",
  defaultPriority: "medium",
  onboarded: false,
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      update: (patch) => set(patch),
    }),
    {
      name: storageKey("settings"),
      storage: persistStorage,
      version: 1,
      merge: validatedMerge(persistedSettingsSchema),
      partialize: (s): Settings => ({
        userName: s.userName,
        weekStartsOn: s.weekStartsOn,
        soundEnabled: s.soundEnabled,
        defaultCategory: s.defaultCategory,
        defaultPriority: s.defaultPriority,
        onboarded: s.onboarded,
      }),
    }
  )
)

/** date-fns options honoring the user's week start. */
export const useWeekOptions = () => {
  const weekStartsOn = useSettingsStore((s) => s.weekStartsOn)
  return useMemo(() => ({ weekStartsOn }), [weekStartsOn])
}
