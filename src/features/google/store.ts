"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { z } from "zod"
import { validatedMerge } from "@/lib/schema"
import { persistStorage, storageKey } from "@/lib/storage"
import type { Bridge } from "./api"
import { bridgeUrlSchema, type GoogleEvent } from "./schema"

export type SyncState = "idle" | "syncing" | "error"

export interface BridgeAccount {
  email: string
  timeZone: string
  version: number
}

interface GoogleState {
  /* persisted */
  bridge: Bridge | null
  /** Secret baked into the script the user is currently setting up. */
  pendingSecret: string | null
  account: BridgeAccount | null
  autoSync: boolean
  showEvents: boolean
  /** taskId -> fingerprint of what Google currently has for it. */
  synced: Record<string, string>
  /** Account the `synced` map belongs to; switching accounts starts fresh. */
  syncedFor: string | null
  lastSyncAt: string | null

  /* runtime only */
  checking: boolean
  /** Setup problem the user has to fix (wrong secret, not public…). */
  attention: string | null
  syncState: SyncState
  lastError: string | null
  /** Cached events by "start|end" range. */
  events: Record<string, { at: number; items: GoogleEvent[] }>
  eventsError: string | null

  setPrefs: (patch: Partial<Pick<GoogleState, "autoSync" | "showEvents">>) => void
}

const persistedGoogleSchema = z.object({
  bridge: z.object({ url: bridgeUrlSchema, secret: z.string().min(16) }).nullable().catch(null),
  pendingSecret: z.string().min(16).nullable().catch(null),
  account: z.object({ email: z.string(), timeZone: z.string(), version: z.number() }).nullable().catch(null),
  autoSync: z.boolean().catch(true),
  showEvents: z.boolean().catch(true),
  synced: z.record(z.string(), z.string()).catch({}),
  syncedFor: z.string().nullable().catch(null),
  lastSyncAt: z.string().nullable().catch(null),
})

export const useGoogleStore = create<GoogleState>()(
  persist(
    (set) => ({
      bridge: null,
      pendingSecret: null,
      account: null,
      autoSync: true,
      showEvents: true,
      synced: {},
      syncedFor: null,
      lastSyncAt: null,

      checking: false,
      attention: null,
      syncState: "idle",
      lastError: null,
      events: {},
      eventsError: null,

      setPrefs: (patch) => set(patch),
    }),
    {
      name: storageKey("google"),
      storage: persistStorage,
      version: 1,
      merge: validatedMerge(persistedGoogleSchema),
      partialize: (s) => ({
        bridge: s.bridge,
        pendingSecret: s.pendingSecret,
        account: s.account,
        autoSync: s.autoSync,
        showEvents: s.showEvents,
        synced: s.synced,
        syncedFor: s.syncedFor,
        lastSyncAt: s.lastSyncAt,
      }),
    }
  )
)

export const isConnected = (s: Pick<GoogleState, "bridge" | "account" | "attention">) =>
  Boolean(s.bridge && s.account && !s.attention)
