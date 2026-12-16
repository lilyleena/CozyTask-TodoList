"use client"

import { useMemo, useState } from "react"
import {
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns"
import { ChevronLeft, ChevronRight, Plus, RefreshCw } from "lucide-react"
import { PageHeader } from "@/components/layout/page-header"
import { PixelProgress } from "@/components/pixel/pixel-progress"
import { Button } from "@/components/ui/button"
import { fromDateKey, relativeDayLabel, toDateKey, todayKey, type DateKey } from "@/lib/date"
import { cn } from "@/lib/utils"
import { TaskList } from "@/features/tasks/components/task-list"
import { CATEGORY_MAP } from "@/features/tasks/constants"
import { useTaskEditor } from "@/features/tasks/editor-store"
import { progressOf, tasksOnDay } from "@/features/tasks/selectors"
import { useTaskStore } from "@/features/tasks/store"
import type { Task } from "@/features/tasks/types"
import { useWeekOptions } from "@/features/settings/store"
import { ConnectGoogleButton, SyncStatusLine } from "@/features/google/components/google-connect"
import { GoogleEventItem, GoogleMark } from "@/features/google/components/google-event-item"
import type { GoogleEvent } from "@/features/google/schema"
import { isConnected, useGoogleStore } from "@/features/google/store"
import { useGoogleEvents } from "@/features/google/use-google-events"

type View = "month" | "week"

export function CalendarView() {
  const tasks = useTaskStore((s) => s.tasks)
  const today = todayKey()
  const [view, setView] = useState<View>("month")
  const [cursor, setCursor] = useState(() => new Date())
  const [selected, setSelected] = useState<DateKey>(today)
  const WEEK_OPTS = useWeekOptions()

  const byDay = useMemo(() => {
    const map = new Map<DateKey, Task[]>()
    for (const t of tasks) {
      if (!t.dueDate) continue
      map.set(t.dueDate, [...(map.get(t.dueDate) ?? []), t])
    }
    return map
  }, [tasks])

  const days = useMemo(() => {
    const start = view === "month" ? startOfWeek(startOfMonth(cursor), WEEK_OPTS) : startOfWeek(cursor, WEEK_OPTS)
    const end = view === "month" ? endOfWeek(endOfMonth(cursor), WEEK_OPTS) : endOfWeek(cursor, WEEK_OPTS)
    return eachDayOfInterval({ start, end })
  }, [cursor, view, WEEK_OPTS])

  const rangeStart = toDateKey(days[0])
  const rangeEnd = toDateKey(days[days.length - 1])
  const google = useGoogleEvents(rangeStart, rangeEnd)
  // The day panel reuses the range fetch when the selected day is visible.
  const selectedInRange = selected >= rangeStart && selected <= rangeEnd
  const panelGoogle = useGoogleEvents(selectedInRange ? rangeStart : selected, selectedInRange ? rangeEnd : selected)

  const step = (dir: 1 | -1) => setCursor((c) => (view === "month" ? addMonths(c, dir) : addWeeks(c, dir)))
  const goToday = () => {
    setCursor(new Date())
    setSelected(today)
  }

  const label =
    view === "month"
      ? format(cursor, "MMMM yyyy")
      : `${format(days[0], "MMM d")} – ${format(days[6], isSameMonth(days[0], days[6]) ? "d, yyyy" : "MMM d, yyyy")}`

  return (
    <>
      <PageHeader
        title="Calendar"
        subtitle="See what's coming and plan your days."
        actions={
          <div role="group" aria-label="Calendar view" className="flex rounded-xl border-2 border-ink bg-paper p-1">
            {(["month", "week"] as const).map((v) => (
              <button
                key={v}
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={cn(
                  "rounded-lg px-4 py-1 text-sm font-bold capitalize transition-colors",
                  view === v ? "bg-pink-300" : "text-ink-soft hover:bg-pink-50"
                )}
              >
                {v}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="cozy-card p-3 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-pixel text-xl sm:text-2xl" aria-live="polite">
              {label}
            </h2>
            <div className="flex items-center gap-1.5">
              <Button variant="outline" size="sm" onClick={goToday}>
                Today
              </Button>
              <Button variant="outline" size="icon-sm" aria-label={`Previous ${view}`} onClick={() => step(-1)}>
                <ChevronLeft />
              </Button>
              <Button variant="outline" size="icon-sm" aria-label={`Next ${view}`} onClick={() => step(1)}>
                <ChevronRight />
              </Button>
            </div>
          </div>

          <GoogleStrip loading={google.loading} error={google.error} onRefresh={google.refresh} />

          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {days.slice(0, 7).map((d) => (
              <div key={d.toISOString()} aria-hidden className="pb-1 text-center text-xs font-extrabold text-ink-soft uppercase">
                <span className="sm:hidden">{format(d, "EEEEE")}</span>
                <span className="hidden sm:inline">{format(d, "EEE")}</span>
              </div>
            ))}

            {days.map((d) => {
              const key = toDateKey(d)
              const dayTasks = byDay.get(key) ?? []
              const props = {
                date: d,
                dayKey: key,
                tasks: dayTasks,
                events: google.byDay.get(key) ?? NO_EVENTS,
                isToday: key === today,
                isSelected: key === selected,
                onSelect: () => setSelected(key),
              }
              return view === "month" ? (
                <MonthCell key={key} {...props} outside={!isSameMonth(d, cursor)} />
              ) : (
                <WeekCell key={key} {...props} />
              )
            })}
          </div>
        </section>

        <DayPanel
          day={selected}
          tasks={tasksOnDay(tasks, selected)}
          events={panelGoogle.byDay.get(selected) ?? NO_EVENTS}
          showEvents={panelGoogle.enabled}
          today={today}
        />
      </div>
    </>
  )
}

interface CellProps {
  date: Date
  dayKey: DateKey
  tasks: Task[]
  events: GoogleEvent[]
  isToday: boolean
  isSelected: boolean
  onSelect: () => void
}

const NO_EVENTS: GoogleEvent[] = []

function cellLabel(date: Date, tasks: Task[], events: GoogleEvent[]) {
  const open = tasks.filter((t) => !t.completed).length
  const parts = [tasks.length === 0 ? "no tasks" : `${tasks.length} tasks, ${open} open`]
  if (events.length) parts.push(`${events.length} Google event${events.length === 1 ? "" : "s"}`)
  return `${format(date, "EEEE, MMMM d")}: ${parts.join(", ")}`
}

function MonthCell({ date, tasks, events, isToday, isSelected, onSelect, outside }: CellProps & { outside: boolean }) {
  const allDone = tasks.length > 0 && tasks.every((t) => t.completed)
  return (
    <button
      aria-pressed={isSelected}
      aria-label={cellLabel(date, tasks, events)}
      onClick={onSelect}
      className={cn(
        "flex aspect-square flex-col items-center justify-start gap-1 rounded-xl border-2 p-1 transition-all sm:aspect-[1.1] sm:items-start sm:p-2",
        isSelected
          ? "border-ink bg-pink-100 shadow-[0_2px_0_0_var(--ink)]"
          : "border-transparent hover:border-line hover:bg-pink-50",
        outside && !isSelected && "opacity-40"
      )}
    >
      <span
        className={cn(
          "font-pixel grid size-7 place-items-center rounded-lg text-sm sm:text-base",
          isToday && "bg-pink-500 text-paper"
        )}
      >
        {format(date, "d")}
      </span>
      {tasks.length > 0 && (
        <span className="flex flex-wrap items-center justify-center gap-0.5 sm:justify-start" aria-hidden>
          {tasks.slice(0, 3).map((t) => (
            <span
              key={t.id}
              className={cn("size-1.5 rounded-[1px] sm:size-2", CATEGORY_MAP[t.category].dot, t.completed && "opacity-35")}
            />
          ))}
          {tasks.length > 3 && <span className="text-[10px] leading-none font-extrabold text-ink-soft">+{tasks.length - 3}</span>}
          {allDone && <span className="hidden text-[10px] leading-none font-extrabold text-sage-700 sm:inline">✓</span>}
        </span>
      )}
      {events.length > 0 && (
        // Google events: hollow rings in the calendar's colour, distinct from task squares.
        <span className="flex flex-wrap items-center justify-center gap-0.5 sm:justify-start" aria-hidden>
          {events.slice(0, 3).map((e) => (
            <span key={e.id} className="size-1.5 rounded-full border-[1.5px] sm:size-2" style={{ borderColor: e.color }} />
          ))}
          {events.length > 3 && <span className="text-[10px] leading-none font-extrabold text-ink-soft">+{events.length - 3}</span>}
        </span>
      )}
    </button>
  )
}

function WeekCell({ date, tasks, events, isToday, isSelected, onSelect }: CellProps) {
  const shownEvents = events.slice(0, 4)
  const taskSlots = Math.max(2, 7 - shownEvents.length)
  return (
    <button
      aria-pressed={isSelected}
      aria-label={cellLabel(date, tasks, events)}
      onClick={onSelect}
      className={cn(
        "flex min-h-40 flex-col gap-1.5 rounded-xl border-2 p-1.5 text-left transition-all sm:min-h-64 sm:p-2",
        isSelected ? "border-ink bg-pink-100 shadow-[0_2px_0_0_var(--ink)]" : "border-line bg-paper hover:border-ink-soft"
      )}
    >
      <span
        className={cn(
          "font-pixel grid size-7 place-items-center self-center rounded-lg sm:self-start",
          isToday && "bg-pink-500 text-paper"
        )}
      >
        {format(date, "d")}
      </span>
      {shownEvents.map((e) => (
        <span
          key={e.id}
          className="truncate rounded-md border-l-[3px] bg-paper px-1 py-0.5 text-[10px] leading-tight font-bold text-ink-soft sm:px-1.5 sm:text-xs"
          style={{ borderLeftColor: e.color }}
        >
          {!e.allDay && e.startKey === format(date, "yyyy-MM-dd") && <span className="hidden sm:inline">{e.startTime} </span>}
          {e.title}
        </span>
      ))}
      {events.length > shownEvents.length && (
        <span className="text-[10px] font-extrabold text-ink-soft">+{events.length - shownEvents.length} events</span>
      )}
      {tasks.slice(0, taskSlots).map((t) => (
        <span
          key={t.id}
          className={cn(
            "truncate rounded-md px-1 py-0.5 text-[10px] leading-tight font-bold sm:px-1.5 sm:text-xs",
            CATEGORY_MAP[t.category].chip,
            t.completed && "line-through opacity-50"
          )}
        >
          {t.title}
        </span>
      ))}
      {tasks.length > taskSlots && <span className="text-[10px] font-extrabold text-ink-soft">+{tasks.length - taskSlots} more</span>}
    </button>
  )
}

function DayPanel({
  day,
  tasks,
  events,
  showEvents,
  today,
}: {
  day: DateKey
  tasks: Task[]
  events: GoogleEvent[]
  showEvents: boolean
  today: DateKey
}) {
  const openCreate = useTaskEditor((s) => s.openCreate)
  const progress = progressOf(tasks)
  const date = fromDateKey(day)

  return (
    <aside className="cozy-card self-start p-4 sm:p-5 xl:sticky xl:top-10">
      <p className="text-sm font-bold text-ink-soft">{relativeDayLabel(day, today)}</p>
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-pixel text-2xl">{format(date, "EEEE, MMM d")}</h2>
        <Button size="icon-sm" aria-label={`Add task on ${format(date, "MMMM d")}`} onClick={() => openCreate({ dueDate: day })}>
          <Plus strokeWidth={3} />
        </Button>
      </div>

      {tasks.length > 0 && (
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-xs font-bold text-ink-soft">
            <span>
              {progress.done}/{progress.total} done
            </span>
            <span>{progress.percent}%</span>
          </div>
          <PixelProgress value={progress.percent} size="sm" label={`Progress for ${format(date, "MMMM d")}`} />
        </div>
      )}

      <div className="mt-4">
        <TaskList
          tasks={tasks}
          compact
          hideDate
          empty={{
            title: "A free day",
            message: "Nothing scheduled. Enjoy it, or plan something nice.",
            art: "sprout",
            action: (
              <Button size="sm" variant="secondary" onClick={() => openCreate({ dueDate: day })}>
                <Plus /> Plan a task
              </Button>
            ),
          }}
        />
      </div>

      {showEvents && (
        <div className="mt-5">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-extrabold text-ink-soft">
            <GoogleMark className="size-3.5" /> From Google Calendar
          </h3>
          {events.length === 0 ? (
            <p className="text-sm text-ink-soft">No events this day.</p>
          ) : (
            <ul className="grid grid-cols-1 gap-2">
              {events.map((e) => (
                <li key={e.id}>
                  <GoogleEventItem event={e} day={day} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </aside>
  )
}

/** Connection status above the grid: connect prompt, or sync status + refresh. */
function GoogleStrip({ loading, error, onRefresh }: { loading: boolean; error: string | null; onRefresh: () => void }) {
  const hasBridge = useGoogleStore((s) => Boolean(s.bridge && s.account))
  const attention = useGoogleStore((s) => s.attention)
  const connected = useGoogleStore(isConnected)
  const showEvents = useGoogleStore((s) => s.showEvents)

  if (!connected) {
    return (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-line bg-pink-50/60 px-4 py-3">
        <p className="min-w-0 flex-1 text-sm">
          {hasBridge ? (
            <>
              <b>Google Calendar needs attention.</b> {attention}
            </>
          ) : (
            <>
              <b>See everything in one place.</b> Connect Google Calendar to show your events here and keep tasks in sync.
            </>
          )}
        </p>
        <ConnectGoogleButton size="sm" label={hasBridge ? "Fix in Settings" : "Connect Google"} />
      </div>
    )
  }

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/60 px-3 py-2">
      <div className="flex min-w-0 items-center gap-2">
        <GoogleMark className="shrink-0" />
        <div className="min-w-0">
          <p className="truncate text-xs font-bold">
            {showEvents ? (loading ? "Loading Google events…" : error ? error : "Showing Google events") : "Google events hidden"}
          </p>
          <SyncStatusLine />
        </div>
      </div>
      {showEvents && (
        <Button variant="ghost" size="icon-sm" aria-label="Refresh Google events" onClick={onRefresh}>
          <RefreshCw className={cn(loading && "animate-spin")} />
        </Button>
      )}
    </div>
  )
}
