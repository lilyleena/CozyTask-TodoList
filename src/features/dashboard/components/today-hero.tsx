"use client"

import { format } from "date-fns"
import { CloudSun, Moon, Sun, Sunset } from "lucide-react"
import { PixelProgress } from "@/components/pixel/pixel-progress"
import { PixelSprite } from "@/components/pixel/pixel-sprite"
import { HEART } from "@/components/pixel/sprites"
import { greetingFor } from "@/lib/date"
import { cn } from "@/lib/utils"
import { useCompanionStore } from "@/features/companion/store"
import { useToday } from "@/features/companion/use-companion"
import { completedOn } from "@/features/tasks/selectors"
import { useTaskStore } from "@/features/tasks/store"
import { useSettingsStore } from "@/features/settings/store"

const GREETING_ICON = { sun: Sun, "cloud-sun": CloudSun, sunset: Sunset, moon: Moon }

function progressCopy(done: number, total: number) {
  if (total === 0) return "Your day is a blank page. Add something small to begin!"
  if (done === total) return "Everything's done — time to relax ✿"
  if (done === 0) return "Let's knock out the first one together."
  const left = total - done
  return `${left} more to go. You're doing lovely.`
}

export function TodayHero() {
  const { date, today, progress } = useToday()
  const dailyGoal = useCompanionStore((s) => s.dailyGoal)
  const doneToday = useTaskStore((s) => completedOn(s.tasks, today))
  const userName = useSettingsStore((s) => s.userName)
  const greeting = greetingFor(date)
  const Icon = GREETING_ICON[greeting.icon]

  return (
    <section className="cozy-card flex flex-col gap-6 p-4 sm:flex-row sm:p-6">
      {/* tear-off calendar */}
      <div className="flex shrink-0 justify-center sm:block">
        <div className="w-32 overflow-hidden rounded-2xl border-2 border-ink bg-paper text-center shadow-[0_3px_0_0_var(--ink)]">
          <div className="relative bg-pink-300 px-6 py-1.5 text-xs font-extrabold tracking-wide text-ink uppercase">
            {format(date, "MMMM")}
            <span className="absolute top-1/2 left-2 size-2 -translate-y-1/2 rounded-full border-2 border-ink bg-paper" />
            <span className="absolute top-1/2 right-2 size-2 -translate-y-1/2 rounded-full border-2 border-ink bg-paper" />
          </div>
          <p className="font-pixel pt-1 text-6xl leading-none text-ink">{format(date, "d")}</p>
          <p className="pb-2 text-sm font-bold text-ink-soft">{format(date, "EEEE")}</p>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-5">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-ink-soft">
            <Icon className="size-4" /> {format(date, "EEEE, MMMM d, yyyy")}
          </p>
          <h1 className="font-pixel mt-1 text-3xl leading-tight text-balance wrap-anywhere sm:text-4xl">{greeting.text}
            {userName && <span className="text-pink-700">, {userName}</span>}!
          </h1>
          <p className="mt-1 text-ink-soft">{progressCopy(progress.done, progress.total)}</p>
        </div>

        <div>
          <div className="mb-2 flex items-end justify-between gap-2">
            <p className="font-bold">
              Daily progress{" "}
              <span className="text-ink-soft tabular-nums">
                · {progress.done}/{progress.total} tasks
              </span>
            </p>
            <p className="font-pixel text-2xl leading-none tabular-nums">{progress.percent}%</p>
          </div>
          <PixelProgress value={progress.percent} size="lg" label="Today's task completion" />
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold text-ink-soft">
            <span>Daily goal</span>
            <span className="flex gap-1" aria-label={`${Math.min(doneToday, dailyGoal)} of ${dailyGoal} completed`}>
              {Array.from({ length: dailyGoal }, (_, i) => (
                <PixelSprite
                  key={i}
                  grid={HEART.grid}
                  palette={HEART.palette}
                  className={cn("h-4 transition-all duration-300", i < doneToday ? "scale-100" : "scale-90 opacity-25 grayscale")}
                />
              ))}
            </span>
            {doneToday >= dailyGoal && <span className="text-pink-700">Goal reached! 🎁</span>}
          </div>
        </div>
      </div>
    </section>
  )
}
