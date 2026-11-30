export type Mood = "sleepy" | "worried" | "content" | "happy" | "ecstatic"

export interface MoodInput {
  todayTotal: number
  todayDone: number
  overdue: number
  focusMinutesToday: number
}

export function moodFor({ todayTotal, todayDone, overdue, focusMinutesToday }: MoodInput): Mood {
  if (todayTotal > 0 && todayDone === todayTotal) return "ecstatic"
  if (overdue > 0 && todayDone === 0) return "worried"
  if (todayTotal === 0 && focusMinutesToday === 0) return "sleepy"
  const ratio = todayTotal === 0 ? 0.5 : todayDone / todayTotal
  if (ratio >= 0.5 || focusMinutesToday >= 25) return "happy"
  return "content"
}

const LINES: Record<Mood, string[]> = {
  sleepy: ["Zzz… add a task to wake me up!", "*yawn* What are we doing today?"],
  worried: ["A few tasks slipped by. Let's tackle one together?", "Eep! Something's overdue. One small step?"],
  content: ["Good start! Let's keep the ball of yarn rolling.", "I'm cheering for you!"],
  happy: ["Look at us go! More than halfway there!", "You're on a roll. Purr-fect!"],
  ecstatic: ["ALL DONE! You're amazing! ✿", "Every task cleared. Treat time?"],
}

/** Stable per-day line so the bubble doesn't flicker between renders. */
export function moodLine(mood: Mood, seed: number) {
  const options = LINES[mood]
  return options[seed % options.length]
}

export const MOOD_LABEL: Record<Mood, string> = {
  sleepy: "Sleepy",
  worried: "Worried",
  content: "Content",
  happy: "Happy",
  ecstatic: "Overjoyed",
}
