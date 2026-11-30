import {
  addDays,
  differenceInCalendarDays,
  format,
  isValid,
  parse,
  parseISO,
} from "date-fns"

/** Calendar dates are stored as local "yyyy-MM-dd" keys so they never drift across time zones. */
export type DateKey = string

export const toDateKey = (date: Date): DateKey => format(date, "yyyy-MM-dd")

export const todayKey = (): DateKey => toDateKey(new Date())

export const fromDateKey = (key: DateKey): Date => parseISO(key)

export const isDateKey = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(parseISO(value))

export const isTimeValue = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value)

export const shiftDateKey = (key: DateKey, days: number): DateKey =>
  toDateKey(addDays(fromDateKey(key), days))

export function formatTime(time: string) {
  const parsed = parse(time, "HH:mm", new Date())
  return isValid(parsed) ? format(parsed, "h:mm a") : time
}

/** Human-friendly relative label: "Today", "Tomorrow", "Yesterday", "Mon, Dec 3". */
export function relativeDayLabel(key: DateKey, reference: DateKey = todayKey()) {
  const diff = differenceInCalendarDays(fromDateKey(key), fromDateKey(reference))
  if (diff === 0) return "Today"
  if (diff === 1) return "Tomorrow"
  if (diff === -1) return "Yesterday"
  return format(fromDateKey(key), diff > -7 && diff < 7 ? "EEE, MMM d" : "MMM d, yyyy")
}

export function greetingFor(date: Date) {
  const hour = date.getHours()
  if (hour < 5) return { text: "Up late", icon: "moon" as const }
  if (hour < 12) return { text: "Good morning", icon: "sun" as const }
  if (hour < 17) return { text: "Good afternoon", icon: "cloud-sun" as const }
  if (hour < 21) return { text: "Good evening", icon: "sunset" as const }
  return { text: "Good night", icon: "moon" as const }
}
