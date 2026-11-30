import { ExternalLink } from "lucide-react"
import { formatTime } from "@/lib/date"
import { cn } from "@/lib/utils"
import type { GoogleEvent } from "../schema"

export function eventTimeLabel(e: GoogleEvent, day?: string) {
  if (e.allDay) return "All day"
  // Multi-day timed events: show "until" / "from" on the edge days.
  if (day && e.startKey !== e.endKey) {
    if (day === e.startKey) return `From ${formatTime(e.startTime!)}`
    if (day === e.endKey) return `Until ${formatTime(e.endTime!)}`
    return "All day"
  }
  return `${formatTime(e.startTime!)} – ${formatTime(e.endTime!)}`
}

/** Read-only row for an event that lives in the user's Google Calendar. */
export function GoogleEventItem({ event, day, compact }: { event: GoogleEvent; day?: string; compact?: boolean }) {
  const body = (
    <>
      <span aria-hidden className="w-1.5 shrink-0 self-stretch rounded-full" style={{ background: event.color }} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold">{event.title}</span>
        <span className="block truncate text-xs text-ink-soft">
          {eventTimeLabel(event, day)}
          {!compact && ` · ${event.calendarName}`}
        </span>
      </span>
      {event.htmlLink && <ExternalLink aria-hidden className="size-3.5 shrink-0 text-ink-soft opacity-0 transition-opacity group-hover:opacity-100" />}
    </>
  )
  const cls = cn(
    "group flex items-center gap-2.5 rounded-xl border-2 border-dashed border-line bg-paper px-3 py-2 text-sm",
    event.htmlLink && "transition-colors hover:border-ink-soft"
  )
  return event.htmlLink ? (
    <a href={event.htmlLink} target="_blank" rel="noopener noreferrer" className={cls} aria-label={`${event.title}, ${eventTimeLabel(event, day)}, open in Google Calendar`}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  )
}

/** Tiny Google "G" mark, drawn locally (no remote assets). */
export function GoogleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-4", className)}>
      <path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.1a11 11 0 0 0 0 9.9l3.7-2.8z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z" />
    </svg>
  )
}
