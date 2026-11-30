"use client"

import { toast } from "sonner"
import { shiftDateKey, todayKey } from "@/lib/date"
import { useTaskStore } from "@/features/tasks/store"
import type { Task } from "@/features/tasks/types"
import { BRIDGE_VERSION } from "./apps-script"
import { BridgeError, fetchBridgeEvents, localTimeZone, pingBridge, syncBridge, type Bridge } from "./api"
import { SYNC_BATCH_MAX, type SyncTask } from "./schema"
import { isConnected, useGoogleStore } from "./store"

/** Only tasks due from a month ago onward are mirrored; older history stays local. */
const SYNC_WINDOW_DAYS = 30
const EVENTS_STALE_MS = 2 * 60_000

const toSyncTask = (t: Task & { dueDate: string }): SyncTask => ({
  id: t.id,
  title: t.title,
  description: t.description,
  category: t.category,
  priority: t.priority,
  dueDate: t.dueDate,
  dueTime: t.dueTime,
  completed: t.completed,
})

const fingerprint = (t: SyncTask, tz: string) =>
  JSON.stringify([t.title, t.description, t.category, t.priority, t.dueDate, t.dueTime, t.completed, tz])

/**
 * Diff local tasks against what we last pushed:
 * - dated tasks that are new or changed → upsert
 * - previously pushed tasks that were deleted or lost their date → delete
 */
export function computeChanges(tasks: Task[], synced: Record<string, string>, tz: string, today = todayKey()) {
  const windowStart = shiftDateKey(today, -SYNC_WINDOW_DAYS)
  const dated = new Map<string, SyncTask>()
  for (const t of tasks) if (t.dueDate) dated.set(t.id, toSyncTask(t as Task & { dueDate: string }))

  const upserts: { task: SyncTask; print: string }[] = []
  for (const task of dated.values()) {
    const print = fingerprint(task, tz)
    if (synced[task.id] === print) continue
    // Old tasks are only pushed if they were already mirrored (so edits still propagate).
    if (task.dueDate < windowStart && !(task.id in synced)) continue
    upserts.push({ task, print })
  }
  const deletes = Object.keys(synced).filter((id) => !dated.has(id))
  return { upserts, deletes }
}

let running: Promise<void> | null = null
let rerun = false

/** Pushes pending changes to Google. Safe to call often; overlapping calls coalesce. */
export function syncNow(opts: { manual?: boolean } = {}): Promise<void> {
  if (running) {
    rerun = true
    return running
  }
  running = (async () => {
    do {
      rerun = false
      await syncOnce(opts.manual ?? false)
    } while (rerun)
  })().finally(() => {
    running = null
  })
  return running
}

async function syncOnce(manual: boolean) {
  const g = useGoogleStore.getState()
  if (!isConnected(g) || !g.bridge) return
  const tz = localTimeZone()
  const { upserts, deletes } = computeChanges(useTaskStore.getState().tasks, g.synced, tz)
  if (upserts.length === 0 && deletes.length === 0) {
    if (manual) {
      useGoogleStore.setState({ lastSyncAt: new Date().toISOString(), syncState: "idle", lastError: null })
      toast.success("Google Calendar is up to date")
    }
    return
  }

  useGoogleStore.setState({ syncState: "syncing", lastError: null })
  let failed = 0
  try {
    for (let i = 0; i < Math.max(upserts.length, deletes.length); i += SYNC_BATCH_MAX) {
      const batchUp = upserts.slice(i, i + SYNC_BATCH_MAX)
      const batchDel = deletes.slice(i, i + SYNC_BATCH_MAX)
      const res = await syncBridge(g.bridge, batchUp.map((u) => u.task), batchDel)
      const prints = new Map(batchUp.map((u) => [u.task.id, u.print]))
      useGoogleStore.setState((s) => {
        const synced = { ...s.synced }
        for (const id of res.upserted) if (prints.has(id)) synced[id] = prints.get(id)!
        for (const id of res.deleted) delete synced[id]
        return { synced }
      })
      failed += res.failed.length
    }
    useGoogleStore.setState({
      syncState: failed ? "error" : "idle",
      lastSyncAt: new Date().toISOString(),
      lastError: failed ? `${failed} task${failed === 1 ? "" : "s"} couldn't be synced. We'll retry.` : null,
    })
    if (manual) {
      if (failed) toast.error("Some tasks didn't sync", { description: "We'll try again in a bit." })
      else toast.success("Synced with Google Calendar")
    }
  } catch (e) {
    handleError(e, manual)
  }
}

