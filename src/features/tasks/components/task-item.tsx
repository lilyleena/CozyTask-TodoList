"use client"

import { memo, useEffect, useRef, useState } from "react"
import { Clock, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/pixel/confirm-dialog"
import { formatTime, relativeDayLabel, todayKey } from "@/lib/date"
import { cn } from "@/lib/utils"
import { CATEGORY_MAP, PRIORITY_MAP } from "../constants"
import { useTaskEditor } from "../editor-store"
import { isOverdue } from "../selectors"
import type { Task } from "../types"
import { useTaskActions } from "../use-task-actions"
import { TaskCheckbox } from "./task-checkbox"

interface TaskItemProps {
  task: Task
  /** Compact rows hide descriptions (dashboard / calendar side panels). */
  compact?: boolean
  /** Hide the date part of the due chip (e.g. when already grouped by day). */
  hideDate?: boolean
}

export const TaskItem = memo(function TaskItem({ task, compact, hideDate }: TaskItemProps) {
  const { toggle, remove } = useTaskActions()
  const openEdit = useTaskEditor((s) => s.openEdit)
  const [celebrating, setCelebrating] = useState(false)
  const [xpGain, setXpGain] = useState(0)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const category = CATEGORY_MAP[task.category]
  const priority = PRIORITY_MAP[task.priority]
  const overdue = isOverdue(task)
  const CategoryIcon = category.icon

  const handleToggle = () => {
    const gained = toggle(task)
    if (!task.completed) {
      setCelebrating(true)
      setXpGain(gained)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        setCelebrating(false)
        setXpGain(0)
      }, 900)
    }
  }

  const due = task.dueDate
    ? [hideDate ? null : relativeDayLabel(task.dueDate, todayKey()), task.dueTime ? formatTime(task.dueTime) : null]
        .filter(Boolean)
        .join(" · ")
    : null

  return (
    <li
      className={cn(
        "group relative flex items-start gap-2.5 overflow-hidden rounded-2xl border-2 border-ink bg-paper py-3 pr-1.5 pl-3.5 sm:gap-3 sm:pr-2 sm:pl-4 shadow-[0_3px_0_0_var(--ink)] transition-all duration-300",
        task.completed && "bg-muted/60 shadow-[0_2px_0_0_var(--ink)]",
        celebrating && "scale-[1.015]"
      )}
    >
      {/* priority stripe */}
      <span aria-hidden className={cn("absolute inset-y-0 left-0 w-1.5", priority.stripe, task.completed && "opacity-40")} />

      <div className="relative pt-0.5">
        <TaskCheckbox
          checked={task.completed}
          celebrating={celebrating}
          onToggle={handleToggle}
          label={task.completed ? `Mark "${task.title}" as not done` : `Complete "${task.title}"`}
        />
        {xpGain > 0 && (
          <span className="font-pixel pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 animate-float-up text-sm whitespace-nowrap text-pink-700">
            +{xpGain} XP
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "relative inline-block max-w-full font-bold break-words text-ink transition-colors",
            task.completed && "text-ink-soft"
          )}
        >
          {task.title}
          {task.completed && (
            <span
              aria-hidden
              className="absolute top-1/2 left-0 h-0.5 w-full origin-left bg-ink-soft"
              style={{ animation: "strike 300ms ease-out both" }}
            />
          )}
        </p>
        {!compact && task.description && (
          <p className={cn("mt-0.5 line-clamp-2 text-sm text-ink-soft", task.completed && "opacity-70")}>
            {task.description}
          </p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-bold">
          <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5", category.chip)}>
            <CategoryIcon className="size-3" />
            {category.label}
          </span>
          <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-0.5", priority.chip)}>
            <span className="flex gap-px" aria-hidden>
              {[1, 2, 3].map((n) => (
                <span key={n} className={cn("size-1.5", n <= priority.pips ? "bg-current" : "bg-current/25")} />
              ))}
            </span>
            {priority.label}
          </span>
          {due && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-2 py-0.5",
                overdue ? "bg-destructive/15 text-destructive" : "bg-muted text-ink-soft"
              )}
            >
              <Clock className="size-3" />
              {overdue ? `Overdue · ${due}` : due}
            </span>
          )}
        </div>
      </div>

      <div className="-my-1 flex shrink-0 flex-col gap-0.5 opacity-100 sm:my-0 sm:flex-row transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        <Button variant="ghost" size="icon-sm" aria-label={`Edit "${task.title}"`} onClick={() => openEdit(task)}>
          <Pencil />
        </Button>
        <ConfirmDialog
          title="Delete this task?"
          description={`"${task.title}" will be removed from your planner.`}
          onConfirm={() => remove(task.id)}
          trigger={
            <Button variant="ghost" size="icon-sm" aria-label={`Delete "${task.title}"`} className="hover:bg-coral-300/40">
              <Trash2 />
            </Button>
          }
        />
      </div>
    </li>
  )
})
