"use client"

import { create } from "zustand"
import { useAuthStore } from "@/features/account/auth-store"
import type { Task, TaskInput } from "./types"

interface EditorState {
  open: boolean
  /** Task being edited; null when creating. */
  task: Task | null
  defaults: Partial<TaskInput>
  /** Incremented per open so the form remounts with fresh values. */
  session: number
  openCreate: (defaults?: Partial<TaskInput>) => void
  openEdit: (task: Task) => void
  close: () => void
}

/** One app-wide task dialog, opened from anywhere. */
export const useTaskEditor = create<EditorState>()((set) => ({
  open: false,
  task: null,
  defaults: {},
  session: 0,
  // Creating needs an account: signed-out users get the sign-in popup instead (with their draft kept).
  openCreate: (defaults = {}) =>
    void useAuthStore
      .getState()
      .requireSignIn(defaults)
      .then((ok) => ok && set((s) => ({ open: true, task: null, defaults, session: s.session + 1 }))),
  openEdit: (task) => set((s) => ({ open: true, task, defaults: {}, session: s.session + 1 })),
  close: () => set({ open: false }),
}))
