import { z } from "zod"
import { isDateKey, isTimeValue } from "./date"

/** Shared primitives used by every feature schema. */
export const dateKeySchema = z.string().refine(isDateKey, "That date doesn't look right.")
export const timeSchema = z.string().refine(isTimeValue, "That time doesn't look right.")
export const isoDateTimeSchema = z.iso.datetime({ offset: true })

/** Keeps the valid items of an array and silently drops the broken ones. */
export const lenientArray = <T extends z.ZodType>(item: T) =>
  z
    .array(z.unknown())
    .catch([])
    .transform((items) =>
      items.flatMap((raw) => {
        const parsed = item.safeParse(raw)
        return parsed.success ? [parsed.data as z.output<T>] : []
      })
    )

/**
 * `merge` for zustand's persist middleware: validates whatever is in storage
 * before it reaches the store, so hand-edited or outdated data can't crash the app.
 */
export function validatedMerge<S>(schema: z.ZodType) {
  return (persisted: unknown, current: S): S => {
    const parsed = schema.safeParse(persisted ?? {})
    if (!parsed.success) {
      console.warn("[cozytask] Ignoring invalid saved data", parsed.error.issues)
      return current
    }
    return { ...current, ...(parsed.data as Partial<S>) }
  }
}
