"use client"

import * as React from "react"
import { ClockIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { formatTime, isTimeValue } from "@/lib/date"
import { cn } from "@/lib/utils"

interface TimePickerProps {
  id?: string
  /** 24-hour "HH:mm", or "" when no time is set. */
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  disabled?: boolean
  placeholder?: string
  className?: string
  "aria-invalid"?: boolean
}

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1) // 1…12
const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5) // 00, 05 … 55
const pad = (n: number) => String(n).padStart(2, "0")

function split(value: string) {
  if (!isTimeValue(value)) return null
  const [h, m] = value.split(":").map(Number)
  return { hour12: h % 12 || 12, minute: m, pm: h >= 12 }
}

const join = (hour12: number, minute: number, pm: boolean) =>
  `${pad((hour12 % 12) + (pm ? 12 : 0))}:${pad(minute)}`

/** shadcn Popover with hour / minute / AM-PM columns; reads and writes "HH:mm". */
export function TimePicker({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  placeholder = "Pick a time",
  className,
  "aria-invalid": invalid,
}: TimePickerProps) {
  const [open, setOpen] = React.useState(false)
  const parts = split(value)
  // Unset times start the columns at 9:00 AM — a friendlier default than midnight.
  const current = parts ?? { hour12: 9, minute: 0, pm: false }
  // Keep a stored off-grid minute (e.g. 07) selectable alongside the 5-minute steps.
  const minutes = parts && !MINUTES.includes(parts.minute) ? [...MINUTES, parts.minute].sort((a, b) => a - b) : MINUTES

  const set = (next: Partial<typeof current>) => {
    const t = { ...current, ...next }
    onChange(join(t.hour12, t.minute, t.pm))
  }

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) onBlur?.()
      }}
    >
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          disabled={disabled}
          data-invalid={invalid || undefined}
          className={cn(
            "flex h-10 w-full min-w-0 items-center gap-2 rounded-xl border-2 border-line bg-paper px-3 text-left text-base transition-colors outline-none md:text-sm",
            "hover:border-ink-soft focus-visible:border-ink focus-visible:ring-4 focus-visible:ring-pink-100 data-[state=open]:border-ink",
            "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50",
            "data-invalid:border-destructive data-invalid:ring-3 data-invalid:ring-destructive/20",
            !parts && "text-muted-foreground",
            className
          )}
        >
          <ClockIcon className="size-4 shrink-0 text-ink-soft" aria-hidden />
          <span className="flex-1 truncate">{parts ? formatTime(value) : placeholder}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-auto gap-0 rounded-2xl border-2 border-ink bg-paper p-0 shadow-[0_4px_0_0_var(--ink)] ring-0"
      >
        <div className="flex divide-x-2 divide-line p-2">
          <Column label="Hour" items={HOURS} selected={parts ? current.hour12 : null} format={String} onPick={(hour12) => set({ hour12 })} open={open} />
          <Column label="Minute" items={minutes} selected={parts ? current.minute : null} format={pad} onPick={(minute) => set({ minute })} open={open} />
          <Column
            label="AM or PM"
            items={[0, 1]}
            selected={parts ? Number(current.pm) : null}
            format={(n) => (n ? "PM" : "AM")}
            onPick={(n) => set({ pm: n === 1 })}
            open={open}
          />
        </div>
        <div className="flex items-center justify-between gap-2 border-t-2 border-line px-3 py-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!parts}
            onClick={() => {
              onChange("")
              setOpen(false)
            }}
          >
            <XIcon aria-hidden />
            Clear
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
            Done
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function Column({
  label,
  items,
  selected,
  format,
  onPick,
  open,
}: {
  label: string
  items: number[]
  selected: number | null
  format: (n: number) => string
  onPick: (n: number) => void
  open: boolean
}) {
  const listRef = React.useRef<HTMLDivElement>(null)

  // Bring the chosen value into view each time the popover opens.
  React.useEffect(() => {
    if (!open) return
    const list = listRef.current
    const el = list?.querySelector<HTMLElement>("[data-selected=true]")
    // Scroll only this column — scrollIntoView would also scroll the dialog behind it.
    if (list && el) list.scrollTop = el.offsetTop - list.clientHeight / 2 + el.offsetHeight / 2
  }, [open])

  return (
    <div ref={listRef} role="listbox" aria-label={label} className="relative flex max-h-56 flex-col gap-1 overflow-y-auto px-1.5 [scrollbar-width:thin]">
      {items.map((n) => {
        const active = n === selected
        return (
          <Button
            key={n}
            type="button"
            role="option"
            aria-selected={active}
            data-selected={active}
            variant={active ? "default" : "ghost"}
            size="sm"
            className={cn("h-9 w-12 shrink-0 text-sm tabular-nums", active ? "shadow-[0_2px_0_0_var(--ink)]" : "font-normal")}
            onClick={() => onPick(n)}
          >
            {format(n)}
          </Button>
        )
      })}
    </div>
  )
}
