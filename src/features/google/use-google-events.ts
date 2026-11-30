"use client"

import { useEffect, useMemo } from "react"
import { eachDayOfInterval } from "date-fns"
import { fromDateKey, toDateKey, type DateKey } from "@/lib/date"
import type { GoogleEvent } from "./schema"
import { isConnected, useGoogleStore } from "./store"
import { loadGoogleEvents } from "./sync-engine"

const EMPTY: GoogleEvent[] = []

/** Google events in [start, end], grouped by every local day they cover. */
export function useGoogleEvents(start: DateKey, end: DateKey) {
  const enabled = useGoogleStore((s) => isConnected(s) && s.showEvents)
  const items = useGoogleStore((s) => s.events[`${start}|${end}`]?.items ?? EMPTY)
  const loaded = useGoogleStore((s) => Boolean(s.events[`${start}|${end}`]))
  const error = useGoogleStore((s) => s.eventsError)

  useEffect(() => {
    if (!enabled) return
    void loadGoogleEvents(start, end)
    // Refresh when the tab regains focus (events may have changed in Google).
    const onFocus = () => document.visibilityState === "visible" && void loadGoogleEvents(start, end)
    document.addEventListener("visibilitychange", onFocus)
    return () => document.removeEventListener("visibilitychange", onFocus)
  }, [enabled, start, end])

  const byDay = useMemo(() => {
    const map = new Map<DateKey, GoogleEvent[]>()
    for (const e of items) {
      const from = e.startKey < start ? start : e.startKey
      const to = e.endKey > end ? end : e.endKey
      if (to < from) continue
      for (const d of eachDayOfInterval({ start: fromDateKey(from), end: fromDateKey(to) })) {
        const key = toDateKey(d)
        map.set(key, [...(map.get(key) ?? []), e])
      }
    }
    return map
  }, [items, start, end])

  return {
    enabled,
    loading: enabled && !loaded,
    error,
    byDay,
    refresh: () => loadGoogleEvents(start, end, true),
  }
}
