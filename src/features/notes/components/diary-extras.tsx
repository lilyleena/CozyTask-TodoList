"use client"

import Link from "next/link"
import { useState } from "react"
import { addDays, addMonths, format, getDaysInMonth, startOfMonth } from "date-fns"
import { ChevronLeft, ChevronRight, Flame, Shuffle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { fromDateKey, shiftDateKey, toDateKey, type DateKey } from "@/lib/date"
import { cn } from "@/lib/utils"
import { useSettingsStore } from "@/features/settings/store"
import { MOODS, type DiaryEntry, type MoodId } from "../schema"
import { MoodFace } from "./mood-face"

const PROMPTS = [
  "What made you smile today?",
  "Name three things you're grateful for.",
  "What is something you learned today?",
  "Who did you enjoy talking to?",
  "What was the best thing you ate?",
  "What are you proud of, even if it's small?",
  "What has been on your mind lately?",
  "Describe today in five words.",
  "What would make tomorrow a good day?",
  "What song fits your day?",
  "What was hard today, and what helped?",
  "Write a note to yourself one year from now.",
  "Where would you love to be right now?",
  "What is one moment you want to remember?",
]

export function DailyPrompt({ date }: { date: DateKey }) {
  const [offset, setOffset] = useState(0)
  // The same day always opens on the same prompt; shuffling steps through the rest.
  const day = Math.floor(Date.parse(date) / 86_400_000)
  return (
    <div className="mb-4 flex items-center gap-3 rounded-2xl border-2 border-dashed border-butter-500 bg-butter-100 py-2 pr-2 pl-3">
      <span className="text-xl" aria-hidden>
        💭
      </span>
      <p className="min-w-0 flex-1 text-sm font-bold" aria-live="polite">
        {PROMPTS[(day + offset) % PROMPTS.length]}
      </p>
      <Button variant="ghost" size="icon-sm" aria-label="Another prompt" title="Another prompt" onClick={() => setOffset((n) => n + 1)}>
        <Shuffle />
      </Button>
    </div>
  )
}

const MOOD_COLORS: Record<MoodId, string> = {
  great: "bg-pink-300",
  good: "bg-butter-300",
  okay: "bg-sage-300",
  low: "bg-sky-300",
  rough: "bg-lilac-300",
}

/** Consecutive written days, counting back from today (or yesterday, while today is still blank). */
function streakOf(written: Set<DateKey>, today: DateKey) {
  let day = written.has(today) ? today : shiftDateKey(today, -1)
  let count = 0
  while (written.has(day)) {
    count++
    day = shiftDateKey(day, -1)
  }
  return count
}

interface MoodCalendarProps {
  /** Entries that have some text or a mood. */
  entries: DiaryEntry[]
  selected: DateKey
  today: DateKey
  hrefFor: (date: DateKey) => string
}

export function MoodCalendar({ entries, selected, today, hrefFor }: MoodCalendarProps) {
  const weekStartsOn = useSettingsStore((s) => s.weekStartsOn)
  const [view, setView] = useState({ selected, month: startOfMonth(fromDateKey(selected)) })
  // Follow the open entry when it moves to another day; the arrows browse freely in between.
  if (view.selected !== selected) setView({ selected, month: startOfMonth(fromDateKey(selected)) })
  const { month } = view
  const move = (by: number) => setView({ selected, month: addMonths(month, by) })

  const byDate = new Map(entries.map((e) => [e.date, e]))
  const streak = streakOf(new Set(byDate.keys()), today)
  const blanks = (month.getDay() - weekStartsOn + 7) % 7
  const days = Array.from({ length: getDaysInMonth(month) }, (_, i) => toDateKey(addDays(month, i)))
  const weekdays = Array.from({ length: 7 }, (_, i) => "SMTWTFS"[(i + weekStartsOn) % 7])

  return (
    <section className="cozy-card p-3" aria-label="Mood calendar">
      <div className="mb-2 flex items-center justify-between">
        <Button variant="ghost" size="icon-xs" aria-label="Previous month" onClick={() => move(-1)}>
          <ChevronLeft />
        </Button>
        <h2 className="font-pixel text-base">{format(month, "MMMM yyyy")}</h2>
        <Button variant="ghost" size="icon-xs" aria-label="Next month" disabled={toDateKey(addMonths(month, 1)) > today} onClick={() => move(1)}>
          <ChevronRight />
        </Button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {weekdays.map((d, i) => (
          <span key={i} className="text-[10px] font-bold text-ink-soft" aria-hidden>
            {d}
          </span>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {days.map((key, i) => {
          const entry = byDate.get(key)
          const mood = entry?.mood
          const cell = "grid aspect-square place-items-center rounded-lg border-2 text-xs font-bold"
          if (key > today)
            return (
              <span key={key} className={cn(cell, "border-transparent text-ink-soft/40")}>
                {i + 1}
              </span>
            )
          return (
            <Link
              key={key}
              href={hrefFor(key)}
              replace
              aria-label={`${format(fromDateKey(key), "MMMM d")}${mood ? `, ${MOODS[mood].label}` : entry ? ", written" : ""}`}
              aria-current={key === selected ? "date" : undefined}
              className={cn(
                cell,
                "transition-transform hover:scale-110",
                mood ? MOOD_COLORS[mood] : entry ? "bg-pink-50" : "bg-muted/60 text-ink-soft",
                key === selected ? "border-ink" : "border-transparent"
              )}
            >
              {mood ? <MoodFace mood={mood} className="w-[88%]" /> : i + 1}
            </Link>
          )
        })}
      </div>

      <p className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-peach-100 px-2 py-1.5 text-xs font-bold">
        <Flame className="size-4 text-coral-500" aria-hidden />
        {streak === 0 ? "Write today to start a streak" : `${streak} day${streak === 1 ? "" : "s"} writing streak`}
      </p>
    </section>
  )
}
