"use client"

import { create } from "zustand"
import type { TaskInput } from "@/features/tasks/types"

export type AuthStatus = "loading" | "authenticated" | "unauthenticated"

/** The task someone started before being asked to sign in; reopened after Google sends them back. */
const PENDING_KEY = "cozytask:pending-task"

interface AuthState {
  status: AuthStatus
  promptOpen: boolean
  pending: Partial<TaskInput> | null
  /** Finishes the sentence "Sign in to …" in the popup. */
  purpose: string
  /** Asks the server whether there's a session (reads /api/auth/session). */
  refresh: () => Promise<AuthStatus>
  /**
   * Resolves true when signed in. Otherwise opens the sign-in popup and resolves false.
   * UX only: Server Actions must still check the session themselves.
   */
  requireSignIn: (pending?: Partial<TaskInput>, purpose?: string) => Promise<boolean>
  closePrompt: () => void
  /** Saves the pending task across the Google redirect. */
  savePending: () => void
  /** Returns and forgets the task saved before the redirect, if any. */
  takeSavedPending: () => Partial<TaskInput> | null
}

let inFlight: Promise<AuthStatus> | null = null

export const useAuthStore = create<AuthState>()((set, get) => ({
  status: "loading",
  promptOpen: false,
  pending: null,
  purpose: "add tasks",

  refresh: () =>
    (inFlight ??= fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((session: { user?: { id?: string } } | null) => (session?.user?.id ? "authenticated" : "unauthenticated"))
      .catch((): AuthStatus => "unauthenticated")
      .then((status) => {
        set({ status })
        return status
      })
      .finally(() => {
        inFlight = null
      })),

  requireSignIn: async (pending, purpose = "add tasks") => {
    const status = get().status === "loading" ? await get().refresh() : get().status
    if (status === "authenticated") return true
    set({ promptOpen: true, pending: pending ?? null, purpose })
    return false
  },

  closePrompt: () => set({ promptOpen: false, pending: null }),

  savePending: () => {
    const { pending } = get()
    try {
      if (pending) sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending))
      else sessionStorage.removeItem(PENDING_KEY)
    } catch {
      // Storage can be unavailable (private mode); the task just won't be reopened.
    }
  },

  takeSavedPending: () => {
    try {
      const raw = sessionStorage.getItem(PENDING_KEY)
      sessionStorage.removeItem(PENDING_KEY)
      return raw ? (JSON.parse(raw) as Partial<TaskInput>) : null
    } catch {
      return null
    }
  },
}))
