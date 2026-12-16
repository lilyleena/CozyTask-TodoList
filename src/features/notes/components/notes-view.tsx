"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useMemo, useState } from "react"
import { ArrowLeft, LayoutTemplate, Pin, PinOff, Plus, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { EmptyState } from "@/components/pixel/empty-state"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { relativeDayLabel, toDateKey } from "@/lib/date"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/features/account/auth-store"
import { NOTE_COLORS, NOTE_ICONS, NOTE_TITLE_MAX, type Note, type NoteColor } from "../schema"
import { useNotesStore } from "../store"
import { NOTE_TEMPLATES } from "../templates"
import { RichEditor } from "./rich-editor"

export function NotesView() {
  const router = useRouter()
  const selectedId = useSearchParams().get("id")
  const notes = useNotesStore((s) => s.notes)
  const generation = useNotesStore((s) => s.generation)
  const [search, setSearch] = useState("")
  const [templatesOpen, setTemplatesOpen] = useState(false)

  const selected = notes.find((n) => n.id === selectedId)

  const results = useMemo(() => {
    const q = search.trim().toLowerCase()
    return notes
      .filter((n) => !q || `${n.title} ${n.text}`.toLowerCase().includes(q))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt))
  }, [notes, search])

  const create = async (template?: (typeof NOTE_TEMPLATES)[number]) => {
    setTemplatesOpen(false)
    if (!(await useAuthStore.getState().requireSignIn(undefined, "write notes"))) return
    const note = useNotesStore.getState().addNote(template)
    setSearch("")
    router.push(`/notes?id=${note.id}`)
  }

  const remove = (id: string) => {
    const note = useNotesStore.getState().deleteNote(id)
    router.replace("/notes")
    if (!note) return
    toast("Note deleted", {
      description: note.title || "Untitled",
      action: { label: "Undo", onClick: () => useNotesStore.getState().restoreNote(note) },
    })
  }

  const newButton = (
    <div className="flex gap-2">
      <Button className="flex-1" onClick={() => create()}>
        <Plus strokeWidth={3} /> New note
      </Button>
      <Popover open={templatesOpen} onOpenChange={setTemplatesOpen}>
        <PopoverTrigger asChild>
          <Button variant="butter" size="icon" aria-label="New note from a template" title="Templates">
            <LayoutTemplate />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-56 gap-1 rounded-2xl border-2 border-ink bg-paper p-2 ring-0">
          <p className="px-2 py-1 text-xs font-bold text-ink-soft">Start from a template</p>
          {NOTE_TEMPLATES.map((t) => (
            <button
              key={t.title}
              type="button"
              onClick={() => create(t)}
              className="flex items-center gap-2.5 rounded-xl px-2 py-2 text-left text-sm font-bold hover:bg-pink-100"
            >
              <span className={cn("grid size-9 place-items-center rounded-xl text-lg", NOTE_COLORS[t.color].bg)} aria-hidden>
                {t.icon}
              </span>
              {t.title}
            </button>
          ))}
        </PopoverContent>
      </Popover>
    </div>
  )

  if (notes.length === 0) {
    return (
      <EmptyState
        title="No notes yet"
        message="Jot down ideas, lists, lessons, anything. Type / while writing to add headings, to-dos and more."
        art="cat"
        action={newButton}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className={cn("min-w-0 grid-cols-1 content-start gap-3", selected ? "hidden md:grid" : "grid")}>
        {newButton}
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes…"
            aria-label="Search notes"
            className="pl-9"
          />
        </div>
        {results.length === 0 ? (
          <p className="px-2 py-4 text-center text-sm text-ink-soft">No notes match that search.</p>
        ) : (
          <ul className="grid grid-cols-1 gap-2">
            {results.map((n) => (
              <li key={n.id} className="min-w-0">
                <Link
                  href={`/notes?id=${n.id}`}
                  aria-current={n.id === selected?.id ? "page" : undefined}
                  className={cn(
                    "flex gap-2.5 rounded-2xl border-2 p-3 transition-all",
                    n.id === selected?.id
                      ? "border-ink shadow-[0_3px_0_0_var(--ink)]"
                      : "border-line hover:border-ink-soft",
                    NOTE_COLORS[n.color].bg
                  )}
                >
                  <span className="text-xl leading-none" aria-hidden>
                    {n.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-bold">{n.title || "Untitled"}</span>
                      {n.pinned && <Pin className="size-3 shrink-0 fill-pink-500 text-pink-700" aria-label="Pinned" />}
                    </span>
                    <span className="block truncate text-xs text-ink-soft">{n.text || "Empty note"}</span>
                    <span className="mt-1 block text-[11px] text-ink-soft">{relativeDayLabel(toDateKey(new Date(n.updatedAt)))}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {selected ? (
        <NoteEditor key={`${selected.id}:${generation}`} note={selected} onDelete={() => remove(selected.id)} />
      ) : (
        <EmptyState className="hidden md:flex" title="Pick a note" message="Choose one from the list, or start a new one." />
      )}
    </div>
  )
}

function NoteEditor({ note, onDelete }: { note: Note; onDelete: () => void }) {
  const update = useNotesStore((s) => s.updateNote)
  const [iconOpen, setIconOpen] = useState(false)

  return (
    <article className={cn("cozy-card min-w-0 p-4 transition-colors sm:p-6", NOTE_COLORS[note.color].bg)}>
      <div className="mb-3 flex items-center gap-2">
        <Button asChild variant="ghost" size="icon-sm" className="md:hidden">
          <Link href="/notes" aria-label="Back to all notes">
            <ArrowLeft />
          </Link>
        </Button>
        <Popover open={iconOpen} onOpenChange={setIconOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label="Change icon"
              className="grid size-12 place-items-center rounded-2xl border-2 border-line bg-pink-50 text-2xl transition-colors hover:border-ink"
            >
              {note.icon}
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto rounded-2xl border-2 border-ink bg-paper p-2 ring-0">
            <div className="grid grid-cols-4 gap-1">
              {NOTE_ICONS.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => {
                    update(note.id, { icon })
                    setIconOpen(false)
                  }}
                  className={cn("grid size-10 place-items-center rounded-xl text-xl hover:bg-pink-100", icon === note.icon && "bg-pink-300")}
                >
                  {icon}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
        <div className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={note.pinned ? "Unpin note" : "Pin note"}
            title={note.pinned ? "Unpin" : "Pin to top"}
            onClick={() => update(note.id, { pinned: !note.pinned })}
          >
            {note.pinned ? <PinOff /> : <Pin />}
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Delete note" title="Delete" onClick={onDelete}>
            <Trash2 />
          </Button>
        </div>
      </div>

      <div role="group" aria-label="Note color" className="mb-3 flex flex-wrap gap-2">
        {(Object.keys(NOTE_COLORS) as NoteColor[]).map((id) => (
          <button
            key={id}
            type="button"
            title={NOTE_COLORS[id].label}
            aria-label={NOTE_COLORS[id].label}
            aria-pressed={note.color === id}
            onClick={() => update(note.id, { color: id })}
            className={cn(
              "size-6 rounded-full border-2 transition-transform hover:scale-110",
              NOTE_COLORS[id].bg,
              note.color === id ? "border-ink shadow-[0_2px_0_0_var(--ink)]" : "border-ink/25"
            )}
          />
        ))}
      </div>

      <textarea
        value={note.title}
        rows={1}
        onChange={(e) => update(note.id, { title: e.target.value.replace(/[\r\n]+/g, " ") })}
        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
        maxLength={NOTE_TITLE_MAX}
        placeholder="Untitled"
        aria-label="Note title"
        className="font-pixel mb-3 block field-sizing-content w-full resize-none bg-transparent break-words text-2xl text-ink outline-none placeholder:text-ink-soft/50 sm:text-3xl"
      />

      <RichEditor
        initialContent={note.content}
        onChange={(content, text) => update(note.id, { content, text })}
        placeholder="Start writing, or type / for blocks…"
        label="Note content"
      />
    </article>
  )
}
