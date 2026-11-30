"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { PixelProgress } from "@/components/pixel/pixel-progress"
import { MOOD_LABEL } from "../lib/mood"
import { useCompanionStore } from "../store"
import { useCompanion } from "../use-companion"
import { CompanionSprite } from "./companion-sprite"

/** Compact companion card for the dashboard. */
export function CompanionWidget() {
  const c = useCompanion()
  const poke = useCompanionStore((s) => s.poke)

  return (
    <section className="cozy-card relative overflow-hidden bg-gradient-to-b from-sage-100 to-paper p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-pixel text-lg leading-none">{c.name}</p>
          <p className="mt-1 text-xs font-bold text-ink-soft">
            Lv. {c.level} · {MOOD_LABEL[c.mood]}
          </p>
        </div>
        <Link
          href="/companion"
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-pink-700 hover:bg-pink-100"
        >
          Visit <ArrowRight className="size-3" />
        </Link>
      </div>

      <div className="mt-3 flex items-end gap-4">
        <button
          type="button"
          onClick={poke}
          aria-label={`Pet ${c.name}`}
          className="shrink-0 rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-pink-300"
        >
          <CompanionSprite mood={c.mood} accessories={c.accessories} className="size-24" />
        </button>
        <div className="relative mb-6 flex-1 rounded-xl border-2 border-ink bg-paper px-3 py-2 text-sm leading-snug">
          {c.line}
          <span
            aria-hidden
            className="absolute bottom-2 -left-[9px] size-3.5 rotate-45 border-b-2 border-l-2 border-ink bg-paper"
          />
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1 flex justify-between text-xs font-bold text-ink-soft">
          <span>XP</span>
          <span className="tabular-nums">
            {c.current} / {c.needed}
          </span>
        </div>
        <PixelProgress value={c.percent} size="sm" fill="bg-sage-500" label="Companion experience" />
      </div>
    </section>
  )
}
