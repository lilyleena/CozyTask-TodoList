import type { Metadata } from "next"
import { StatsView } from "@/features/stats/components/stats-view"

export const metadata: Metadata = { title: "Stats" }

export default function StatsPage() {
  return <StatsView />
}