function handleError(e: unknown, manual: boolean) {
  const message = e instanceof Error ? e.message : "Sync failed"
  if (e instanceof BridgeError && e.attention) {
    useGoogleStore.setState({ syncState: "error", lastError: message, attention: message })
    toast.error("Google Calendar needs attention", { description: message })
    return
  }
  useGoogleStore.setState({ syncState: "error", lastError: message })
  if (manual) toast.error("Couldn't sync with Google", { description: message })
}

/**
 * Tests a bridge and, if it answers, makes it the active connection.
 * Switching to a different Google account clears the sync bookkeeping.
 */
export async function connectBridge(bridge: Bridge) {
  useGoogleStore.setState({ checking: true })
  try {
    const info = await pingBridge(bridge)
    useGoogleStore.setState((s) => ({
      bridge,
      pendingSecret: null,
      account: { email: info.email, timeZone: info.timeZone, version: info.version },
      attention: info.version < BRIDGE_VERSION ? "Your script is out of date. Copy it from Settings again and redeploy." : null,
      checking: false,
      events: {},
      ...(s.syncedFor !== info.email ? { synced: {}, syncedFor: info.email, lastSyncAt: null } : {}),
    }))
    return info
  } finally {
    useGoogleStore.setState({ checking: false })
  }
}

/** Re-checks the saved bridge on app start. Network hiccups don't disconnect anything. */
export async function refreshBridge() {
  const { bridge } = useGoogleStore.getState()
  if (!bridge) return
  useGoogleStore.setState({ checking: true })
  try {
    const info = await pingBridge(bridge)
    useGoogleStore.setState({
      account: { email: info.email, timeZone: info.timeZone, version: info.version },
      attention: info.version < BRIDGE_VERSION ? "Your script is out of date. Copy it from Settings again and redeploy." : null,
    })
  } catch (e) {
    if (e instanceof BridgeError && e.attention) useGoogleStore.setState({ attention: e.message })
  } finally {
    useGoogleStore.setState({ checking: false })
  }
}

/** Loads (or serves cached) Google events for a day range. */
export async function loadGoogleEvents(start: string, end: string, force = false) {
  const g = useGoogleStore.getState()
  if (!isConnected(g) || !g.showEvents || !g.bridge) return
  const key = `${start}|${end}`
  const cached = g.events[key]
  if (!force && cached && Date.now() - cached.at < EVENTS_STALE_MS) return
  try {
    const items = await fetchBridgeEvents(g.bridge, start, end)
    useGoogleStore.setState((s) => ({ events: { ...s.events, [key]: { at: Date.now(), items } }, eventsError: null }))
  } catch (e) {
    if (e instanceof BridgeError && e.attention) handleError(e, false)
    else useGoogleStore.setState({ eventsError: e instanceof Error ? e.message : "Couldn't load Google events" })
  }
}

/** Forget the bridge locally. Events already in Google are left untouched. */
export function disconnectBridge() {
  useGoogleStore.setState({
    bridge: null,
    account: null,
    pendingSecret: null,
    attention: null,
    synced: {},
    syncedFor: null,
    lastSyncAt: null,
    events: {},
    syncState: "idle",
    lastError: null,
    eventsError: null,
  })
}
