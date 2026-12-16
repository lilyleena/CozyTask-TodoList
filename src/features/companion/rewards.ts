"use client"

import { toast } from "sonner"
import { todayKey } from "@/lib/date"
import { useTaskStore } from "@/features/tasks/store"
import { completedOn } from "@/features/tasks/selectors"
import type { Task } from "@/features/tasks/types"
import { useCompanionStore, type XpResult } from "./store"
import { focusXp, UNLOCKABLES, XP_PER_PRIORITY } from "./lib/levels"
import { TREATS } from "./lib/treats"
import { CHARACTERS, SPECIES_IDS } from "@/components/pixel/characters"

/**
 * Cross-feature glue: tasks & focus sessions feed the companion.
 * Kept outside the stores so each store stays independently testable.
 */

function announceLevelUp(result: XpResult) {
  if (!result.leveledUp) return
  const { name } = useCompanionStore.getState()
  const unlock = UNLOCKABLES.find((u) => u.level === result.level)
  const character = SPECIES_IDS.map((id) => CHARACTERS[id]).find((c) => c.level === result.level)
  const news = [character && `New character: ${character.label}`, unlock && `New accessory: ${unlock.label}`].filter(Boolean)
  toast.success(`${name} reached level ${result.level}!`, {
    description: news.length > 0 ? `${news.join(" · ")} ✿` : "Keep going, you're doing great.",
  })
}

function checkDailyGoal() {
  const today = todayKey()
  const companion = useCompanionStore.getState()
  const done = completedOn(useTaskStore.getState().tasks, today)
  if (done < companion.dailyGoal) return
  const reward = companion.claimDailyReward(today)
  if (!reward) return
  const treat = TREATS.find((t) => t.id === reward.treat)?.label ?? "treat"
  toast.success("Daily goal reached! 🎁", {
    description: `+${reward.gained} XP and a ${treat} for ${companion.name}.`,
  })
  announceLevelUp(reward)
}

/** Returns XP gained (for the floating "+XP" label). */
export function rewardTaskCompletion(task: Task): number {
  const result = useCompanionStore.getState().grantForTask(task.id, XP_PER_PRIORITY[task.priority])
  announceLevelUp(result)
  checkDailyGoal()
  return result.gained
}

export function revokeTaskCompletion(task: Task) {
  useCompanionStore.getState().revokeForTask(task.id)
}

export function rewardFocusSession(minutes: number) {
  const result = useCompanionStore.getState().grantXp(focusXp(minutes))
  announceLevelUp(result)
  return result.gained
}
