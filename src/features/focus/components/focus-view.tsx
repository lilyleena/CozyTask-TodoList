"use client"

import { format, isToday } from "date-fns"
import { Minus, Pause, Play, Plus, RotateCcw, SkipForward, Trash2 } from "lucide-react"
import { PageHeader, SectionTitle } from "@/components/layout/page-header"
import { ConfirmDialog } from "@/components/pixel/confirm-dialog"
import { EmptyState } from "@/components/pixel/empty-state"
import { PixelProgress } from "@/components/pixel/pixel-progress"
import { PixelSprite } from "@/components/pixel/pixel-sprite"
import { TOMATO } from "@/components/pixel/sprites"
import { Button } from "@/components/ui/button"
import { useNow } from "@/hooks/use-now"
import { cn } from "@/lib/utils"
import { formatClock } from "../format"
import { BlockerCard } from "./blocker-card"
import { MODE_META, remainingOf, SETTING_LIMITS, useFocusStore, type TimerMode } from "../store"

const MODE_STYLE: Record<TimerMode, { bg: string; fill: string }> = {
  focus: { bg: "bg-coral-300/35", fill: "bg-coral-500" },
  short: { bg: "bg-sage-100", fill: "bg-sage-500" },
  long: { bg: "bg-sky-100", fill: "bg-sky-300" },
}

export function FocusView() {
  return (
    <>
      <PageHeader title="Focus" subtitle="Work in cozy little sprints. Each focus minute earns Mochi 1 XP." />
      <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-[minmax(0,1fr)_340px]">
        <TimerCard />
        <div className="grid gap-6 [&>*]:min-w-0 md:grid-cols-2 xl:grid-cols-1 xl:grid-rows-[auto_1fr]">
          <SettingsCard />
          <HistoryCard />
        </div>
        <div className="xl:col-span-2">
          <BlockerCard />
        </div>
      </div>
    </>
  )
}

function TimerCard() {
  const s = useFocusStore()
  const running = s.status === "running"
  useNow(250, running)

  const total = s.settings[s.mode] * 60_000
  const remaining = remainingOf(s)
  const elapsedPct = total === 0 ? 0 : ((total - remaining) / total) * 100
  const style = MODE_STYLE[s.mode]
  const inCycle = s.cycleCount % s.settings.longEvery

  return (
    <section className={cn("cozy-card flex flex-col justify-center p-5 transition-colors duration-500 sm:p-8", style.bg)}>
      <div role="group" aria-label="Timer mode" className="mx-auto flex w-fit flex-wrap justify-center gap-1 rounded-2xl border-2 border-ink bg-paper p-1">
        {(Object.keys(MODE_META) as TimerMode[]).map((m) => (
          <button
            key={m}
            aria-pressed={s.mode === m}
            onClick={() => s.setMode(m)}
            className={cn(
              "rounded-xl px-3 py-1.5 text-sm font-bold transition-colors sm:px-4",
              s.mode === m ? "bg-pink-300" : "text-ink-soft hover:bg-pink-50"
            )}
          >
            {MODE_META[m].label}
          </button>
        ))}
      </div>

      <div className="mt-8 flex flex-col items-center">
        <PixelSprite
          grid={TOMATO.grid}
          palette={TOMATO.palette}
          className={cn("h-16 transition-transform", running && "animate-bob")}
        />
        <p
          className="font-pixel mt-4 text-7xl leading-none font-bold tracking-wider tabular-nums sm:text-8xl"
          role="timer"
          aria-live="off"
          aria-label={`${formatClock(remaining)} remaining`}
        >
          {formatClock(remaining)}
        </p>
        <p className="mt-2 font-bold text-ink-soft">
          {s.status === "paused" ? "Paused" : running ? (s.mode === "focus" ? "Stay with it…" : "Breathe and stretch ✿") : "Ready when you are"}
        </p>

        <PixelProgress value={elapsedPct} fill={style.fill} className="mt-6 max-w-md" label="Session progress" />

        <div className="mt-8 flex items-center gap-3">
          <Button variant="outline" size="icon-lg" aria-label="Reset timer" onClick={s.reset} disabled={s.status === "idle"}>
            <RotateCcw />
          </Button>
          {running ? (
            <Button size="lg" className="min-w-36" onClick={s.pause}>
              <Pause className="fill-current" /> Pause
            </Button>
          ) : (
            <Button size="lg" className="min-w-36" onClick={s.start}>
              <Play className="fill-current" /> {s.status === "paused" ? "Resume" : "Start"}
            </Button>
          )}
          <Button variant="outline" size="icon-lg" aria-label="Skip to next session" onClick={s.skip}>
            <SkipForward />
          </Button>
        </div>

        <div className="mt-8 flex items-center gap-2 text-sm font-bold text-ink-soft">
          <span>Until long break</span>
          <span className="flex gap-1">
            {Array.from({ length: s.settings.longEvery }, (_, i) => (
              <PixelSprite
                key={i}
                grid={TOMATO.grid}
                palette={TOMATO.palette}
                className={cn("h-4", i < inCycle ? "" : "opacity-25 grayscale")}
              />
            ))}
          </span>
        </div>
      </div>
    </section>
  )
}

