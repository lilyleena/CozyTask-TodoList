import {
  BookOpen,
  Briefcase,
  Heart,
  House,
  ShoppingBasket,
  Sprout,
  type LucideIcon,
} from "lucide-react"
import type { CategoryId, Priority, TaskQuery } from "./types"

export interface CategoryMeta {
  id: CategoryId
  label: string
  icon: LucideIcon
  /** Tailwind classes for a soft chip. */
  chip: string
  /** Solid swatch used for calendar dots and accents. */
  dot: string
}

export const CATEGORIES: CategoryMeta[] = [
  { id: "personal", label: "Personal", icon: Heart, chip: "bg-pink-100 text-pink-700", dot: "bg-pink-500" },
  { id: "work", label: "Work", icon: Briefcase, chip: "bg-sky-100 text-[#3f6f8c]", dot: "bg-sky-300" },
  { id: "study", label: "Study", icon: BookOpen, chip: "bg-lilac-100 text-[#6b56a0]", dot: "bg-lilac-300" },
  { id: "health", label: "Health", icon: Sprout, chip: "bg-sage-100 text-sage-700", dot: "bg-sage-500" },
  { id: "home", label: "Home", icon: House, chip: "bg-butter-100 text-[#94701a]", dot: "bg-butter-500" },
  { id: "errands", label: "Errands", icon: ShoppingBasket, chip: "bg-peach-100 text-[#a65a2e]", dot: "bg-peach-300" },
]

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<
  CategoryId,
  CategoryMeta
>

export interface PriorityMeta {
  id: Priority
  label: string
  weight: number
  /** Number of filled pips shown on the task card (1-3). */
  pips: number
  chip: string
  stripe: string
}

export const PRIORITIES: PriorityMeta[] = [
  { id: "high", label: "High", weight: 3, pips: 3, chip: "bg-coral-300/50 text-[#9c3a35]", stripe: "bg-coral-500" },
  { id: "medium", label: "Medium", weight: 2, pips: 2, chip: "bg-butter-300/60 text-[#8a6516]", stripe: "bg-butter-500" },
  { id: "low", label: "Low", weight: 1, pips: 1, chip: "bg-sage-300/60 text-sage-700", stripe: "bg-sage-500" },
]

export const PRIORITY_MAP = Object.fromEntries(PRIORITIES.map((p) => [p.id, p])) as Record<
  Priority,
  PriorityMeta
>

export { DESCRIPTION_MAX, TITLE_MAX } from "./schema"

export const DEFAULT_QUERY: TaskQuery = {
  search: "",
  status: "all",
  category: "all",
  priority: "all",
  sort: "deadline",
}
