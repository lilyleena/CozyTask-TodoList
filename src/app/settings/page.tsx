import type { Metadata } from "next"
import { Suspense } from "react"
import { AccountCard, AccountCardSkeleton } from "@/features/account/components/account-card"
import { SettingsView } from "@/features/settings/components/settings-view"

export const metadata: Metadata = { title: "Settings" }

export default function SettingsPage() {
  return (
    <SettingsView
      account={
        // The session is read per request, so it streams in behind this boundary.
        <Suspense fallback={<AccountCardSkeleton />}>
          <AccountCard />
        </Suspense>
      }
    />
  )
}
