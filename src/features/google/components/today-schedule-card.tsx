"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { SectionTitle } from "@/components/layout/page-header"
import { todayKey } from "@/lib/date"
import { useGoogleEvents } from "../use-google-events"
import { GoogleEventItem, GoogleMark } from "./google-event-item"

/** Today's Google Calendar events on the dashboard (only when connected). */
export function TodayScheduleCard() {
  const today = todayKey()
  const { enabled, loading, error, byDay } = useGoogleEvents(today, today)
  if (!enabled) return null
  const events = byDay.get(today) ?? []

  return (
    <section className="cozy-card p-5">
      <SectionTitle
        aside={
          <Link href="/calendar" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-pink-700 hover:bg-pink-100">
            Calendar <ArrowRight className="size-3" />
          </Link>
        }
      >
        <span className="flex items-center gap-2">
          <GoogleMark /> Today&apos;s schedule
        </span>
      </SectionTitle>
      {loading ? (
        <p className="text-sm text-ink-soft">Loading your events…</p>
      ) : error && events.length === 0 ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : events.length === 0 ? (
        <p className="text-sm text-ink-soft">No events today — your calendar is wide open ✿</p>
      ) : (
        <ul className="grid grid-cols-1 gap-2">
          {events.slice(0, 6).map((e) => (
            <li key={e.id}>
              <GoogleEventItem event={e} day={today} compact />
            </li>
          ))}
          {events.length > 6 && <li className="text-xs font-bold text-ink-soft">+{events.length - 6} more in Calendar</li>}
        </ul>
      )}
    </section>
  )
}
