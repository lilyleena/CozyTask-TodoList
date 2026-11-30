"use client"

import Link from "next/link"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { formatDistanceToNow } from "date-fns"
import { AlertTriangle, Check, Copy, ExternalLink, Loader2, RefreshCw, Unplug } from "lucide-react"
import { toast } from "sonner"
import { FormField } from "@/components/form/form-field"
import { SectionTitle } from "@/components/layout/page-header"
import { ConfirmDialog } from "@/components/pixel/confirm-dialog"
import { PixelSwitch } from "@/components/pixel/pixel-switch"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { generateSecret } from "../api"
import { buildAppsScript } from "../apps-script"
import { bridgeFormSchema } from "../schema"
import { isConnected, useGoogleStore } from "../store"
import { connectBridge, disconnectBridge, syncNow } from "../sync-engine"
import { GoogleMark } from "./google-event-item"

/** Link to the setup card in Settings (used by the calendar banner). */
export function ConnectGoogleButton({ label = "Connect Google Calendar", size }: { label?: string; size?: "sm" | "default" }) {
  return (
    <Button asChild variant="outline" size={size} className="w-full sm:w-auto">
      <Link href="/settings#google-calendar">
        <GoogleMark />
        {label}
      </Link>
    </Button>
  )
}

export function SyncStatusLine({ className }: { className?: string }) {
  const syncState = useGoogleStore((s) => s.syncState)
  const lastSyncAt = useGoogleStore((s) => s.lastSyncAt)
  const lastError = useGoogleStore((s) => s.lastError)
  const autoSync = useGoogleStore((s) => s.autoSync)

  return (
    <p className={cn("text-xs text-ink-soft", className)} aria-live="polite">
      {syncState === "syncing" ? (
        "Syncing…"
      ) : syncState === "error" && lastError ? (
        <span className="font-bold text-destructive">{lastError}</span>
      ) : !autoSync ? (
        "Task syncing is paused."
      ) : lastSyncAt ? (
        `Synced ${formatDistanceToNow(new Date(lastSyncAt), { addSuffix: true })}`
      ) : (
        "Not synced yet."
      )}
    </p>
  )
}

/** Settings card: guided Apps Script setup, then sync controls once connected. */
export function GoogleCalendarCard() {
  const bridge = useGoogleStore((s) => s.bridge)
  const account = useGoogleStore((s) => s.account)

  return (
    <section id="google-calendar" className="cozy-card scroll-mt-24 p-5 sm:p-6 xl:col-span-2">
      <SectionTitle aside={<GoogleMark className="size-5" />}>Google Calendar</SectionTitle>
      {bridge && account ? <Connected /> : <Setup />}
    </section>
  )
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[2rem_1fr] gap-3">
      <span className="font-pixel grid size-8 place-items-center rounded-lg border-2 border-ink bg-pink-100">{n}</span>
      <div className="min-w-0 pt-1">
        <p className="font-bold">{title}</p>
        <div className="mt-1 grid gap-2 text-sm text-ink-soft">{children}</div>
      </div>
    </li>
  )
}

function Setup() {
  const pendingSecret = useGoogleStore((s) => s.pendingSecret)
  const checking = useGoogleStore((s) => s.checking)
  const [copied, setCopied] = useState(false)

  // The secret is created once and kept until setup finishes, so a reload doesn't invalidate a copied script.
  const secret = pendingSecret ?? ""
  const ensureSecret = () => {
    const current = useGoogleStore.getState().pendingSecret
    if (current) return current
    const fresh = generateSecret()
    useGoogleStore.setState({ pendingSecret: fresh })
    return fresh
  }

  const copyScript = async () => {
    const script = buildAppsScript(ensureSecret())
    try {
      await navigator.clipboard.writeText(script)
      setCopied(true)
      toast.success("Script copied", { description: "Paste it into your Apps Script project." })
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      toast.error("Couldn't copy automatically", { description: "Select the script text below and copy it." })
    }
  }

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(bridgeFormSchema), defaultValues: { url: "" } })

  const onSubmit = handleSubmit(async ({ url }) => {
    if (!secret) {
      setError("url", { message: "Copy the script in step 1 first, so it has your secret." })
      return
    }
    try {
      const info = await connectBridge({ url, secret })
      toast.success("Google Calendar connected ✿", { description: `Signed in as ${info.email}. Dated tasks will appear in a “CozyTask” calendar.` })
    } catch (e) {
      setError("url", { message: e instanceof Error ? e.message : "Couldn't connect." })
    }
  })

  return (
    <div className="grid gap-5">
      <p className="text-sm text-ink-soft">
        Connect through a tiny script that runs in <b>your own</b> Google account. No Google Cloud project is needed. It
        shows your Google events here and copies dated tasks to a separate “CozyTask” calendar. Your other calendars are
        only read, never changed.
      </p>

      <ol className="grid gap-5">
        <Step n={1} title="Copy your personal script">
          <p>It contains a secret key, so only this planner can use it.</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={copyScript}>
              {copied ? <Check /> : <Copy />} {copied ? "Copied!" : "Copy script"}
            </Button>
          </div>
          {secret && (
            <details className="rounded-xl border-2 border-line bg-paper">
              <summary className="cursor-pointer px-3 py-2 text-xs font-bold">Show script</summary>
              <pre className="max-h-56 overflow-auto border-t-2 border-line p-3 text-[11px] leading-snug whitespace-pre text-ink select-all">
                {buildAppsScript(secret)}
              </pre>
            </details>
          )}
        </Step>

        <Step n={2} title="Create the script in Google">
          <p>
            Open{" "}
            <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-pink-700 underline-offset-2 hover:underline">
              script.google.com <ExternalLink className="size-3" />
            </a>{" "}
            (a new project opens), delete the sample code, paste the script and press <b>Save</b>.
          </p>
        </Step>

        <Step n={3} title="Deploy it as a web app">
          <p>
            <b>Deploy → New deployment</b> → click the gear → <b>Web app</b>. Set <b>Execute as: Me</b> and{" "}
            <b>Who has access: Anyone</b>, then <b>Deploy</b>.
          </p>
          <p>
            Google asks you to authorize. Because it&apos;s your own script, it says “Google hasn&apos;t verified this app”:
            choose <b>Advanced → Go to (your project) → Allow</b>.
          </p>
        </Step>

        <Step n={4} title="Paste the Web app URL">
          <form onSubmit={onSubmit} noValidate className="grid gap-2">
            <FormField label="Web app URL" htmlFor="bridge-url" error={errors.url?.message}>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  id="bridge-url"
                  placeholder="https://script.google.com/macros/s/…/exec"
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={!!errors.url}
                  {...register("url")}
                />
                <Button type="submit" disabled={checking} className="shrink-0">
                  {checking ? <Loader2 className="animate-spin" /> : <GoogleMark />} Connect
                </Button>
              </div>
            </FormField>
          </form>
        </Step>
      </ol>
    </div>
  )
}

