"use client"

import { useEffect } from "react"
import { create } from "zustand"
import { useFocusStore } from "./store"

/**
 * Talks to the CozyTask Focus Blocker browser extension (see /extension). A web page can't
 * block other tabs itself, so the app only reports the timer state and the extension blocks.
 */

interface BlockerState {
  /** True once the extension has answered on this page. */
  connected: boolean
  /** The user pressed "Cancel blocking" for the current session. */
  cancelled: boolean
}

export const useBlockerStore = create<BlockerState>(() => ({ connected: false, cancelled: false }))

const send = (message: Record<string, unknown>) =>
  window.postMessage({ source: "cozytask-app", ...message }, window.location.origin)

export const setBlockingCancelled = (cancelled: boolean) => send({ type: cancelled ? "cancel" : "resume" })

/** Mounted once in the app shell, next to the focus ticker. */
export function useSiteBlockerBridge() {
  const status = useFocusStore((s) => s.status)
  const mode = useFocusStore((s) => s.mode)
  const endsAt = useFocusStore((s) => s.endsAt)
  const enabled = useFocusStore((s) => s.blockSites)

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window || event.origin !== window.location.origin) return
      if (event.data?.source !== "cozytask-blocker" || event.data.type !== "status") return
      useBlockerStore.setState({ connected: true, cancelled: event.data.cancelled === true })
    }
    window.addEventListener("message", onMessage)
    return () => window.removeEventListener("message", onMessage)
  }, [])

  useEffect(() => {
    const focusing = mode === "focus" && status === "running"
    send({
      type: "state",
      endsAt: enabled && focusing ? endsAt : null,
      reset: mode !== "focus" || status === "idle",
    })
  }, [status, mode, endsAt, enabled])
}
