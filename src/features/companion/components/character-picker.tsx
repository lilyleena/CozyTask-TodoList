"use client"

import { Lock } from "lucide-react"
import { SectionTitle } from "@/components/layout/page-header"
import { CHARACTERS, characterArt, skinOf, SPECIES_IDS } from "@/components/pixel/characters"
import { PixelSprite } from "@/components/pixel/pixel-sprite"
import { cn } from "@/lib/utils"
import { useCompanionStore } from "../store"

function Option({
  art,
  label,
  level,
  unlocked,
  selected,
  onSelect,
}: {
  art: ReturnType<typeof characterArt>
  label: string
  level: number
  unlocked: boolean
  selected: boolean
  onSelect: () => void
}) {
  return (
    <li>
      <button
        type="button"
        disabled={!unlocked && !selected}
        aria-pressed={selected}
        onClick={onSelect}
        className={cn(
          "flex h-full w-full flex-col items-center gap-1.5 rounded-2xl border-2 p-3 text-center transition-all outline-none focus-visible:ring-4 focus-visible:ring-pink-300 enabled:hover:-translate-y-0.5",
          selected
            ? "border-ink bg-pink-300 shadow-[0_3px_0_0_var(--ink)]"
            : unlocked
              ? "border-ink bg-pink-50"
              : "border-dashed border-line bg-muted/50"
        )}
      >
        <span className="relative">
          <PixelSprite {...art} className={cn("h-16", !unlocked && !selected && "opacity-30 grayscale")} />
          {!unlocked && !selected && <Lock className="absolute inset-0 m-auto size-5 text-ink-soft" />}
        </span>
        <span className="text-sm font-bold">{label}</span>
        <span className="text-xs text-ink-soft">{selected ? "Selected" : unlocked ? "Unlocked" : `Reach level ${level}`}</span>
      </button>
    </li>
  )
}

export function CharacterPicker({ level }: { level: number }) {
  const species = useCompanionStore((s) => s.species)
  const skins = useCompanionStore((s) => s.skins)
  const setSpecies = useCompanionStore((s) => s.setSpecies)
  const setSkin = useCompanionStore((s) => s.setSkin)
  const activeSkin = skinOf(species, skins[species]).id

  return (
    <section className="cozy-card p-5 sm:p-6 xl:col-span-2">
      <SectionTitle>Characters</SectionTitle>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {SPECIES_IDS.map((id) => (
          <Option
            key={id}
            art={characterArt(id, skins[id], "happy")}
            label={CHARACTERS[id].label}
            level={CHARACTERS[id].level}
            unlocked={level >= CHARACTERS[id].level}
            selected={id === species}
            onSelect={() => setSpecies(id)}
          />
        ))}
      </ul>

      <h3 className="font-pixel mt-6 mb-3 text-lg">{CHARACTERS[species].label} skins</h3>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CHARACTERS[species].skins.map((s) => (
          <Option
            key={s.id}
            art={characterArt(species, s.id, "happy")}
            label={s.label}
            level={s.level}
            unlocked={level >= s.level}
            selected={s.id === activeSkin}
            onSelect={() => setSkin(species, s.id)}
          />
        ))}
      </ul>
    </section>
  )
}