function Stepper({
  label,
  value,
  min,
  max,
  unit,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  unit: string
  onChange: (n: number) => void
}) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n))
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <span className="text-sm font-bold">{label}</span>
      <div className="ml-auto flex items-center gap-1.5">
        <Button variant="outline" size="icon-xs" aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(clamp(value - 1))}>
          <Minus />
        </Button>
        <label className="sr-only" htmlFor={`stepper-${label}`}>
          {label} ({unit})
        </label>
        <input
          id={`stepper-${label}`}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            const n = Number(e.target.value)
            if (Number.isFinite(n) && e.target.value !== "") onChange(clamp(Math.round(n)))
          }}
          className="font-pixel h-7 w-12 rounded-lg border-2 border-line bg-paper text-center tabular-nums outline-none focus-visible:border-ink [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        <Button variant="outline" size="icon-xs" aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => onChange(clamp(value + 1))}>
          <Plus />
        </Button>
        <span className="w-7 text-xs text-ink-soft">{unit}</span>
      </div>
    </div>
  )
}

function SettingsCard() {
  const settings = useFocusStore((s) => s.settings)
  const update = useFocusStore((s) => s.updateSettings)
  const status = useFocusStore((s) => s.status)

  return (
    <section className="cozy-card p-5">
      <SectionTitle>Durations</SectionTitle>
      <div className="grid gap-3">
        {(Object.keys(MODE_META) as TimerMode[]).map((m) => (
          <Stepper
            key={m}
            label={MODE_META[m].label}
            value={settings[m]}
            min={SETTING_LIMITS[m][0]}
            max={SETTING_LIMITS[m][1]}
            unit="min"
            onChange={(n) => update({ [m]: n })}
          />
        ))}
        <Stepper
          label="Long break every"
          value={settings.longEvery}
          min={SETTING_LIMITS.longEvery[0]}
          max={SETTING_LIMITS.longEvery[1]}
          unit="rnds"
          onChange={(n) => update({ longEvery: n })}
        />
      </div>
      {status !== "idle" && (
        <p className="mt-3 text-xs text-ink-soft">Changes apply from the next session.</p>
      )}
    </section>
  )
}

function HistoryCard() {
  const history = useFocusStore((s) => s.history)
  const clear = useFocusStore((s) => s.clearHistory)
  const todays = history.filter((h) => h.mode === "focus" && isToday(new Date(h.completedAt)))
  const minutes = todays.reduce((sum, h) => sum + h.minutes, 0)

  return (
    <section className="cozy-card p-5">
      <SectionTitle
        aside={
          history.length > 0 && (
            <ConfirmDialog
              title="Clear focus history?"
              description="All logged sessions will be removed. XP you've earned stays with Mochi."
              confirmLabel="Clear history"
              onConfirm={clear}
              trigger={
                <Button variant="ghost" size="icon-sm" aria-label="Clear focus history">
                  <Trash2 />
                </Button>
              }
            />
          )
        }
      >
        Session log
      </SectionTitle>

      <div className="mb-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-muted p-3">
          <p className="font-pixel text-2xl leading-none">{todays.length}</p>
          <p className="text-xs font-bold text-ink-soft">focus sessions today</p>
        </div>
        <div className="rounded-xl bg-muted p-3">
          <p className="font-pixel text-2xl leading-none">{minutes}m</p>
          <p className="text-xs font-bold text-ink-soft">focused today</p>
        </div>
      </div>

      {history.length === 0 ? (
        <EmptyState compact art="cat" title="No sessions yet" message="Finish a focus round and it'll appear here." />
      ) : (
        <ul className="grid max-h-72 gap-1.5 overflow-y-auto pr-1">
          {history.slice(0, 30).map((h) => (
            <li key={h.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm odd:bg-muted/60">
              <span className={cn("size-2.5 shrink-0 rounded-sm", MODE_STYLE[h.mode].fill)} aria-hidden />
              <span className="flex-1 font-bold">{MODE_META[h.mode].label}</span>
              <span className="tabular-nums">{h.minutes}m</span>
              <span className="shrink-0 text-right text-xs whitespace-nowrap text-ink-soft">
                {format(new Date(h.completedAt), isToday(new Date(h.completedAt)) ? "'Today' h:mm a" : "MMM d · h:mm a")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
