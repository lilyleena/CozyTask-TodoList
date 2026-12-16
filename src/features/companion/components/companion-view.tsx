"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Check, Lock, Minus, Pencil, Plus, X } from "lucide-react"
import { toast } from "sonner"
import { PageHeader, SectionTitle } from "@/components/layout/page-header"
import { PixelProgress } from "@/components/pixel/pixel-progress"
import { PixelSprite } from "@/components/pixel/pixel-sprite"
import { characterArt } from "@/components/pixel/characters"
import { ACCESSORIES, TREAT_SPRITES } from "@/components/pixel/sprites"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { completedOn } from "@/features/tasks/selectors"
import { useTaskStore } from "@/features/tasks/store"
import { DAILY_GOAL_BONUS, TREAT_XP, UNLOCKABLES, XP_PER_PRIORITY } from "../lib/levels"
import { MOOD_LABEL } from "../lib/mood"
import { TREATS, type TreatId } from "../lib/treats"
import { COMPANION_NAME_MAX, renameSchema } from "../schema"
import { useCompanionStore } from "../store"
import { useCompanion, useToday } from "../use-companion"
import { CharacterPicker, TILE_GRID } from "./character-picker"
import { CompanionSprite } from "./companion-sprite"

export function CompanionView() {
  const c = useCompanion()
  const poke = useCompanionStore((s) => s.poke)

  return (
    <>
      <PageHeader title="Companion" subtitle="Finish tasks and focus sessions to help your buddy grow." />

      <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="cozy-card overflow-hidden">
          {/* little room */}
          <div className="relative flex flex-col items-center bg-gradient-to-b from-pink-100 via-pink-50 to-sage-100 px-6 pt-8 pb-6">
            <div className="relative mb-4 max-w-sm rounded-2xl border-2 border-ink bg-paper px-4 py-2 text-center font-bold">
              {c.line}
              <span aria-hidden className="absolute -bottom-[9px] left-1/2 size-4 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-ink bg-paper" />
            </div>
            <button
              type="button"
              onClick={poke}
              aria-label={`Pet ${c.name}`}
              className="rounded-3xl outline-none focus-visible:ring-4 focus-visible:ring-pink-300"
            >
              <CompanionSprite mood={c.mood} accessories={c.accessories} className="size-44 sm:size-52" />
            </button>
            {/* rug */}
            <div aria-hidden className="-mt-3 h-4 w-56 rounded-[50%] bg-sage-300/70" />
          </div>

          <div className="border-t-2 border-ink p-5 sm:p-6">
            <NameEditor />
            <p className="mt-1 text-sm font-bold text-ink-soft">
              Level {c.level} · feeling {MOOD_LABEL[c.mood].toLowerCase()} · {c.xp} XP total
            </p>
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-xs font-bold text-ink-soft">
                <span>Next level</span>
                <span className="tabular-nums">
                  {c.current} / {c.needed} XP
                </span>
              </div>
              <PixelProgress value={c.percent} size="lg" fill="bg-sage-500" label="Experience toward next level" />
            </div>
          </div>
        </section>

        <div className="grid content-start gap-6 [&>*]:min-w-0 md:grid-cols-2 xl:grid-cols-1">
          <DailyGoalCard />
          <PantryCard />
        </div>

        <CharacterPicker level={c.level} />
        <AccessoriesCard level={c.level} mood={c.mood} />
        <HowToCard />
      </div>
    </>
  )
}

function NameEditor() {
  const name = useCompanionStore((s) => s.name)
  const rename = useCompanionStore((s) => s.rename)
  const [editing, setEditing] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(renameSchema), defaultValues: { name } })

  const onSubmit = handleSubmit(({ name: next }) => {
    rename(next)
    setEditing(false)
    toast.success(`Say hi to ${next}!`)
  })

  if (!editing)
    return (
      <div className="flex items-center gap-2">
        <h2 className="font-pixel min-w-0 text-3xl wrap-anywhere">{name}</h2>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Rename companion"
          onClick={() => {
            reset({ name })
            setEditing(true)
          }}
        >
          <Pencil />
        </Button>
      </div>
    )

  return (
    <form onSubmit={onSubmit} noValidate className="grid max-w-sm gap-1">
      <div className="flex items-center gap-2">
        <label htmlFor="companion-name" className="sr-only">
          Companion name
        </label>
        <Input
          id="companion-name"
          autoFocus
          maxLength={COMPANION_NAME_MAX + 4}
          aria-invalid={!!errors.name}
          onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
          {...register("name")}
        />
        <Button type="submit" size="icon" aria-label="Save name">
          <Check />
        </Button>
        <Button type="button" variant="outline" size="icon" aria-label="Cancel renaming" onClick={() => setEditing(false)}>
          <X />
        </Button>
      </div>
      {errors.name && (
        <p role="alert" className="text-xs font-bold text-destructive">
          {errors.name.message}
        </p>
      )}
    </form>
  )
}

