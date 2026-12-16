import type { Metadata } from "next"
import { Suspense } from "react"
import { PageHeader } from "@/components/layout/page-header"
import { DiaryView } from "@/features/notes/components/diary-view"
import { NotesTabs } from "@/features/notes/components/notes-tabs"

export const metadata: Metadata = { title: "Diary" }

export default function DiaryPage() {
  return (
    <>
      <PageHeader title="Diary" subtitle="One little page for every day." />
      <Suspense>
        <NotesTabs />
        <DiaryView />
      </Suspense>
    </>
  )
}
