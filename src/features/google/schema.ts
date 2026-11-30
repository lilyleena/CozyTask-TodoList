import { z } from "zod"
import { dateKeySchema, timeSchema } from "@/lib/schema"
import { categorySchema, prioritySchema, TITLE_MAX } from "@/features/tasks/schema"

/**
 * Contracts for the Apps Script bridge. Everything coming back from the bridge is
 * validated here, since it's code running outside this app.
 */

/** Deployed web-app URL: consumer or Workspace (/a/<domain>/) form, always ending in /exec. */
export const BRIDGE_URL_PATTERN = /^https:\/\/script\.google\.com\/(?:a\/[A-Za-z0-9.-]+\/)?macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/

export const bridgeUrlSchema = z
  .string()
  .trim()
  .regex(BRIDGE_URL_PATTERN, "Paste the Web app URL, the one ending in /exec.")

export const bridgeFormSchema = z.object({ url: bridgeUrlSchema })
export type BridgeFormValues = z.input<typeof bridgeFormSchema>

export const syncTaskSchema = z.object({
  id: z.string().min(1).max(128),
  title: z.string().min(1).max(TITLE_MAX * 2),
  description: z.string().max(2000),
  category: categorySchema,
  priority: prioritySchema,
  dueDate: dateKeySchema,
  dueTime: timeSchema.nullable(),
  completed: z.boolean(),
})
export type SyncTask = z.infer<typeof syncTaskSchema>

/** Apps Script runs are slow-ish per event; keep batches small. */
export const SYNC_BATCH_MAX = 40

const bridgeError = z.object({ ok: z.literal(false), error: z.string() })

export const pingResponseSchema = z.union([
  z.object({ ok: z.literal(true), version: z.number(), email: z.string(), timeZone: z.string() }),
  bridgeError,
])

export const googleEventSchema = z.object({
  id: z.string(),
  calendarId: z.string(),
  calendarName: z.string(),
  color: z.string().regex(/^#[0-9a-fA-F]{3,8}$/).catch("#7986cb"),
  title: z.string(),
  allDay: z.boolean(),
  startKey: dateKeySchema,
  endKey: dateKeySchema,
  startTime: z.string().nullable(),
  endTime: z.string().nullable(),
  htmlLink: z.url().nullable().catch(null),
})
export type GoogleEvent = z.infer<typeof googleEventSchema>

export const eventsResponseSchema = z.union([z.object({ ok: z.literal(true), events: z.array(googleEventSchema) }), bridgeError])

export const syncResponseSchema = z.union([
  z.object({
    ok: z.literal(true),
    upserted: z.array(z.string()),
    deleted: z.array(z.string()),
    failed: z.array(z.object({ id: z.string(), error: z.string() })),
  }),
  bridgeError,
])

/** Body the browser sends to our /api/google/bridge proxy. */
export const proxyRequestSchema = z.object({
  url: bridgeUrlSchema,
  payload: z.object({ secret: z.string().min(16).max(128), action: z.enum(["ping", "events", "sync"]) }).loose(),
})
