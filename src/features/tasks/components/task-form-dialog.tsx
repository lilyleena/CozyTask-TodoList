"use client"

import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FormField } from "@/components/form/form-field"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { TimePicker } from "@/components/ui/time-picker"
import { cn } from "@/lib/utils"
import { useSettingsStore } from "@/features/settings/store"
import { CATEGORIES, PRIORITIES } from "../constants"
import { useTaskEditor } from "../editor-store"
import { DESCRIPTION_MAX, taskFormSchema, TITLE_MAX, type TaskFormValues } from "../schema"
import type { Task, TaskInput } from "../types"
import { useTaskActions } from "../use-task-actions"

/** App-wide create/edit dialog, driven by `useTaskEditor`. */
export function TaskEditorDialog() {
  const { open, task, defaults, session, close } = useTaskEditor()
  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-lg">
        <TaskForm key={session} task={task} defaults={defaults} onDone={close} />
      </DialogContent>
    </Dialog>
  )
}

const toFormValues = (t: Partial<TaskInput>, fallback: Pick<TaskInput, "category" | "priority">): TaskFormValues => ({
  title: t.title ?? "",
  description: t.description ?? "",
  category: t.category ?? fallback.category,
  priority: t.priority ?? fallback.priority,
  dueDate: t.dueDate ?? "",
  dueTime: t.dueTime ?? "",
})

function TaskForm({ task, defaults, onDone }: { task: Task | null; defaults: Partial<TaskInput>; onDone: () => void }) {
  const { create, update } = useTaskActions()
  const defaultCategory = useSettingsStore((s) => s.defaultCategory)
  const defaultPriority = useSettingsStore((s) => s.defaultPriority)

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskFormSchema),
    defaultValues: toFormValues(task ?? defaults, { category: defaultCategory, priority: defaultPriority }),
    mode: "onTouched",
  })

  const title = useWatch({ control, name: "title" })
  const dueDate = useWatch({ control, name: "dueDate" })

  const onSubmit = handleSubmit((values) => {
    const input: TaskInput = {
      ...values,
      dueDate: values.dueDate || null,
      dueTime: values.dueDate && values.dueTime ? values.dueTime : null,
    }
    if (task) update(task.id, input)
    else create(input)
    onDone()
  })

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle>{task ? "Edit task" : "New task"}</DialogTitle>
        <DialogDescription>{task ? "Tweak the details below." : "What would you like to get done?"}</DialogDescription>
      </DialogHeader>

      <FormField label="Title" htmlFor="task-title" error={errors.title?.message} counter={`${title.length}/${TITLE_MAX}`}>
        <Input
          id="task-title"
          autoFocus
          placeholder="Water the plants"
          aria-invalid={!!errors.title}
          {...register("title")}
        />
      </FormField>

      <FormField label="Notes" htmlFor="task-desc" error={errors.description?.message} optional>
        <Textarea
          id="task-desc"
          placeholder="Anything to remember?"
          rows={3}
          maxLength={DESCRIPTION_MAX + 50}
          aria-invalid={!!errors.description}
          {...register("description")}
        />
      </FormField>

      <Controller
        control={control}
        name="category"
        render={({ field }) => (
          <fieldset className="grid gap-2">
            <legend className="mb-2 text-sm font-bold">Category</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CATEGORIES.map((c) => {
                const active = field.value === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => field.onChange(c.id)}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border-2 px-3 py-2 text-sm font-bold transition-all",
                      active ? cn("border-ink shadow-[0_2px_0_0_var(--ink)]", c.chip) : "border-line bg-paper text-ink-soft hover:border-ink-soft"
                    )}
                  >
                    <c.icon className="size-4" />
                    {c.label}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}
      />

      <Controller
        control={control}
        name="priority"
        render={({ field }) => (
          <fieldset className="grid gap-2">
            <legend className="mb-2 text-sm font-bold">Priority</legend>
            <div className="grid grid-cols-3 gap-2">
              {[...PRIORITIES].reverse().map((p) => {
                const active = field.value === p.id
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => field.onChange(p.id)}
                    className={cn(
                      "flex items-center justify-center gap-2 rounded-xl border-2 px-2 py-2 text-sm font-bold transition-all",
                      active ? cn("border-ink shadow-[0_2px_0_0_var(--ink)]", p.chip) : "border-line bg-paper text-ink-soft hover:border-ink-soft"
                    )}
                  >
                    <span className="flex gap-px" aria-hidden>
                      {[1, 2, 3].map((n) => (
                        <span key={n} className={cn("size-1.5", n <= p.pips ? "bg-current" : "bg-current/25")} />
                      ))}
                    </span>
                    {p.label}
                  </button>
                )
              })}
            </div>
          </fieldset>
        )}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Due date" htmlFor="task-date" error={errors.dueDate?.message} optional>
          <Controller
            control={control}
            name="dueDate"
            render={({ field }) => (
              <DatePicker
                id="task-date"
                value={field.value}
                onBlur={field.onBlur}
                aria-invalid={!!errors.dueDate}
                onChange={(next) => {
                  field.onChange(next)
                  if (!next) setValue("dueTime", "")
                }}
              />
            )}
          />
        </FormField>
        <FormField label="Time" htmlFor="task-time" error={errors.dueTime?.message} optional>
          <Controller
            control={control}
            name="dueTime"
            render={({ field }) => (
              <TimePicker
                id="task-time"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                disabled={!dueDate}
                aria-invalid={!!errors.dueTime}
              />
            )}
          />
        </FormField>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {task ? "Save changes" : "Add task"}
        </Button>
      </DialogFooter>
    </form>
  )
}
