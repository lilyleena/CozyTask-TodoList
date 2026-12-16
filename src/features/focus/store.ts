"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { z } from "zod"
import { validatedMerge } from "@/lib/schema"
import { createId, persistStorage, storageKey } from "@/lib/storage"
import { persistedFocusSchema, type focusSessionSchema, type timerModeSchema, type timerSettingsSchema } from "./schema"

export { SETTING_LIMITS } from "./schema"

export type TimerMode = z.infer<typeof timerModeSchema>
export type TimerStatus = "idle" | "running" | "paused"
export type FocusSession = z.infer<typeof focusSessionSchema>
/** Durations in minutes; a long break follows every `longEvery` focus sessions. */
export type TimerSettings = z.infer<typeof timerSettingsSchema>

export const DEFAULT_SETTINGS: TimerSettings = { focus: 25, short: 5, long: 15, longEvery: 4 }

export const MODE_META: Record<TimerMode, { label: string; short: string }> = {
  focus: { label: "Focus", short: "Focus" },
  short: { label: "Short break", short: "Short" },
  long: { label: "Long break", short: "Long" },
}

const minutesToMs = (m: number) => m * 60_000

interface FocusState {
  settings: TimerSettings
  mode: TimerMode
  status: TimerStatus
  /** Epoch ms when the running session ends. */
  endsAt: number | null
  /** Remaining time while paused / idle. */
  remainingMs: number
  /** Focus sessions finished in the current cycle, for long-break timing. */
  cycleCount: number
  history: FocusSession[]
  /** Block distracting sites during focus sessions (needs the browser extension). */
  blockSites: boolean

  setBlockSites: (on: boolean) => void
  setMode: (mode: TimerMode) => void
  start: () => void
  pause: () => void
  reset: () => void
  /** Ends the session early and moves on without logging it. */
  skip: () => void
  /** Called by the ticker when time runs out. Returns the logged session. */
  complete: () => FocusSession
  updateSettings: (patch: Partial<TimerSettings>) => void
  clearHistory: () => void
}

export const remainingOf = (s: Pick<FocusState, "status" | "endsAt" | "remainingMs">, now = Date.now()) =>
  s.status === "running" && s.endsAt ? Math.max(0, s.endsAt - now) : s.remainingMs

export const useFocusStore = create<FocusState>()(
  persist(
    (set, get) => {
      const nextMode = (completedFocus: number): TimerMode =>
        completedFocus > 0 && completedFocus % get().settings.longEvery === 0 ? "long" : "short"

      const idleIn = (mode: TimerMode) => ({
        mode,
        status: "idle" as const,
        endsAt: null,
        remainingMs: minutesToMs(get().settings[mode]),
      })

      return {
        settings: DEFAULT_SETTINGS,
        mode: "focus",
        status: "idle",
        endsAt: null,
        remainingMs: minutesToMs(DEFAULT_SETTINGS.focus),
        cycleCount: 0,
        history: [],
        blockSites: true,

        setBlockSites: (blockSites) => set({ blockSites }),
        setMode: (mode) => set(idleIn(mode)),

        start: () => {
          const s = get()
          if (s.status === "running") return
          set({ status: "running", endsAt: Date.now() + s.remainingMs })
        },

        pause: () => {
          const s = get()
          if (s.status !== "running") return
          set({ status: "paused", remainingMs: remainingOf(s), endsAt: null })
        },

        reset: () => set(idleIn(get().mode)),

        skip: () => {
          const s = get()
          set(idleIn(s.mode === "focus" ? nextMode(s.cycleCount + 1) : "focus"))
        },

        complete: () => {
          const s = get()
          const session: FocusSession = {
            id: createId(),
            mode: s.mode,
            minutes: s.settings[s.mode],
            completedAt: new Date().toISOString(),
          }
          const cycleCount = s.mode === "focus" ? s.cycleCount + 1 : s.mode === "long" ? 0 : s.cycleCount
          set({ history: [session, ...s.history].slice(0, 200), cycleCount })
          set(idleIn(s.mode === "focus" ? nextMode(cycleCount) : "focus"))
          return session
        },

        updateSettings: (patch) => {
          const settings = { ...get().settings, ...patch }
          set({ settings })
          // Only re-time the clock when it isn't mid-session.
          if (get().status === "idle") set({ remainingMs: minutesToMs(settings[get().mode]) })
        },

        clearHistory: () => set({ history: [] }),
      }
    },
    {
      name: storageKey("focus"),
      storage: persistStorage,
      version: 1,
      merge: validatedMerge(persistedFocusSchema),
      partialize: (s) => ({
        settings: s.settings,
        mode: s.mode,
        status: s.status,
        endsAt: s.endsAt,
        remainingMs: s.remainingMs,
        cycleCount: s.cycleCount,
        history: s.history,
        blockSites: s.blockSites,
      }),
    }
  )
)
