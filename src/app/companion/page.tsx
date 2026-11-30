import type { Metadata } from "next"
import { CompanionView } from "@/features/companion/components/companion-view"

export const metadata: Metadata = { title: "Companion" }

export default function CompanionPage() {
  return <CompanionView />
}
