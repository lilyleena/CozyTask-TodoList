"use client"

import { z } from "zod"
import { format } from "date-fns"
import { STORAGE_PREFIX } from "@/lib/storage"
import { useCompanionStore } from "@/features/companion/store"
import { persistedCompanionSchema } from "@/features/companion/schema"
import { useFocusStore } from "@/features/focus/store"
import { persistedFocusSchema } from "@/features/focus/schema"
import { useNotesStore } from "@/features/notes/store"
import { persistedNotesSchema } from "@/features/notes/schema"
import { useTaskStore } from "@/features/tasks/store"
import { persistedTasksSchema } from "@/features/tasks/schema"
import { useSettingsStore } from "./store"
import { persistedSettingsSchema } from "./schema"

export const BACKUP_VERSION = 1

export const backupSchema = z.object({
  app: z.literal("cozytask", { error: "This file isn't a CozyTask backup." }),
  version: z.number().int().max(BACKUP_VERSION, "This backup is from a newer version of CozyTask."),
  exportedAt: z.string(),
  data: z.object({
    tasks: persistedTasksSchema.shape.tasks,
    companion: persistedCompanionSchema,
    focus: persistedFocusSchema,
    settings: persistedSettingsSchema,
    // Optional: backups made before notes existed don't have it.
    notes: persistedNotesSchema.optional(),
  }),
})

export type Backup = z.infer<typeof backupSchema>

export function createBackup(): Backup {
  const { tasks } = useTaskStore.getState()
  const c = useCompanionStore.getState()
  const f = useFocusStore.getState()
  const s = useSettingsStore.getState()
  const { notes, diary } = useNotesStore.getState()
  return {
    app: "cozytask",
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      tasks,
      notes: { notes, diary },
      companion: {
        name: c.name,
        xp: c.xp,
        dailyGoal: c.dailyGoal,
        awarded: c.awarded,
        treats: c.treats,
        lastRewardDate: c.lastRewardDate,
        rewardsClaimed: c.rewardsClaimed,
        species: c.species,
        skins: c.skins,
      },
      // A running timer can't be meaningfully restored elsewhere, so export it idle.
      focus: {
        settings: f.settings,
        mode: f.mode,
        status: "idle",
        endsAt: null,
        remainingMs: f.settings[f.mode] * 60_000,
        cycleCount: f.cycleCount,
        history: f.history,
        blockSites: f.blockSites,
      },
      settings: {
        userName: s.userName,
        weekStartsOn: s.weekStartsOn,
        soundEnabled: s.soundEnabled,
        defaultCategory: s.defaultCategory,
        defaultPriority: s.defaultPriority,
        onboarded: s.onboarded,
      },
    },
  }
}

export function downloadBackup() {
  const blob = new Blob([JSON.stringify(createBackup(), null, 2)], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `cozytask-backup-${format(new Date(), "yyyy-MM-dd")}.json`
  a.click()
  URL.revokeObjectURL(url)
}

/** Parses + validates a backup file. Returns a readable error instead of throwing. */
export async function readBackup(file: File): Promise<{ ok: true; backup: Backup } | { ok: false; error: string }> {
  if (file.size > 15 * 1024 * 1024) return { ok: false, error: "That file is too big to be a backup." }
  let json: unknown
  try {
    json = JSON.parse(await file.text())
  } catch {
    return { ok: false, error: "That file isn't valid JSON." }
  }
  const parsed = backupSchema.safeParse(json)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Unrecognized backup format." }
  return { ok: true, backup: parsed.data }
}

export function restoreBackup({ data }: Backup) {
  useTaskStore.getState().replaceAll(data.tasks)
  useCompanionStore.setState(data.companion)
  useFocusStore.setState(data.focus)
  useSettingsStore.setState({ ...data.settings, onboarded: true })
  // An older backup knows nothing about notes, so importing it leaves them alone.
  if (data.notes) useNotesStore.getState().replaceAll(data.notes)
}

/**
 * Wipes every CozyTask slice back to a fresh install. The Google sync bookkeeping is kept on
 * purpose: with the tasks gone, the next sync removes their copies from Google Calendar.
 */
export function resetAllData() {
  useTaskStore.setState(useTaskStore.getInitialState(), true)
  useCompanionStore.setState(useCompanionStore.getInitialState(), true)
  useFocusStore.setState(useFocusStore.getInitialState(), true)
  useSettingsStore.setState(useSettingsStore.getInitialState(), true)
  useNotesStore.getState().replaceAll({ notes: [], diary: [] })
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(`${STORAGE_PREFIX}:`) && key !== `${STORAGE_PREFIX}:google`) localStorage.removeItem(key)
  }
}
