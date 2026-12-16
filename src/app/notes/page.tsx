import type { Metadata } from "next"
import { Suspense } from "react"
import { PageHeader } from "@/components/layout/page-header"
import { NotesTabs } from "@/features/notes/components/notes-tabs"
import { NotesView } from "@/features/notes/components/notes-view"

export const metadata: Metadata = { title: "Notes" }

export default function NotesPage() {
  return (
    <>
      <PageHeader title="Notes" subtitle="A quiet place for your ideas." />
      <Suspense>
        <NotesTabs />
        <NotesView />
      </Suspense>
    </>
  )
}
