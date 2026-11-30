"use client"

import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Minus, Plus } from "lucide-react"
import { toast } from "sonner"
import { FormField } from "@/components/form/form-field"
import { PixelSprite } from "@/components/pixel/pixel-sprite"
import { CAT_PALETTE, catGrid } from "@/components/pixel/sprites"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { shiftDateKey, todayKey } from "@/lib/date"
import { useCompanionStore } from "@/features/companion/store"
import { COMPANION_NAME_MAX } from "@/features/companion/schema"
import { useTaskStore } from "@/features/tasks/store"
import type { TaskInput } from "@/features/tasks/types"
import { USER_NAME_MAX, welcomeFormSchema } from "../schema"
import { useSettingsStore } from "../store"

function starterTasks(): TaskInput[] {
  const today = todayKey()
  return [
    { title: "Drink a glass of water", description: "", category: "health", priority: "low", dueDate: today, dueTime: null },
    {
      title: "Explore CozyTask",
      description: "Try the calendar, the focus timer and say hi to your companion!",
      category: "personal",
      priority: "medium",
      dueDate: today,
      dueTime: null,
    },
    { title: "Plan tomorrow's top 3", description: "", category: "work", priority: "high", dueDate: shiftDateKey(today, 1), dueTime: null },
  ]
}

/** First-run setup: name, companion, daily goal. Shown until completed or skipped. */
export function WelcomeDialog() {
  const onboarded = useSettingsStore((s) => s.onboarded)
  const update = useSettingsStore((s) => s.update)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(welcomeFormSchema),
    defaultValues: { userName: "", companionName: "Mochi", dailyGoal: 3, starterTasks: true },
  })

  const finish = () => update({ onboarded: true })

  const onSubmit = handleSubmit((v) => {
    const companion = useCompanionStore.getState()
    companion.rename(v.companionName)
    companion.setDailyGoal(v.dailyGoal)
    update({ userName: v.userName, onboarded: true })
    if (v.starterTasks && useTaskStore.getState().tasks.length === 0) {
      starterTasks().forEach((t) => useTaskStore.getState().addTask(t))
    }
    toast.success(`Welcome${v.userName ? `, ${v.userName}` : ""}! ✿`, { description: `${v.companionName} is happy to meet you.` })
  })

  return (
    <Dialog open={!onboarded} onOpenChange={(open) => !open && finish()}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-md" showCloseButton={false}>
        <form onSubmit={onSubmit} noValidate className="grid gap-5">
          <div className="flex flex-col items-center gap-3 text-center">
            <PixelSprite grid={catGrid("happy")} palette={CAT_PALETTE} className="h-20 animate-bob" />
            <DialogHeader className="items-center text-center">
              <DialogTitle className="text-2xl">Welcome to CozyTask!</DialogTitle>
              <DialogDescription>A cozy little planner. Let&apos;s set things up — it takes ten seconds.</DialogDescription>
            </DialogHeader>
          </div>

          <FormField label="What should we call you?" htmlFor="welcome-name" error={errors.userName?.message} optional>
            <Input id="welcome-name" autoFocus placeholder="Your name" maxLength={USER_NAME_MAX + 4} autoComplete="given-name" {...register("userName")} />
          </FormField>

          <FormField label="Name your companion" htmlFor="welcome-companion" error={errors.companionName?.message}>
            <Input id="welcome-companion" maxLength={COMPANION_NAME_MAX + 4} aria-invalid={!!errors.companionName} {...register("companionName")} />
          </FormField>

          <Controller
            control={control}
            name="dailyGoal"
            render={({ field }) => (
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold">Daily goal</p>
                  <p className="text-xs text-ink-soft">Tasks per day for a treat</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button type="button" variant="outline" size="icon-xs" aria-label="Lower daily goal" disabled={field.value <= 1} onClick={() => field.onChange(field.value - 1)}>
                    <Minus />
                  </Button>
                  <span className="font-pixel w-7 text-center text-lg tabular-nums" aria-live="polite">
                    {field.value}
                  </span>
                  <Button type="button" variant="outline" size="icon-xs" aria-label="Raise daily goal" disabled={field.value >= 10} onClick={() => field.onChange(field.value + 1)}>
                    <Plus />
                  </Button>
                </div>
              </div>
            )}
          />

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-line bg-pink-50 p-3 text-sm">
            <input type="checkbox" className="size-4 accent-pink-500" {...register("starterTasks")} />
            <span>
              <b>Add a few starter tasks</b>
              <span className="block text-xs text-ink-soft">So your planner doesn&apos;t feel empty.</span>
            </span>
          </label>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            <Button type="button" variant="ghost" onClick={finish}>
              Skip for now
            </Button>
            <Button type="submit">Let&apos;s go!</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
