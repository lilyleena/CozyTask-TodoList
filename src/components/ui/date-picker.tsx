"use client"

import * as React from "react"
import { format } from "date-fns"
import { CalendarIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { fromDateKey, isDateKey, toDateKey, todayKey, type DateKey } from "@/lib/date"
import { cn } from "@/lib/utils"

interface DatePickerProps {
  id?: string
  /** "yyyy-MM-dd" key, or "" when no date is set. */
  value: DateKey | ""
  onChange: (value: DateKey | "") => void
  onBlur?: () => void
  placeholder?: string
  className?: string
  "aria-invalid"?: boolean
}

/** shadcn Popover + Calendar date picker that reads and writes local date keys. */
export function DatePicker({
  id,
  value,
  onChange,
  onBlur,
  placeholder = "Pick a date",
  className,
  "aria-invalid": invalid,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const selected = value && isDateKey(value) ? fromDateKey(value) : undefined
  const [month, setMonth] = React.useState<Date>(selected ?? new Date())

  const pick = (next: DateKey | "") => {
    onChange(next)
    setOpen(false)
    onBlur?.()
  }

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (o) setMonth(selected ?? new Date())
        else onBlur?.()
      }}
    >
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          data-invalid={invalid || undefined}
          className={cn(
            "flex h-10 w-full min-w-0 items-center gap-2 rounded-xl border-2 border-line bg-paper px-3 text-left text-base transition-colors outline-none md:text-sm",
            "hover:border-ink-soft focus-visible:border-ink focus-visible:ring-4 focus-visible:ring-pink-100 data-[state=open]:border-ink",
            "data-invalid:border-destructive data-invalid:ring-3 data-invalid:ring-destructive/20",
            !selected && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="size-4 shrink-0 text-ink-soft" aria-hidden />
          <span className="flex-1 truncate">{selected ? format(selected, "EEE, MMM d, yyyy") : placeholder}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-auto gap-0 rounded-2xl border-2 border-ink bg-paper p-0 shadow-[0_4px_0_0_var(--ink)] ring-0"
      >
        <Calendar
          mode="single"
          selected={selected}
          month={month}
          onMonthChange={setMonth}
          onSelect={(d) => pick(d ? toDateKey(d) : "")}
          className="bg-transparent p-3 [--cell-size:--spacing(9)]"
          autoFocus
        />
        <div className="flex items-center justify-between gap-2 border-t-2 border-line px-3 py-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => pick("")} disabled={!selected}>
            <XIcon aria-hidden />
            Clear
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => pick(todayKey())}>
            Today
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