function Connected() {
  const account = useGoogleStore((s) => s.account)!
  const attention = useGoogleStore((s) => s.attention)
  const connected = useGoogleStore(isConnected)
  const autoSync = useGoogleStore((s) => s.autoSync)
  const showEvents = useGoogleStore((s) => s.showEvents)
  const setPrefs = useGoogleStore((s) => s.setPrefs)
  const syncing = useGoogleStore((s) => s.syncState === "syncing")

  return (
    <div className="grid gap-1">
      <div className="flex flex-wrap items-center gap-3 pb-3">
        <span className="grid size-10 place-items-center rounded-xl border-2 border-ink bg-paper">
          <GoogleMark className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{account.email}</p>
          <p className="truncate text-sm text-ink-soft">Connected through your Apps Script</p>
        </div>
        <ConfirmDialog
          title="Disconnect Google Calendar?"
          description="CozyTask stops syncing and forgets the script URL on this device. Your “CozyTask” calendar stays in Google. To fully remove access, delete the script project at script.google.com."
          confirmLabel="Disconnect"
          onConfirm={() => {
            disconnectBridge()
            toast("Google Calendar disconnected")
          }}
          trigger={
            <Button variant="ghost" size="sm">
              <Unplug /> Disconnect
            </Button>
          }
        />
      </div>

      {attention && (
        <div className="mb-3 flex flex-wrap items-start gap-3 rounded-2xl border-2 border-butter-500 bg-butter-100 p-3 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p className="min-w-0 flex-1">{attention}</p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              disconnectBridge()
              toast("Let's set it up again", { description: "Copy the new script and redeploy." })
            }}
          >
            Set up again
          </Button>
        </div>
      )}

      <Toggle
        id="google-sync"
        label="Copy tasks to Google"
        hint="Dated tasks appear in a “CozyTask” calendar and stay updated."
        checked={autoSync}
        disabled={!connected}
        onChange={(v) => setPrefs({ autoSync: v })}
      />
      <Toggle
        id="google-events"
        label="Show Google events"
        hint="Your Google events appear in CozyTask's calendar and dashboard."
        checked={showEvents}
        disabled={!connected}
        onChange={(v) => setPrefs({ showEvents: v })}
      />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
        <SyncStatusLine />
        <Button variant="secondary" size="sm" disabled={!connected || !autoSync || syncing} onClick={() => void syncNow({ manual: true })}>
          <RefreshCw className={cn(syncing && "animate-spin")} /> Sync now
        </Button>
      </div>
    </div>
  )
}

function Toggle({ id, label, hint, checked, disabled, onChange }: {
  id: string
  label: string
  hint: string
  checked: boolean
  disabled?: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4 border-t-2 border-dashed border-line py-3", disabled && "opacity-50")}>
      <div className="min-w-0">
        <label htmlFor={id} className="font-bold">
          {label}
        </label>
        <p className="text-xs text-ink-soft">{hint}</p>
      </div>
      <PixelSwitch id={id} checked={checked} disabled={disabled} onCheckedChange={onChange} />
    </div>
  )
}
