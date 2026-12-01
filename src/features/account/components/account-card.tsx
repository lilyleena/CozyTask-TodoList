import { LogOut } from "lucide-react"
import { SectionTitle } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { GoogleMark } from "@/features/google/components/google-event-item"
import { getCurrentUser } from "@/lib/session"
import { signInWithGoogle, signOutOfCozyTask } from "../actions"

/** Server Component: reads the session, so render it inside <Suspense>. */
export async function AccountCard() {
  const user = await getCurrentUser()

  return (
    <AccountShell>
      {user ? (
        <div className="flex flex-wrap items-center gap-4">
          <span
            aria-hidden
            className="font-pixel grid size-12 shrink-0 place-items-center rounded-xl border-2 border-ink bg-pink-100 text-xl"
          >
            {(user.name ?? user.email).charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-bold">{user.name ?? "Signed in"}</p>
            <p className="truncate text-sm text-ink-soft">{user.email}</p>
          </div>
          <form action={signOutOfCozyTask}>
            <Button type="submit" variant="outline" size="sm">
              <LogOut /> Sign out
            </Button>
          </form>
          <p className="w-full text-xs text-ink-soft">
            Your planner still lives on this device. Syncing it to your account is coming next.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          <p className="text-sm text-ink-soft">
            Sign in with Google to start adding tasks.
          </p>
          <form action={signInWithGoogle}>
            <Button type="submit" variant="outline">
              <GoogleMark /> Sign in with Google
            </Button>
          </form>
        </div>
      )}
    </AccountShell>
  )
}

export function AccountCardSkeleton() {
  return (
    <AccountShell>
      <div className="h-12 animate-pulse rounded-xl bg-pink-50" aria-label="Loading account" />
    </AccountShell>
  )
}

function AccountShell({ children }: { children: React.ReactNode }) {
  return (
    <section className="cozy-card p-5 sm:p-6">
      <SectionTitle>Account</SectionTitle>
      {children}
    </section>
  )
}
