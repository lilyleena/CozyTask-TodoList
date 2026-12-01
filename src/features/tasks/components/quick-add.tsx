"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { todayKey } from "@/lib/date"
import { useSettingsStore } from "@/features/settings/store"
import { useAuthStore } from "@/features/account/auth-store"
import { useTaskEditor } from "../editor-store"
import { quickAddSchema } from "../schema"
import { useTaskActions } from "../use-task-actions"
import type { TaskInput } from "../types"

interface QuickAddProps {
  /** Defaults applied to every quick-added task. Due today unless overridden. */
  defaults?: Partial<TaskInput>
  placeholder?: string
}

export function QuickAdd({ defaults, placeholder = "Add a task for today…" }: QuickAddProps) {
  const { create } = useTaskActions()
  const openCreate = useTaskEditor((s) => s.openCreate)
  const defaultCategory = useSettingsStore((s) => s.defaultCategory)
  const defaultPriority = useSettingsStore((s) => s.defaultPriority)

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(quickAddSchema),
    defaultValues: { title: "" },
    // Don't nag while typing; validate on submit, then live once there's an error.
    mode: "onSubmit",
    reValidateMode: "onChange",
  })

  const base = (title: string): TaskInput => ({
    title,
    description: "",
    category: defaultCategory,
    priority: defaultPriority,
    dueDate: todayKey(),
    dueTime: null,
    ...defaults,
  })

  const onSubmit = handleSubmit(async ({ title }) => {
    // Signed out: show the sign-in popup and keep the typed title in the box.
    if (!(await useAuthStore.getState().requireSignIn(base(title)))) return
    create(base(title))
    reset()
  })

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-1.5">
      <div className="flex gap-2">
        <label htmlFor="quick-add" className="sr-only">
          New task title
        </label>
        <Input
          id="quick-add"
          placeholder={placeholder}
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? "quick-add-error" : undefined}
          autoComplete="off"
          className="h-11"
          {...register("title")}
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-11"
          aria-label="Add with details"
          onClick={() => {
            openCreate(base(getValues("title").trim()))
            reset()
          }}
        >
          <SlidersHorizontal />
        </Button>
        <Button type="submit" size="icon" className="size-11" aria-label="Add task">
          <Plus strokeWidth={3} />
        </Button>
      </div>
      {errors.title && (
        <p role="alert" id="quick-add-error" className="text-xs font-bold text-destructive">
          {errors.title.message === "Give your task a name." ? "Type something first ✎" : errors.title.message}
        </p>
      )}
    </form>
  )
}
