import { createJSONStorage } from "zustand/middleware"

/**
 * Single place that decides where persisted state lives.
 * Swap this for an API-backed StateStorage later without touching feature stores.
 */
export const STORAGE_PREFIX = "cozytask"

export const storageKey = (slice: string) => `${STORAGE_PREFIX}:${slice}`

export const persistStorage = createJSONStorage(() => localStorage)

export const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
