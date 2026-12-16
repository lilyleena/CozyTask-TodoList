import type { DocContent, Note } from "./schema"

type NoteTemplate = Pick<Note, "icon" | "title" | "color" | "content" | "text">

const heading = (text: string) => ({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text }] })
const paragraph = () => ({ type: "paragraph" })
const items = (type: "bulletList" | "taskList", count: number) => ({
  type,
  content: Array.from({ length: count }, () => ({
    type: type === "taskList" ? "taskItem" : "listItem",
    content: [paragraph()],
  })),
})

function template(icon: string, title: string, color: Note["color"], sections: [string, object][]): NoteTemplate {
  return {
    icon,
    title,
    color,
    content: { type: "doc", content: sections.flatMap(([name, body]) => [heading(name), body]) } as DocContent,
    text: sections.map(([name]) => name).join(" "),
  }
}

export const NOTE_TEMPLATES: NoteTemplate[] = [
  template("📚", "Study notes", "sky", [
    ["Key ideas", items("bulletList", 2)],
    ["Questions I have", items("bulletList", 1)],
    ["To review", items("taskList", 2)],
  ]),
  template("💼", "Meeting notes", "lilac", [
    ["Agenda", items("bulletList", 2)],
    ["Decisions", items("bulletList", 1)],
    ["Action items", items("taskList", 2)],
  ]),
  template("🎯", "My goals", "sage", [
    ["What I want", paragraph()],
    ["Why it matters", paragraph()],
    ["First steps", items("taskList", 3)],
  ]),
  template("💡", "New idea", "butter", [
    ["The idea", paragraph()],
    ["Who it helps", paragraph()],
    ["Try next", items("taskList", 2)],
  ]),
]
