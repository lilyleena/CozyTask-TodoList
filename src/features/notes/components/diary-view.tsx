"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useMemo } from "react"
import { format } from "date-fns"
import { BookHeart, ChevronLeft, ChevronRight, PenLine, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { SectionTitle } from "@/components/layout/page-header"
import { EmptyState } from "@/components/pixel/empty-state"
import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import { useNow } from "@/hooks/use-now"
import { fromDateKey, isDateKey, relativeDayLabel, shiftDateKey, todayKey, type DateKey } from "@/lib/date"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/features/account/auth-store"
import { MOOD_IDS, MOODS, type DiaryEntry } from "../schema"
import { useNotesStore } from "../store"
import { DailyPrompt, MoodCalendar } from "./diary-extras"
import { MoodFace } from "./mood-face"
import { RichEditor } from "./rich-editor"

const hrefFor = (date: DateKey) => `/notes/diary?date=${date}`

export function DiaryView() {
  const router = useRouter()
  const param = useSearchParams().get("date")
  // Re-renders over time, so "today" moves on if the page is left open past midnight.
  useNow()
  const today = todayKey()
  const date = param && isDateKey(param) && param <= today ? param : today

  const diary = useNotesStore((s) => s.diary)
  const generation = useNotesStore((s) => s.generation)
  const entry = diary.find((e) => e.date === date)

  const past = useMemo(
    () => diary.filter((e) => e.text || e.mood).sort((a, b) => b.date.localeCompare(a.date)),
    [diary]
  )

  const start = async () => {
    if (!(await useAuthStore.getState().requireSignIn(undefined, "write in your diary"))) return
    useNotesStore.getState().addDiaryEntry(date)
  }

  const remove = () => {
    const removed = useNotesStore.getState().deleteDiaryEntry(date)
    if (!removed) return
    toast("Diary entry deleted", {
      description: format(fromDateKey(date), "MMMM d, yyyy"),
      action: { label: "Undo", onClick: () => useNotesStore.getState().restoreDiaryEntry(removed) },
    })
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <article className="cozy-card min-w-0 p-4 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <Button variant="outline" size="icon" aria-label="Previous day" onClick={() => router.replace(hrefFor(shiftDateKey(date, -1)))}>
            <ChevronLeft />
          </Button>
          <DatePicker
            value={date}
            onChange={(next) => router.replace(hrefFor(next && next <= today ? next : today))}
            className="max-w-64"
          />
          <Button variant="outline" size="icon" aria-label="Next day" disabled={date >= today} onClick={() => router.replace(hrefFor(shiftDateKey(date, 1)))}>
            <ChevronRight />
          </Button>
        </div>

        {entry ? (
          <>
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <h2 className="font-pixel text-2xl text-ink">Dear diary…</h2>
                <p className="text-sm text-ink-soft">{format(fromDateKey(date), "EEEE, MMMM d, yyyy")}</p>
              </div>
              <Button variant="ghost" size="icon-sm" aria-label="Delete this entry" title="Delete" onClick={remove}>
                <Trash2 />
              </Button>
            </div>

            <fieldset className="mb-4">
              <legend className="mb-2 text-sm font-bold">How was your day?</legend>
              <div className="flex flex-wrap gap-2">
                {MOOD_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={entry.mood === id}
                    onClick={() => useNotesStore.getState().updateDiaryEntry(date, { mood: entry.mood === id ? null : id })}
                    className={cn(
                      "flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1.5 text-xs font-bold transition-all",
                      entry.mood === id
                        ? "border-ink bg-butter-300 shadow-[0_2px_0_0_var(--ink)]"
                        : "border-line bg-paper text-ink-soft hover:border-ink-soft"
                    )}
                  >
                    <MoodFace mood={id} className="h-7" />
                    {MOODS[id].label}
                  </button>
                ))}
              </div>
            </fieldset>

            <DailyPrompt key={date} date={date} />

            <RichEditor
              key={`${date}:${generation}`}
              initialContent={entry.content}
              onChange={(content, text) => useNotesStore.getState().updateDiaryEntry(date, { content, text })}
              placeholder="What happened today? How did it feel?"
              label="Diary entry"
            />
          </>
        ) : (
          <EmptyState
            title={date === today ? "A fresh page for today" : "Nothing written this day"}
            message={date === today ? "Take a minute to write down how your day went." : "You can still write about it."}
            art={date === today ? "cat" : "sprout"}
            action={
              <Button onClick={start}>
                <PenLine /> Start writing
              </Button>
            }
          />
        )}
      </article>

      <aside className="grid min-w-0 grid-cols-1 content-start gap-5">
        <MoodCalendar entries={past} selected={date} today={today} hrefFor={hrefFor} />
        <div className="min-w-0">
        <SectionTitle>Past entries</SectionTitle>
        {past.length === 0 ? (
          <p className="text-sm text-ink-soft">Your diary entries will collect here.</p>
        ) : (
          <ul className="grid grid-cols-1 gap-2">
            {past.map((e) => (
              <li key={e.date} className="min-w-0">
                <EntryLink entry={e} active={e.date === date} />
              </li>
            ))}
          </ul>
        )}
        </div>
      </aside>
    </div>
  )
}

function EntryLink({ entry, active }: { entry: DiaryEntry; active: boolean }) {
  return (
    <Link
      href={hrefFor(entry.date)}
      replace
      aria-current={active ? "date" : undefined}
      className={cn(
        "flex gap-2.5 rounded-2xl border-2 p-3 transition-all",
        active ? "border-ink bg-pink-100 shadow-[0_3px_0_0_var(--ink)]" : "border-line bg-paper hover:border-ink-soft"
      )}
    >
      {entry.mood ? (
        <MoodFace mood={entry.mood} className="h-8 shrink-0 self-center" />
      ) : (
        <BookHeart className="size-8 shrink-0 self-center p-1 text-pink-700" aria-hidden />
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold">{relativeDayLabel(entry.date)}</span>
        <span className="block truncate text-xs text-ink-soft">{entry.text || MOODS[entry.mood ?? "okay"].label}</span>
      </span>
    </Link>
  )
}
