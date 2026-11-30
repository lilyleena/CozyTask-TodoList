"use client"

import { useEffect } from "react"
import { toast } from "sonner"
import { rewardFocusSession } from "@/features/companion/rewards"
import { useSettingsStore } from "@/features/settings/store"
import { formatClock } from "./format"
import { MODE_META, useFocusStore } from "./store"

/** Short two-note chime via WebAudio — no audio assets needed. */
function chime() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    ;[659.25, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "square"
      osc.frequency.value = freq
      const t = ctx.currentTime + i * 0.18
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.08, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.4)
    })
    window.setTimeout(() => ctx.close(), 1000)
  } catch {
    /* audio is a nicety; ignore failures (autoplay policies, etc.) */
  }
}

/**
 * Mounted once in the app shell so the timer keeps working on every page
 * (and finishes correctly after a refresh, since `endsAt` is persisted).
 */
export function useFocusTicker() {
  const status = useFocusStore((s) => s.status)

  useEffect(() => {
    if (status !== "running") return
    const tick = () => {
      const s = useFocusStore.getState()
      if (s.status !== "running" || !s.endsAt || Date.now() < s.endsAt) return
      const session = s.complete()
      if (useSettingsStore.getState().soundEnabled) chime()
      if (session.mode === "focus") {
        const xp = rewardFocusSession(session.minutes)
        toast.success("Focus session complete!", {
          description: `${session.minutes} minutes of focus · +${xp} XP. Time for a break ☕`,
        })
      } else {
        toast(`${MODE_META[session.mode].label} over`, { description: "Ready for another focus round?" })
      }
    }
    tick()
    const id = window.setInterval(tick, 500)
    return () => window.clearInterval(id)
  }, [status])

  // Show the countdown in the browser tab while running.
  useEffect(() => {
    if (status !== "running") return
    const original = document.title
    const id = window.setInterval(() => {
      const { endsAt, mode } = useFocusStore.getState()
      if (!endsAt) return
      document.title = `${formatClock(endsAt - Date.now())} · ${MODE_META[mode].short} · CozyTask`
    }, 1000)
    return () => {
      window.clearInterval(id)
      document.title = original
    }
  }, [status])
}
