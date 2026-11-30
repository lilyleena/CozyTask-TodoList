import type { ReactNode } from "react"
import { EmptyState } from "@/components/pixel/empty-state"
import { cn } from "@/lib/utils"
import type { Task } from "../types"
import { TaskItem } from "./task-item"

interface TaskListProps {
  tasks: Task[]
  compact?: boolean
  hideDate?: boolean
  empty: { title: string; message?: string; art?: "sprout" | "cat"; action?: ReactNode }
  className?: string
}

export function TaskList({ tasks, compact, hideDate, empty, className }: TaskListProps) {
  if (tasks.length === 0) return <EmptyState compact={compact} {...empty} />
  return (
    <ul className={cn("grid gap-3", className)}>
      {tasks.map((t) => (
        <TaskItem key={t.id} task={t} compact={compact} hideDate={hideDate} />
      ))}
    </ul>
  )
}
