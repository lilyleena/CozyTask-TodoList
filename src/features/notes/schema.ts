import { z } from "zod"
import { dateKeySchema, isoDateTimeSchema, lenientArray } from "@/lib/schema"

export const NOTE_TITLE_MAX = 120

export const NOTE_ICONS = ["📝", "🌸", "💡", "📚", "🎯", "🍓", "☕", "🌿", "🎀", "⭐", "🧸", "🎨", "🎵", "✈️", "🍜", "💼"]

export const NOTE_COLORS = {
  paper: { label: "Cream", bg: "bg-paper" },
  pink: { label: "Pink", bg: "bg-pink-50" },
  peach: { label: "Peach", bg: "bg-peach-100" },
  butter: { label: "Butter", bg: "bg-butter-100" },
  sage: { label: "Sage", bg: "bg-sage-100" },
  sky: { label: "Sky", bg: "bg-sky-100" },
  lilac: { label: "Lilac", bg: "bg-lilac-100" },
}

export type NoteColor = keyof typeof NOTE_COLORS
const NOTE_COLOR_IDS = Object.keys(NOTE_COLORS) as [NoteColor, ...NoteColor[]]

export const MOOD_IDS = ["great", "good", "okay", "low", "rough"] as const

export const MOODS: Record<(typeof MOOD_IDS)[number], { label: string }> = {
  great: { label: "Great" },
  good: { label: "Good" },
  okay: { label: "Okay" },
  low: { label: "Low" },
  rough: { label: "Rough" },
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
  color: z.enum(NOTE_COLOR_IDS).catch("paper"),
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
