"use client"

import { useEffect } from "react"
import { useTaskStore } from "@/features/tasks/store"
import { isConnected, useGoogleStore } from "../store"
import { refreshBridge, syncNow } from "../sync-engine"

const DEBOUNCE_MS = 2500
const PERIODIC_MS = 5 * 60_000

/**
 * Invisible background worker: checks the Apps Script bridge on load and
 * mirrors task changes to Google Calendar shortly after they happen.
 */
export function GoogleSync() {
  const connected = useGoogleStore(isConnected)
  const autoSync = useGoogleStore((s) => s.autoSync)

  useEffect(() => {
    void refreshBridge()
  }, [])

  useEffect(() => {
    if (!connected || !autoSync) return
    let timer: number | undefined
    const schedule = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => void syncNow(), DEBOUNCE_MS)
    }
    schedule() // catch up on anything changed while offline/closed
    const unsubscribe = useTaskStore.subscribe((s, prev) => {
      if (s.tasks !== prev.tasks) schedule()
    })
    const periodic = window.setInterval(() => void syncNow(), PERIODIC_MS)
    window.addEventListener("online", schedule)
    return () => {
      unsubscribe()
      window.clearTimeout(timer)
      window.clearInterval(periodic)
      window.removeEventListener("online", schedule)
    }
  }, [connected, autoSync])

  return null
}
