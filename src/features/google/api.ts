"use client"

import type { z } from "zod"
import { eventsResponseSchema, pingResponseSchema, syncResponseSchema, type SyncTask } from "./schema"

export interface Bridge {
  url: string
  secret: string
}

/** `attention`: the user must fix the setup (wrong secret, deployment not public/removed). */
export class BridgeError extends Error {
  constructor(
    message: string,
    public attention = false
  ) {
    super(message)
    this.name = "BridgeError"
  }
}

const FRIENDLY: Record<string, { message: string; attention: boolean }> = {
  bad_secret: { message: "The script's secret doesn't match. Copy the script from Settings again and redeploy.", attention: true },
  not_public: { message: "The script isn't reachable. Make sure “Who has access” is set to “Anyone”.", attention: true },
  not_found: { message: "That script deployment no longer exists. Paste the current Web app URL.", attention: true },
  unreachable: { message: "Couldn't reach Google right now.", attention: false },
  unknown_action: { message: "Your script is out of date. Copy it from Settings again and redeploy.", attention: true },
}

export const localTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

async function call<S extends z.ZodType>(bridge: Bridge, schema: S, payload: Record<string, unknown>): Promise<z.output<S>> {
  let res: Response
  try {
    res = await fetch("/api/google/bridge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: bridge.url, payload: { secret: bridge.secret, ...payload } }),
      cache: "no-store",
    })
  } catch {
    throw new BridgeError("You seem to be offline.")
  }
  const body = await res.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    const code = (body as { error?: string } | null)?.error
    const known = code ? FRIENDLY[code] : undefined
    throw new BridgeError(known?.message ?? (code ? `Google Apps Script: ${code}` : "Unexpected answer from the script."), known?.attention ?? false)
  }
  const data = parsed.data as { ok: boolean; error?: string }
  if (!data.ok) {
    const known = FRIENDLY[data.error ?? ""]
    throw new BridgeError(known?.message ?? `Google Apps Script: ${data.error}`, known?.attention ?? false)
  }
  return parsed.data
}

export const pingBridge = (bridge: Bridge) =>
  call(bridge, pingResponseSchema, { action: "ping" }) as Promise<{ ok: true; version: number; email: string; timeZone: string }>

export const fetchBridgeEvents = async (bridge: Bridge, start: string, end: string) => {
  const res = await call(bridge, eventsResponseSchema, { action: "events", start, end, timeZone: localTimeZone() })
  return (res as Extract<typeof res, { ok: true }>).events
}

export const syncBridge = async (bridge: Bridge, upserts: SyncTask[], deletes: string[]) => {
  const res = await call(bridge, syncResponseSchema, { action: "sync", timeZone: localTimeZone(), upserts, deletes })
  return res as Extract<typeof res, { ok: true }>
}

/** 24 random bytes as hex: the shared secret baked into the user's script. */
export const generateSecret = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join("")
