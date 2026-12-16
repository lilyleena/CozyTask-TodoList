"use client"

import { useEffect, useState } from "react"
import { PixelSprite } from "@/components/pixel/pixel-sprite"
import { characterArt } from "@/components/pixel/characters"
import { ACCESSORIES, SWEAT_DROP } from "@/components/pixel/sprites"
import { cn } from "@/lib/utils"
import type { Unlockable } from "../lib/levels"
import type { Mood } from "../lib/mood"
import { useCompanionStore } from "../store"

interface CompanionSpriteProps {
  mood: Mood
  accessories?: Unlockable["id"][]
  className?: string
  /** Disable idle animation (tiny avatars). */
  still?: boolean
}

export function CompanionSprite({ mood, accessories = [], className, still }: CompanionSpriteProps) {
  const [blink, setBlink] = useState(false)
  const species = useCompanionStore((s) => s.species)
  const skin = useCompanionStore((s) => s.skins[s.species])
  const reactionAt = useCompanionStore((s) => s.lastReactionAt)
  const [hopping, setHopping] = useState(false)

  // Occasional blink keeps Mochi feeling alive.
  useEffect(() => {
    if (still) return
    let timeout: number
    const loop = () => {
      timeout = window.setTimeout(() => {
        setBlink(true)
        window.setTimeout(() => setBlink(false), 160)
        loop()
      }, 2800 + Math.random() * 2400)
    }
    loop()
    return () => window.clearTimeout(timeout)
  }, [still])

  // Hop whenever XP is gained or Mochi is petted.
  useEffect(() => {
    if (!reactionAt || Date.now() - reactionAt > 1000) return
    const start = window.setTimeout(() => setHopping(true), 0)
    const end = window.setTimeout(() => setHopping(false), 520)
    return () => {
      window.clearTimeout(start)
      window.clearTimeout(end)
    }
  }, [reactionAt])

  const overlays = [
    ...accessories.map((id) => ACCESSORIES[id]),
    ...(mood === "worried" ? [SWEAT_DROP] : []),
  ]

  return (
    <div className={cn("relative", className)}>
      <div className={cn(!still && mood !== "sleepy" && "animate-bob", hopping && "animate-wiggle")}>
        <PixelSprite {...characterArt(species, skin, mood, blink)} overlays={overlays} className="h-full w-full" />
      </div>
      {mood === "sleepy" && !still && (
        <span className="font-pixel absolute top-[12%] right-[2%] text-sm text-ink-soft [animation:zzz_2.2s_ease-out_infinite]">
          z
        </span>
      )}
      {mood === "ecstatic" && !still && (
        <>
          <span className="absolute top-[18%] left-[-4%] size-1.5 animate-pulse bg-butter-500" />
          <span className="absolute top-[8%] right-[-2%] size-2 animate-pulse bg-pink-500 [animation-delay:300ms]" />
        </>
      )}
    </div>
  )
}
