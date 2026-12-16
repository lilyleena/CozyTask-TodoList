"use client"

import { toast } from "sonner"
import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { validatedMerge } from "@/lib/schema"
import { createId, storageKey } from "@/lib/storage"
import type { DateKey } from "@/lib/date"
import { persistedNotesSchema, type DiaryEntry, type Note } from "./schema"

const emptyDoc = () => ({ type: "doc" as const, content: [{ type: "paragraph" }] })

/** Long writing is the one thing that can fill localStorage up, so say so instead of failing silently. */
const storage = createJSONStorage(() => ({
  getItem: (key) => localStorage.getItem(key),
  removeItem: (key) => localStorage.removeItem(key),
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value)
    } catch {
      toast.error("Couldn't save your writing", {
        id: "notes-save-failed",
        description: "This browser's storage may be full. Copy your text somewhere safe, then free up some space.",
      })
    }
  },
}))

interface NotesState {
  notes: Note[]
  diary: DiaryEntry[]
  /** Bumped when data is replaced from outside (import, reset) so open editors remount. */
  generation: number
  addNote: (template?: Partial<Pick<Note, "icon" | "title" | "color" | "content" | "text">>) => Note
  updateNote: (id: string, patch: Partial<Pick<Note, "icon" | "title" | "pinned" | "color" | "content" | "text">>) => void
  deleteNote: (id: string) => Note | undefined
  restoreNote: (note: Note) => void
  addDiaryEntry: (date: DateKey) => void
  updateDiaryEntry: (date: DateKey, patch: Partial<Pick<DiaryEntry, "mood" | "content" | "text">>) => void
  deleteDiaryEntry: (date: DateKey) => DiaryEntry | undefined
  restoreDiaryEntry: (entry: DiaryEntry) => void
  replaceAll: (data: { notes: Note[]; diary: DiaryEntry[] }) => void
}

export const useNotesStore = create<NotesState>()(
  persist(
    (set, get) => ({
      notes: [],
      diary: [],
      generation: 0,

      addNote: (template) => {
        const now = new Date().toISOString()
        const note: Note = {
          id: createId(),
          icon: "📝",
          title: "",
          pinned: false,
          color: "paper",
          content: emptyDoc(),
          text: "",
          ...template,
          createdAt: now,
          updatedAt: now,
        }
        set((s) => ({ notes: [note, ...s.notes] }))
        return note
      },

      updateNote: (id, patch) =>
        set((s) => ({
          notes: s.notes.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n)),
        })),

      deleteNote: (id) => {
        const note = get().notes.find((n) => n.id === id)
        set((s) => ({ notes: s.notes.filter((n) => n.id !== id) }))
        return note
      },

      restoreNote: (note) =>
        set((s) => (s.notes.some((n) => n.id === note.id) ? s : { notes: [note, ...s.notes] })),

      addDiaryEntry: (date) =>
        set((s) =>
          s.diary.some((e) => e.date === date)
            ? s
            : { diary: [...s.diary, { date, mood: null, content: emptyDoc(), text: "", updatedAt: new Date().toISOString() }] }
        ),

      updateDiaryEntry: (date, patch) =>
        set((s) => ({
          diary: s.diary.map((e) => (e.date === date ? { ...e, ...patch, updatedAt: new Date().toISOString() } : e)),
        })),

      deleteDiaryEntry: (date) => {
        const entry = get().diary.find((e) => e.date === date)
        set((s) => ({ diary: s.diary.filter((e) => e.date !== date) }))
        return entry
      },

      restoreDiaryEntry: (entry) =>
        set((s) => ({
          diary: [...s.diary.filter((e) => e.date !== entry.date), entry],
          generation: s.generation + 1,
        })),

      replaceAll: ({ notes, diary }) => set((s) => ({ notes, diary, generation: s.generation + 1 })),
    }),
    {
      name: storageKey("notes"),
      storage,
      version: 1,
      partialize: (s) => ({ notes: s.notes, diary: s.diary }),
      merge: validatedMerge(persistedNotesSchema),
    }
  )
)
