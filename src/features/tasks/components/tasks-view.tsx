"use client"

import { useDeferredValue, useMemo, useState } from "react"
import { Plus } from "lucide-react"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { DEFAULT_QUERY } from "../constants"
import { useTaskEditor } from "../editor-store"
import { queryTasks } from "../selectors"
import { useTaskStore } from "../store"
import type { TaskQuery } from "../types"
import { TaskFilters } from "./task-filters"
import { TaskList } from "./task-list"

export function TasksView() {
  const tasks = useTaskStore((s) => s.tasks)
  const openCreate = useTaskEditor((s) => s.openCreate)
  const [query, setQuery] = useState<TaskQuery>(DEFAULT_QUERY)
  const deferred = useDeferredValue(query)

  const results = useMemo(() => queryTasks(tasks, deferred), [tasks, deferred])
  const counts = useMemo(() => {
    const scoped = queryTasks(tasks, { ...deferred, status: "all" })
    const done = scoped.filter((t) => t.completed).length
    return { all: scoped.length, active: scoped.length - done, completed: done }
  }, [tasks, deferred])

  const filtered = query.search !== "" || query.category !== "all" || query.priority !== "all" || query.status !== "all"

  return (
    <>
      <PageHeader
        title="Tasks"
        subtitle={`${tasks.filter((t) => !t.completed).length} open · ${tasks.filter((t) => t.completed).length} done`}
        actions={
          <Button onClick={() => openCreate({})}>
            <Plus strokeWidth={3} /> New task
          </Button>
        }
      />

      <section className="cozy-card p-4 sm:p-5">
        <TaskFilters query={query} onChange={setQuery} counts={counts} />
      </section>

      <div className="mt-6">
        <TaskList
          tasks={results}
          empty={
            tasks.length === 0
              ? {
                  title: "Your list is empty",
                  message: "Create your first task and Mochi will cheer you on.",
                  art: "cat",
                  action: (
                    <Button onClick={() => openCreate({})}>
                      <Plus strokeWidth={3} /> Create a task
                    </Button>
                  ),
                }
              : filtered
                ? {
                    title: "No matches",
                    message: "Try a different search or clear the filters.",
                    art: "sprout",
                    action: (
                      <Button variant="outline" onClick={() => setQuery({ ...DEFAULT_QUERY, sort: query.sort })}>
                        Clear filters
                      </Button>
                    ),
                  }
                : { title: "Nothing here", art: "sprout" }
          }
        />
      </div>
    </>
  )
}