function DailyGoalCard() {
  const { today } = useToday()
  const goal = useCompanionStore((s) => s.dailyGoal)
  const setGoal = useCompanionStore((s) => s.setDailyGoal)
  const claimed = useCompanionStore((s) => s.lastRewardDate === today)
  const done = useTaskStore((s) => completedOn(s.tasks, today))

  return (
    <section className="cozy-card bg-butter-100 p-5">
      <SectionTitle>Daily goal</SectionTitle>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm">
          Finish <b>{goal}</b> task{goal === 1 ? "" : "s"} a day for <b>+{DAILY_GOAL_BONUS} XP</b> and a treat.
        </p>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="outline" size="icon-xs" aria-label="Lower daily goal" disabled={goal <= 1} onClick={() => setGoal(goal - 1)}>
            <Minus />
          </Button>
          <span className="font-pixel w-6 text-center text-lg tabular-nums">{goal}</span>
          <Button variant="outline" size="icon-xs" aria-label="Raise daily goal" disabled={goal >= 20} onClick={() => setGoal(goal + 1)}>
            <Plus />
          </Button>
        </div>
      </div>
      <PixelProgress value={(Math.min(done, goal) / goal) * 100} className="mt-4" fill="bg-butter-500" label="Daily goal progress" />
      <p className="mt-2 text-xs font-bold text-ink-soft">
        {claimed ? "Today's reward claimed ✿ See you tomorrow!" : `${Math.min(done, goal)}/${goal} done today`}
      </p>
    </section>
  )
}

function PantryCard() {
  const treats = useCompanionStore((s) => s.treats)
  const name = useCompanionStore((s) => s.name)
  const feed = useCompanionStore((s) => s.feed)
  const totalTreats = Object.values(treats).reduce((a, b) => a + b, 0)

  const give = (id: TreatId, label: string) => {
    const result = feed(id)
    if (!result) return
    toast.success(`${name} loved the ${label.toLowerCase()}!`, { description: `+${TREAT_XP} XP` })
    if (result.leveledUp) toast.success(`${name} reached level ${result.level}!`)
  }

  return (
    <section className="cozy-card p-5">
      <SectionTitle>Treat pantry</SectionTitle>
      <ul className="grid grid-cols-3 gap-2">
        {TREATS.map((t) => {
          const sprite = TREAT_SPRITES[t.id]
          const count = treats[t.id]
          return (
            <li key={t.id}>
              <button
                onClick={() => give(t.id, t.label)}
                disabled={count === 0}
                aria-label={`Feed ${t.label} (${count} left)`}
                className="group flex w-full flex-col items-center gap-1 rounded-xl border-2 border-line bg-paper p-2 transition-all enabled:hover:-translate-y-0.5 enabled:hover:border-ink disabled:opacity-40"
              >
                <PixelSprite grid={sprite.grid} palette={sprite.palette} className="h-9 group-enabled:group-hover:animate-wiggle" />
                <span className="text-xs font-bold">{t.label}</span>
                <span className="font-pixel text-sm">×{count}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-xs text-ink-soft">
        {totalTreats === 0 ? "Reach your daily goal to earn treats." : `Tap a treat to feed ${name}.`}
      </p>
    </section>
  )
}

function AccessoriesCard({ level, mood }: { level: number; mood: ReturnType<typeof useCompanion>["mood"] }) {
  const species = useCompanionStore((s) => s.species)
  const skin = useCompanionStore((s) => s.skins[s.species])
  return (
    <section className="cozy-card p-5 sm:p-6">
      <SectionTitle>Wardrobe</SectionTitle>
      <ul className={TILE_GRID}>
        {UNLOCKABLES.map((u) => {
          const unlocked = level >= u.level
          return (
            <li
              key={u.id}
              className={cn(
                "flex flex-col items-center gap-1 rounded-2xl border-2 px-1.5 py-2.5 text-center",
                unlocked ? "border-ink bg-pink-50" : "border-dashed border-line bg-muted/50"
              )}
            >
              <div className="relative">
                <PixelSprite
                  {...characterArt(species, skin, mood === "sleepy" ? "content" : mood)}
                  overlays={[ACCESSORIES[u.id]]}
                  className={cn("h-14", !unlocked && "opacity-30 grayscale")}
                />
                {!unlocked && <Lock className="absolute inset-0 m-auto size-5 text-ink-soft" />}
              </div>
              <p className="text-sm font-bold">{u.label}</p>
              <p className="text-[11px] leading-tight text-ink-soft">{unlocked ? "Unlocked" : `Reach level ${u.level}`}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function HowToCard() {
  const rows = [
    ["Low priority task", `+${XP_PER_PRIORITY.low} XP`],
    ["Medium priority task", `+${XP_PER_PRIORITY.medium} XP`],
    ["High priority task", `+${XP_PER_PRIORITY.high} XP`],
    ["Focus session", "+1 XP / minute"],
    ["Daily goal reached", `+${DAILY_GOAL_BONUS} XP + treat`],
    ["Feeding a treat", `+${TREAT_XP} XP`],
  ]
  return (
    <section className="cozy-card p-5">
      <SectionTitle>How to earn XP</SectionTitle>
      <dl className="grid gap-1.5 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-2 rounded-lg px-2 py-1 odd:bg-muted/60">
            <dt>{k}</dt>
            <dd className="font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-ink-soft">Un-checking a task gives its XP back, so no cheating, okay? ✿</p>
    </section>
  )
}
