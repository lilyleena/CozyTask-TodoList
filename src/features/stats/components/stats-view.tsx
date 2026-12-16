"use client"

import { useMemo, type ReactNode } from "react"
import { format, startOfWeek } from "date-fns"
import { CalendarHeart, CheckCheck, Flame, Timer } from "lucide-react"
import { PageHeader, SectionTitle } from "@/components/layout/page-header"
import { EmptyState } from "@/components/pixel/empty-state"
import { PixelProgress } from "@/components/pixel/pixel-progress"
import { relativeDayLabel } from "@/lib/date"
import { cn } from "@/lib/utils"
import { useToday } from "@/features/companion/use-companion"
import { useFocusStore } from "@/features/focus/store"
import { CATEGORIES, CATEGORY_MAP } from "@/features/tasks/constants"
import { completedDayKey } from "@/features/tasks/selectors"
import { useTaskStore } from "@/features/tasks/store"
import { useWeekOptions } from "@/features/settings/store"
import {
  categoryBreakdown,
  completionsByDay,
  focusMinutesSince,
  heatmapWeeks,
  lastNDays,
  mostProductiveWeekday,
  streaks,
} from "../lib/stats"

export function StatsView() {
  const tasks = useTaskStore((s) => s.tasks)
  const history = useFocusStore((s) => s.history)
  const { date, today, progress } = useToday()
  const { weekStartsOn } = useWeekOptions()

  const data = useMemo(() => {
    const byDay = completionsByDay(tasks)
    const week = lastNDays(byDay, 7, date)
    return {
      byDay,
      week,
      weekTotal: week.reduce((s, d) => s + d.count, 0),
      total: tasks.filter((t) => t.completed).length,
      streak: streaks(byDay, today),
      best: mostProductiveWeekday(tasks),
      categories: categoryBreakdown(tasks),
      heatmap: heatmapWeeks(byDay, date, 15, weekStartsOn),
      focusWeek: focusMinutesSince(history, startOfWeek(date, { weekStartsOn })),
      recent: tasks
        .filter((t) => t.completed && t.completedAt)
        .sort((a, b) => b.completedAt!.localeCompare(a.completedAt!))
        .slice(0, 6),
    }
  }, [tasks, history, date, today, weekStartsOn])

  return (
    <>
      <PageHeader title="Stats" subtitle="A gentle look at how your days have been going." />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatTile icon={<CheckCheck />} tint="bg-sage-100" label="Tasks completed" value={data.total} hint="all time" />
        <StatTile
          icon={<Flame />}
          tint="bg-coral-300/30"
          label="Current streak"
          value={`${data.streak.current}d`}
          hint={`best ${data.streak.best} day${data.streak.best === 1 ? "" : "s"}`}
        />
        <StatTile
          icon={<CalendarHeart />}
          tint="bg-pink-100"
          label="Most productive"
          value={data.best ? data.best.day.slice(0, 3) : "—"}
          hint={data.best ? `${data.best.count} tasks on ${data.best.day}s` : "complete a task to find out"}
        />
        <StatTile
          icon={<Timer />}
          tint="bg-butter-100"
          label="Focus this week"
          value={`${data.focusWeek}m`}
          hint={`${history.filter((h) => h.mode === "focus").length} sessions total`}
        />
      </div>

      <div className="mt-6 grid gap-6 [&>*]:min-w-0 md:grid-flow-dense md:grid-cols-2 xl:grid-cols-3">
        <section className="cozy-card p-5 sm:p-6 md:col-span-2">
          <SectionTitle aside={<span className="text-sm font-bold text-ink-soft">{data.weekTotal} this week</span>}>
            Last 7 days
          </SectionTitle>
          <WeeklyChart days={data.week} />
        </section>

        <section className="cozy-card p-5 sm:p-6">
          <SectionTitle>Today</SectionTitle>
          <p className="font-pixel text-5xl leading-none">{progress.percent}%</p>
          <p className="mt-1 mb-4 text-sm text-ink-soft">
            {progress.done} of {progress.total} of today&apos;s tasks done
          </p>
          <PixelProgress value={progress.percent} label="Today's completion" />

          <h3 className="font-pixel mt-6 mb-3">By category</h3>
          {data.total === 0 ? (
            <p className="text-sm text-ink-soft">Nothing completed yet.</p>
          ) : (
            <ul className="grid gap-2">
              {CATEGORIES.filter((c) => data.categories[c.id]).map((c) => {
                const n = data.categories[c.id] ?? 0
                return (
                  <li key={c.id} className="grid grid-cols-[5.5rem_1fr_2rem] items-center gap-2 text-sm font-bold">
                    <span className="flex items-center gap-1.5 truncate">
                      <c.icon className="size-3.5 shrink-0" /> {c.label}
                    </span>
                    <span className="h-3 overflow-hidden rounded-sm bg-muted">
                      <span
                        className={cn("block h-full transition-[width] duration-700", c.dot)}
                        style={{ width: `${(n / data.total) * 100}%` }}
                      />
                    </span>
                    <span className="text-right tabular-nums">{n}</span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="cozy-card p-5 sm:p-6 md:col-span-2">
          <SectionTitle aside={<HeatLegend />}>Completion history</SectionTitle>
          <Heatmap weeks={data.heatmap} />
        </section>

        <section className="cozy-card p-5 sm:p-6">
          <SectionTitle>Recently done</SectionTitle>
          {data.recent.length === 0 ? (
            <EmptyState compact art="cat" title="No wins logged yet" message="Your finished tasks will show up here." />
          ) : (
            <ul className="grid grid-cols-1 gap-2">
              {data.recent.map((t) => (
                <li key={t.id} className="flex items-center gap-2 text-sm">
                  <span className={cn("size-2.5 shrink-0 rounded-sm", CATEGORY_MAP[t.category].dot)} aria-hidden />
                  <span className="min-w-0 flex-1 truncate font-bold">{t.title}</span>
                  <span className="shrink-0 text-xs text-ink-soft">{relativeDayLabel(completedDayKey(t)!, today)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}

function StatTile({
  icon,
  label,
  value,
  hint,
  tint,
}: {
  icon: ReactNode
  label: string
  value: ReactNode
  hint: string
  tint: string
}) {
  return (
    <div className={cn("cozy-card p-4 sm:p-5", tint)}>
      <div className="flex items-center gap-2 text-sm font-bold text-ink-soft [&_svg]:size-4">
        {icon}
        {label}
      </div>
      <p className="font-pixel mt-2 text-3xl leading-none sm:text-4xl">{value}</p>
      <p className="mt-1.5 text-xs text-ink-soft">{hint}</p>
    </div>
  )
}

function WeeklyChart({ days }: { days: { key: string; date: Date; count: number }[] }) {
  const max = Math.max(4, ...days.map((d) => d.count))
  const todayKey = days[days.length - 1]?.key
  return (
    <ul className="flex h-56 items-end gap-1.5 sm:gap-4" aria-label="Tasks completed per day, last 7 days">
      {days.map((d) => {
        const isToday = d.key === todayKey
        return (
          <li
            key={d.key}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
            aria-label={`${format(d.date, "EEEE")}: ${d.count} completed`}
          >
            <span className="font-pixel text-sm tabular-nums" aria-hidden>
              {d.count}
            </span>
            <div className="flex w-full max-w-14 flex-1 items-end">
              <div
                className={cn(
                  "w-full rounded-t-lg border-2 border-ink transition-[height] duration-700 ease-out",
                  isToday ? "bg-pink-500" : "bg-pink-300",
                  d.count === 0 && "border-dashed border-line bg-transparent"
                )}
                style={{ height: `${Math.max(6, (d.count / max) * 100)}%` }}
              >
                {d.count > 0 && <div className="h-1.5 w-full bg-white/40" />}
              </div>
            </div>
            <span className={cn("text-[11px] font-extrabold sm:text-xs", isToday ? "text-pink-700" : "text-ink-soft")} aria-hidden>
              <span className="sm:hidden">{format(d.date, "EEEEE")}</span>
              <span className="hidden sm:inline">{isToday ? "Today" : format(d.date, "EEE")}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}

const heatColor = (n: number) =>
  n === 0 ? "bg-muted" : n === 1 ? "bg-pink-100" : n === 2 ? "bg-pink-300" : n <= 4 ? "bg-pink-500" : "bg-pink-700"

function HeatLegend() {
  return (
    <span className="flex items-center gap-1 text-xs font-bold text-ink-soft" aria-hidden>
      Less
      {[0, 1, 2, 3, 5].map((n) => (
        <span key={n} className={cn("size-3 rounded-[3px] border border-ink/15", heatColor(n))} />
      ))}
      More
    </span>
  )
}

/** Stable callback ref: on narrow screens the grid scrolls, so start at the most recent weeks. */
const scrollToEnd = (el: HTMLDivElement | null) => {
  if (el) el.scrollLeft = el.scrollWidth
}

function Heatmap({ weeks }: { weeks: { key: string; date: Date; count: number; future: boolean }[][] }) {
  return (
    <div ref={scrollToEnd} className="overflow-x-auto pb-1">
      <div className="flex w-max gap-1.5">
        <div className="mr-1 grid grid-rows-7 gap-1.5 text-[10px] font-bold text-ink-soft" aria-hidden>
          {weeks[0].map((d, i) => (i % 2 === 0 ? format(d.date, "EEE") : "")).map((l, i) => (
            <span key={i} className="flex h-4 items-center sm:h-5">
              {l}
            </span>
          ))}
        </div>
        {weeks.map((week) => (
          <div key={week[0].key} className="grid grid-rows-7 gap-1.5">
            {week.map((d) => (
              <span
                key={d.key}
                title={d.future ? undefined : `${format(d.date, "MMM d")}: ${d.count} completed`}
                aria-label={d.future ? undefined : `${format(d.date, "MMMM d")}: ${d.count} completed`}
                role={d.future ? undefined : "img"}
                className={cn(
                  "size-4 rounded-[4px] border border-ink/15 sm:size-5",
                  d.future ? "border-dashed bg-transparent" : heatColor(d.count)
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
