"use client"

import { useEffect, useState } from "react"
import { signIn } from "next-auth/react"
import { PixelSprite } from "@/components/pixel/pixel-sprite"
import { CAT_PALETTE, catGrid } from "@/components/pixel/sprites"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { GoogleMark } from "@/features/google/components/google-event-item"
import { useTaskEditor } from "@/features/tasks/editor-store"
import { useAuthStore } from "../auth-store"

/**
 * App-wide "sign in to continue" popup, opened by `useAuthStore().requireSignIn()`.
 * Also checks the session on load and reopens the task someone started before signing in.
 */
export function SignInPrompt() {
  const open = useAuthStore((s) => s.promptOpen)
  const pendingTitle = useAuthStore((s) => s.pending?.title)
  const purpose = useAuthStore((s) => s.purpose)
  const [redirecting, setRedirecting] = useState(false)

  useEffect(() => {
    const auth = useAuthStore.getState()
    void auth.refresh().then((status) => {
      if (status !== "authenticated") return
      const saved = auth.takeSavedPending()
      if (saved) useTaskEditor.getState().openCreate(saved)
    })
    // A session can end in another tab or expire; re-check when the tab comes back.
    const onFocus = () => void useAuthStore.getState().refresh()
    window.addEventListener("focus", onFocus)
    return () => window.removeEventListener("focus", onFocus)
  }, [])

  const continueWithGoogle = async () => {
    setRedirecting(true)
    useAuthStore.getState().savePending()
    // Come back to the same page; the task dialog reopens there.
    const here = window.location.pathname + window.location.search
    await signIn("google", { redirectTo: here }, { prompt: "select_account" })
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !redirecting && useAuthStore.getState().closePrompt()}>
      <DialogContent className="sm:max-w-sm">
        <div className="grid gap-5">
          <div className="flex flex-col items-center gap-3 text-center">
            <PixelSprite grid={catGrid("happy")} palette={CAT_PALETTE} className="h-16 animate-bob" />
            <DialogHeader className="items-center text-center">
              <DialogTitle className="text-xl">Sign in to {purpose}</DialogTitle>
              <DialogDescription>
                {pendingTitle ? (
                  <>
                    Sign in with Google and we&apos;ll pick up right where you left off with{" "}
                    <b className="text-ink">&ldquo;{pendingTitle}&rdquo;</b>.
                  </>
                ) : (
                  "Sign in with your Google account to continue with CozyTask."
                )}
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="grid gap-2">
            <Button size="lg" onClick={continueWithGoogle} disabled={redirecting}>
              <GoogleMark /> {redirecting ? "Opening Google…" : "Continue with Google"}
            </Button>
            <Button variant="ghost" onClick={() => useAuthStore.getState().closePrompt()} disabled={redirecting}>
              Not now
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
