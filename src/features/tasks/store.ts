"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import { validatedMerge } from "@/lib/schema"
import { createId, persistStorage, storageKey } from "@/lib/storage"
import { persistedTasksSchema, taskInputSchema } from "./schema"
import type { Task, TaskInput } from "./types"

interface TaskState {
  tasks: Task[]
  /** Validates input with Zod; throws on invalid data (forms validate first). */
  addTask: (input: TaskInput) => Task
  updateTask: (id: string, input: Partial<TaskInput>) => Task | undefined
  deleteTask: (id: string) => Task | undefined
  /** Restores a previously deleted task (used by "Undo" toasts). */
  restoreTask: (task: Task) => void
  setCompleted: (id: string, completed: boolean) => Task | undefined
  /** Replaces every task (backup import). */
  replaceAll: (tasks: Task[]) => void
}

const pickInput = (t: Task): TaskInput => ({
  title: t.title,
  description: t.description,
  category: t.category,
  priority: t.priority,
  dueDate: t.dueDate,
  dueTime: t.dueTime,
})

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],

      addTask: (input) => {
        const now = new Date().toISOString()
        const task: Task = {
          id: createId(),
          ...taskInputSchema.parse(input),
          completed: false,
          completedAt: null,
          createdAt: now,
          updatedAt: now,
        }
        set((s) => ({ tasks: [task, ...s.tasks] }))
        return task
      },

      updateTask: (id, input) => {
        const current = get().tasks.find((t) => t.id === id)
        if (!current) return undefined
        const updated: Task = {
          ...current,
          ...taskInputSchema.parse({ ...pickInput(current), ...input }),
          updatedAt: new Date().toISOString(),
        }
        set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? updated : t)) }))
        return updated
      },

      deleteTask: (id) => {
        const task = get().tasks.find((t) => t.id === id)
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }))
        return task
      },

      restoreTask: (task) =>
        set((s) => (s.tasks.some((t) => t.id === task.id) ? s : { tasks: [task, ...s.tasks] })),

      setCompleted: (id, completed) => {
        const current = get().tasks.find((t) => t.id === id)
        if (!current) return undefined
        const now = new Date().toISOString()
        const updated: Task = { ...current, completed, completedAt: completed ? now : null, updatedAt: now }
        set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? updated : t)) }))
        return updated
      },

      replaceAll: (tasks) => set({ tasks }),
    }),
    {
      name: storageKey("tasks"),
      storage: persistStorage,
      version: 1,
      partialize: (s) => ({ tasks: s.tasks }),
      merge: validatedMerge(persistedTasksSchema),
    }
  )
)
