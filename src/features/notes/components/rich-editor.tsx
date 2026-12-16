"use client"

import { useEffect, useRef, useState } from "react"
import { EditorContent, useEditor, useEditorState, type Content, type Editor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import { Placeholder } from "@tiptap/extensions"
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  List,
  ListChecks,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Strikethrough,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { DocContent } from "../schema"
import "./rich-editor.css"

interface Command {
  label: string
  keywords: string
  icon: LucideIcon
  run: (editor: Editor) => void
  active: (editor: Editor) => boolean
}

const BLOCKS: Command[] = [
  { label: "Text", keywords: "text paragraph", icon: Pilcrow, run: (e) => e.chain().focus().clearNodes().run(), active: () => false },
  { label: "Heading 1", keywords: "h1 heading title", icon: Heading1, run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(), active: (e) => e.isActive("heading", { level: 1 }) },
  { label: "Heading 2", keywords: "h2 heading subtitle", icon: Heading2, run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(), active: (e) => e.isActive("heading", { level: 2 }) },
  { label: "Heading 3", keywords: "h3 heading", icon: Heading3, run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(), active: (e) => e.isActive("heading", { level: 3 }) },
  { label: "To-do list", keywords: "todo task checkbox check", icon: ListChecks, run: (e) => e.chain().focus().toggleTaskList().run(), active: (e) => e.isActive("taskList") },
  { label: "Bulleted list", keywords: "bullet list", icon: List, run: (e) => e.chain().focus().toggleBulletList().run(), active: (e) => e.isActive("bulletList") },
  { label: "Numbered list", keywords: "number ordered list", icon: ListOrdered, run: (e) => e.chain().focus().toggleOrderedList().run(), active: (e) => e.isActive("orderedList") },
  { label: "Quote", keywords: "quote blockquote", icon: Quote, run: (e) => e.chain().focus().toggleBlockquote().run(), active: (e) => e.isActive("blockquote") },
  { label: "Code block", keywords: "code snippet", icon: Code, run: (e) => e.chain().focus().toggleCodeBlock().run(), active: (e) => e.isActive("codeBlock") },
  { label: "Divider", keywords: "divider line hr separator", icon: Minus, run: (e) => e.chain().focus().setHorizontalRule().run(), active: () => false },
]

const MARKS: Command[] = [
  { label: "Bold", keywords: "", icon: Bold, run: (e) => e.chain().focus().toggleBold().run(), active: (e) => e.isActive("bold") },
  { label: "Italic", keywords: "", icon: Italic, run: (e) => e.chain().focus().toggleItalic().run(), active: (e) => e.isActive("italic") },
  { label: "Strikethrough", keywords: "", icon: Strikethrough, run: (e) => e.chain().focus().toggleStrike().run(), active: (e) => e.isActive("strike") },
]

const TOOLBAR = [...MARKS, ...BLOCKS.filter((c) => c.label !== "Text")]

interface Slash {
  /** Document range of the typed "/query", replaced when a command is picked. */
  from: number
  to: number
  query: string
  top: number
  left: number
}

function findSlash(editor: Editor, container: HTMLElement | null): Slash | null {
  const { selection } = editor.state
  const { $from } = selection
  if (!container || !editor.isFocused || !selection.empty || $from.parent.type.name !== "paragraph") return null
  const match = /^\/([\w ]{0,20})$/.exec($from.parent.textContent)
  if (!match || $from.parentOffset !== $from.parent.content.size) return null
  const coords = editor.view.coordsAtPos($from.pos)
  const box = container.getBoundingClientRect()
  return {
    from: $from.start(),
    to: $from.pos,
    query: match[1].toLowerCase(),
    top: coords.bottom - box.top + 6,
    left: Math.max(0, Math.min(coords.left - box.left, box.width - 224)),
  }
}

interface RichEditorProps {
  /** Read once on mount. Give the component a new `key` to load different content. */
  initialContent: DocContent
  onChange: (content: DocContent, text: string) => void
  placeholder: string
  label: string
}

export function RichEditor({ initialContent, onChange, placeholder, label }: RichEditorProps) {
  const container = useRef<HTMLDivElement>(null)
  const [slash, setSlash] = useState<Slash | null>(null)
  const [index, setIndex] = useState(0)

  const items = slash ? BLOCKS.filter((c) => `${c.label} ${c.keywords}`.toLowerCase().includes(slash.query)) : []

  const pick = (editor: Editor, command: Command) => {
    if (!slash) return
    editor.chain().focus().deleteRange({ from: slash.from, to: slash.to }).run()
    command.run(editor)
    setSlash(null)
  }

  const sync = (editor: Editor) => {
    const next = findSlash(editor, container.current)
    setSlash(next)
    if (next?.query !== slash?.query) setIndex(0)
  }

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false } }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder }),
    ],
    content: initialContent as Content,
    editorProps: {
      attributes: { class: "cozy-prose", role: "textbox", "aria-multiline": "true", "aria-label": label },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getJSON() as DocContent, editor.getText({ blockSeparator: " " }).trim())
      sync(editor)
    },
    onSelectionUpdate: ({ editor }) => sync(editor),
    onBlur: () => setSlash(null),
  })

  // Capture phase, so the menu gets arrows and Enter before the editor does.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    keys.current = (e) => {
      if (!editor || !slash || e.isComposing) return
      if (e.key === "Escape") setSlash(null)
      else if (!items.length) return
      else if (e.key === "ArrowDown") setIndex((i) => (i + 1) % items.length)
      else if (e.key === "ArrowUp") setIndex((i) => (i - 1 + items.length) % items.length)
      else if (e.key === "Enter" || e.key === "Tab") pick(editor, items[index] ?? items[0])
      else return
      e.preventDefault()
      e.stopPropagation()
    }
  })
  useEffect(() => {
    const el = container.current
    const onKey = (e: KeyboardEvent) => keys.current(e)
    el?.addEventListener("keydown", onKey, true)
    return () => el?.removeEventListener("keydown", onKey, true)
  }, [])

  const active = useEditorState({
    editor,
    selector: ({ editor }) => (editor ? TOOLBAR.map((c) => c.active(editor)) : []),
  })

  return (
    <div ref={container} className="relative">
      <div role="toolbar" aria-label="Formatting" className="mb-3 flex flex-wrap gap-1 border-y-2 border-dashed border-line py-1.5">
        {TOOLBAR.map((c, i) => (
          <button
            key={c.label}
            type="button"
            title={c.label}
            aria-label={c.label}
            aria-pressed={active?.[i] ?? false}
            disabled={!editor}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor && c.run(editor)}
            className={cn(
              "grid size-8 place-items-center rounded-lg border-2 transition-colors",
              active?.[i] ? "border-ink bg-pink-300" : "border-transparent text-ink-soft hover:bg-pink-50 hover:text-ink"
            )}
          >
            <c.icon className="size-4" />
          </button>
        ))}
      </div>

      <EditorContent editor={editor} />

      {editor && slash && items.length > 0 && (
        <div
          role="listbox"
          aria-label="Insert a block"
          style={{ top: slash.top, left: slash.left }}
          className="absolute z-20 grid max-h-64 w-56 gap-0.5 overflow-y-auto rounded-2xl border-2 border-ink bg-paper p-1.5 shadow-[0_4px_0_0_var(--ink)]"
        >
          {items.map((c, i) => (
            <button
              key={c.label}
              type="button"
              role="option"
              aria-selected={i === index}
              ref={i === index ? (node) => node?.scrollIntoView({ block: "nearest" }) : undefined}
              onMouseDown={(e) => e.preventDefault()}
              onMouseMove={() => setIndex(i)}
              onClick={() => pick(editor, c)}
              className={cn(
                "flex items-center gap-2 rounded-xl px-2 py-1.5 text-left text-sm font-bold",
                i === index && "bg-pink-100"
              )}
            >
              <c.icon className="size-4 text-ink-soft" />
              {c.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
