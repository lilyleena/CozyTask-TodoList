"use client"

import { useEffect, useState } from "react"

/** Re-renders on an interval and returns the current timestamp. */
export function useNow(intervalMs = 30_000, enabled = true) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!enabled) return
    const tick = () => setNow(Date.now())
    // Sync right away (e.g. after being re-enabled), then on every interval.
    const first = window.setTimeout(tick, 0)
    const id = window.setInterval(tick, intervalMs)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(id)
    }
  }, [intervalMs, enabled])

  return now
}
