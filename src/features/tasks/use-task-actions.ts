"use client"

import { useCallback } from "react"
import { toast } from "sonner"
import { rewardTaskCompletion, revokeTaskCompletion } from "@/features/companion/rewards"
import { useTaskStore } from "./store"
import type { Task, TaskInput } from "./types"

/**
 * User-facing task actions: store mutation + feedback (toasts, XP).
 * Components call these instead of the raw store.
 */
export function useTaskActions() {
  const create = useCallback((input: TaskInput) => {
    const task = useTaskStore.getState().addTask(input)
    toast.success("Task added", { description: task.title })
    return task
  }, [])

  const update = useCallback((id: string, input: Partial<TaskInput>) => {
    const task = useTaskStore.getState().updateTask(id, input)
    if (task) toast.success("Task updated", { description: task.title })
    return task
  }, [])

  const remove = useCallback((id: string) => {
    const task = useTaskStore.getState().deleteTask(id)
    if (!task) return
    toast("Task deleted", {
      description: task.title,
      action: { label: "Undo", onClick: () => useTaskStore.getState().restoreTask(task) },
    })
  }, [])

  /** Toggles completion and returns XP gained (0 when un-completing). */
  const toggle = useCallback((task: Task): number => {
    const updated = useTaskStore.getState().setCompleted(task.id, !task.completed)
    if (!updated) return 0
    if (updated.completed) return rewardTaskCompletion(updated)
    revokeTaskCompletion(updated)
    return 0
  }, [])

  return { create, update, remove, toggle }
}
