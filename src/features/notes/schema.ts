import { z } from "zod"
import { dateKeySchema, isoDateTimeSchema, lenientArray } from "@/lib/schema"

export const NOTE_TITLE_MAX = 120

export const NOTE_ICONS = ["📝", "🌸", "💡", "📚", "🎯", "🍓", "☕", "🌿", "🎀", "⭐", "🧸", "🎨", "🎵", "✈️", "🍜", "💼"]

export const MOOD_IDS = ["great", "good", "okay", "low", "rough"] as const

export const MOODS: Record<(typeof MOOD_IDS)[number], { emoji: string; label: string }> = {
  great: { emoji: "🥰", label: "Great" },
  good: { emoji: "😊", label: "Good" },
  okay: { emoji: "😐", label: "Okay" },
  low: { emoji: "😔", label: "Low" },
  rough: { emoji: "😫", label: "Rough" },
}

/** A Tiptap document. Its inner nodes are checked by the editor's own schema when it loads. */
const contentSchema = z.looseObject({
  type: z.literal("doc"),
  content: z.array(z.unknown()).optional(),
})

const bodySchema = {
  content: contentSchema,
  /** Plain-text copy of `content`, for search and previews. */
  text: z.string().catch(""),
  updatedAt: isoDateTimeSchema,
}

export const noteSchema = z.object({
  id: z.string().min(1),
  icon: z.string().max(16).catch("📝"),
  title: z.string().max(NOTE_TITLE_MAX).catch(""),
  pinned: z.boolean().catch(false),
  createdAt: isoDateTimeSchema,
  ...bodySchema,
})

export const diaryEntrySchema = z.object({
  date: dateKeySchema,
  mood: z.enum(MOOD_IDS).nullable().catch(null),
  ...bodySchema,
})

export const persistedNotesSchema = z.object({
  notes: lenientArray(noteSchema),
  diary: lenientArray(diaryEntrySchema),
})

export type Note = z.infer<typeof noteSchema>
export type DiaryEntry = z.infer<typeof diaryEntrySchema>
export type MoodId = (typeof MOOD_IDS)[number]
export type DocContent = z.infer<typeof contentSchema>
