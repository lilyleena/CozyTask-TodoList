"use client"

import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { CATEGORIES, DEFAULT_QUERY, PRIORITIES } from "../constants"
import type { SortKey, StatusFilter, TaskQuery } from "../types"

interface TaskFiltersProps {
  query: TaskQuery
  onChange: (q: TaskQuery) => void
  counts: Record<StatusFilter, number>
}

const STATUS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "To do" },
  { id: "completed", label: "Done" },
]

export function TaskFilters({ query, onChange, counts }: TaskFiltersProps) {
  const patch = (p: Partial<TaskQuery>) => onChange({ ...query, ...p })
  const dirty =
    query.search !== "" || query.category !== "all" || query.priority !== "all" || query.status !== "all"

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-soft" />
          <Input
            type="search"
            aria-label="Search tasks"
            placeholder="Search tasks…"
            value={query.search}
            onChange={(e) => patch({ search: e.target.value })}
            className="pl-9"
          />
        </div>

        <div role="group" aria-label="Filter by status" className="flex rounded-xl border-2 border-ink bg-paper p-1">
          {STATUS.map((s) => (
            <button
              key={s.id}
              aria-pressed={query.status === s.id}
              onClick={() => patch({ status: s.id })}
              className={cn(
                "rounded-lg px-3 py-1 text-sm font-bold transition-colors",
                query.status === s.id ? "bg-pink-300 text-ink" : "text-ink-soft hover:bg-pink-50"
              )}
            >
              {s.label}
              <span className="ml-1.5 text-xs opacity-70 tabular-nums">{counts[s.id]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap">
        <Select value={query.category} onValueChange={(v) => patch({ category: v as TaskQuery["category"] })}>
          <SelectTrigger aria-label="Filter by category" className="w-full sm:w-fit sm:min-w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="all">All categories</SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                <c.icon className="size-4" /> {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={query.priority} onValueChange={(v) => patch({ priority: v as TaskQuery["priority"] })}>
          <SelectTrigger aria-label="Filter by priority" className="w-full sm:w-fit sm:min-w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="all">Any priority</SelectItem>
            {PRIORITIES.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.label} priority
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={query.sort} onValueChange={(v) => patch({ sort: v as SortKey })}>
          <SelectTrigger aria-label="Sort tasks" className="col-span-2 w-full sm:w-fit sm:min-w-40">
            <span className="text-ink-soft">Sort:</span>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="deadline">Deadline</SelectItem>
            <SelectItem value="priority">Priority</SelectItem>
            <SelectItem value="created">Newest</SelectItem>
          </SelectContent>
        </Select>

        {dirty && (
          <button
            onClick={() => onChange({ ...DEFAULT_QUERY, sort: query.sort })}
            className="col-span-2 inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1 text-sm font-bold text-pink-700 hover:bg-pink-100 sm:justify-start"
          >
            <X className="size-3.5" /> Clear filters
          </button>
        )}
      </div>
    </div>
  )
}
