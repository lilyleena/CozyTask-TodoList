"use client"

import Link from "next/link"
import { useState } from "react"
import { getDayOfYear } from "date-fns"
import { ArrowRight, CalendarClock, Plus, Shuffle } from "lucide-react"
import { SectionTitle } from "@/components/layout/page-header"
import { EmptyState } from "@/components/pixel/empty-state"
import { Button } from "@/components/ui/button"
import { formatTime, relativeDayLabel, shiftDateKey } from "@/lib/date"
import { cn } from "@/lib/utils"
import { CompanionWidget } from "@/features/companion/components/companion-widget"
import { TodayScheduleCard } from "@/features/google/components/today-schedule-card"
import { useToday } from "@/features/companion/use-companion"
import { QuickAdd } from "@/features/tasks/components/quick-add"
import { TaskList } from "@/features/tasks/components/task-list"
import { CATEGORY_MAP } from "@/features/tasks/constants"
import { useTaskEditor } from "@/features/tasks/editor-store"
import { upcomingTasks } from "@/features/tasks/selectors"
import { useTaskStore } from "@/features/tasks/store"
import { MOTIVATIONS } from "../motivation"
import { TodayHero } from "./today-hero"

export function DashboardView() {
  const { list } = useToday()

  return (
    <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-3">
      <div className="grid content-start gap-6 [&>*]:min-w-0 xl:col-span-2">
        <TodayHero />

        <section className="cozy-card p-4 sm:p-6">
          <SectionTitle
            aside={
              <Link
                href="/tasks"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-bold text-pink-700 hover:bg-pink-100"
              >
                All tasks <ArrowRight className="size-3.5" />
              </Link>
            }
          >
            Today&apos;s tasks
          </SectionTitle>
          <QuickAdd />
          <div className="mt-4">
            <TaskList
              tasks={list}
              compact
              hideDate
              empty={{
                title: "Nothing planned yet",
                message: "Add a tiny task above — even “drink water” counts!",
                art: "sprout",
              }}
            />
          </div>
        </section>
      </div>

      <div className="grid content-start gap-6 [&>*]:min-w-0 md:grid-cols-2 xl:grid-cols-1">
        <CompanionWidget />
        <TodayScheduleCard />
        <UpcomingCard />
        <MotivationCard />
      </div>
    </div>
  )
}

function UpcomingCard() {
  const { today } = useToday()
  const tasks = useTaskStore((s) => s.tasks)
  const openCreate = useTaskEditor((s) => s.openCreate)
  const upcoming = upcomingTasks(tasks, today)

  return (
    <section className="cozy-card p-5">
      <SectionTitle
        aside={
          <Button variant="ghost" size="icon-sm" aria-label="Plan an upcoming task" onClick={() => openCreate({ dueDate: shiftDateKey(today, 1) })}>
            <Plus />
          </Button>
        }
      >
        Coming up
      </SectionTitle>
      {upcoming.length === 0 ? (
        <EmptyState compact art="cat" title="All clear ahead" message="No future tasks yet." />
      ) : (
        <ul className="grid grid-cols-1 gap-2">
          {upcoming.map((t) => {
            const cat = CATEGORY_MAP[t.category]
            return (
              <li key={t.id}>
                <button
                  onClick={() => useTaskEditor.getState().openEdit(t)}
                  className="flex w-full items-center gap-3 rounded-xl border-2 border-line bg-paper px-3 py-2 text-left transition-colors hover:border-ink"
                >
                  <span className={cn("size-2.5 shrink-0 rounded-sm", cat.dot)} aria-hidden />
                  <span className="min-w-0 flex-1 truncate font-bold">{t.title}</span>
                  <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-ink-soft">
                    <CalendarClock className="size-3" />
                    {relativeDayLabel(t.dueDate!, today)}
                    {t.dueTime && ` · ${formatTime(t.dueTime)}`}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function MotivationCard() {
  const { date } = useToday()
  const [offset, setOffset] = useState(0)
  const message = MOTIVATIONS[(getDayOfYear(date) + offset) % MOTIVATIONS.length]

  return (
    <section className="cozy-card relative overflow-hidden bg-butter-100 p-5 md:col-span-2 xl:col-span-1">
      <div className="flex items-start justify-between gap-2">
        <p className="font-pixel text-sm text-[#94701a]">Today&apos;s little note</p>
        <Button variant="ghost" size="icon-xs" aria-label="Show another note" onClick={() => setOffset((o) => o + 1)}>
          <Shuffle />
        </Button>
      </div>
      <p key={message} className="mt-2 animate-page-in text-lg leading-snug font-bold text-balance">
        “{message}”
      </p>
    </section>
  )
}
