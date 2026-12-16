"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookHeart, NotebookPen } from "lucide-react"
import { cn } from "@/lib/utils"

const TABS = [
  { href: "/notes", label: "Notes", icon: NotebookPen },
  { href: "/notes/diary", label: "Diary", icon: BookHeart },
]

export function NotesTabs() {
  const pathname = usePathname()
  return (
    <nav aria-label="Notes and diary" className="mb-5 flex gap-2">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={pathname === t.href ? "page" : undefined}
          className={cn(
            "flex items-center gap-2 rounded-xl border-2 px-4 py-2 text-sm font-bold transition-all",
            pathname === t.href
              ? "border-ink bg-pink-300 text-ink shadow-[0_3px_0_0_var(--ink)]"
              : "border-line bg-paper text-ink-soft hover:border-ink-soft hover:text-ink"
          )}
        >
          <t.icon className="size-4" strokeWidth={2.25} />
          {t.label}
        </Link>
      ))}
    </nav>
  )
}
