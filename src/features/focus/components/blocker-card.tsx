"use client"

import { ShieldCheck, ShieldOff } from "lucide-react"
import { SectionTitle } from "@/components/layout/page-header"
import { PixelSwitch } from "@/components/pixel/pixel-switch"
import { Button } from "@/components/ui/button"
import { setBlockingCancelled, useBlockerStore } from "../blocker"
import { useFocusStore } from "../store"

const SITES = ["YouTube", "Facebook", "TikTok", "Instagram"]

export function BlockerCard() {
  const enabled = useFocusStore((s) => s.blockSites)
  const setEnabled = useFocusStore((s) => s.setBlockSites)
  const inSession = useFocusStore((s) => s.mode === "focus" && s.status !== "idle")
  const running = useFocusStore((s) => s.status === "running")
  const { connected, cancelled } = useBlockerStore()

  return (
    <section className="cozy-card grid grid-cols-1 gap-4 p-5 md:grid-cols-2 md:items-center md:gap-8">
      <div>
      <SectionTitle
        aside={<PixelSwitch label="Block distracting sites" checked={enabled} onCheckedChange={setEnabled} />}
      >
        Block distractions
      </SectionTitle>
      <p className="text-sm text-ink-soft">These sites are blocked while a focus session is running. Breaks and pauses unblock them.</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {SITES.map((site) => (
          <li key={site} className="rounded-lg border-2 border-line bg-muted px-2 py-0.5 text-xs font-bold">
            {site}
          </li>
        ))}
      </ul>
      </div>

      {enabled && !connected && (
        <div className="rounded-xl border-2 border-dashed border-coral-300 bg-coral-300/10 p-3 text-xs">
          <p className="font-bold">One-time setup (Chrome or Edge, on a computer)</p>
          <ol className="mt-1.5 grid list-decimal gap-1 pl-4">
            <li>
              Open <code>chrome://extensions</code> (or <code>edge://extensions</code>).
            </li>
            <li>Turn on Developer mode.</li>
            <li>
              Click <b>Load unpacked</b> and pick the <code>extension</code> folder from CozyTask.
            </li>
            <li>Refresh this page.</li>
          </ol>
        </div>
      )}

      {enabled && connected && (
        <div className="rounded-xl bg-muted p-3">
          <p className="flex items-center gap-2 text-sm font-bold" role="status">
            {cancelled && inSession ? <ShieldOff className="size-4" /> : <ShieldCheck className="size-4" />}
            {!inSession
              ? "Ready for your next focus session"
              : cancelled
                ? "Blocking cancelled for this session"
                : running
                  ? "Blocking is on. Stay with it ✿"
                  : "Paused, so sites are open"}
          </p>
          {inSession && (cancelled || running) && (
            <Button variant="outline" size="sm" className="mt-2" onClick={() => setBlockingCancelled(!cancelled)}>
              {cancelled ? "Block again" : "Cancel blocking"}
            </Button>
          )}
        </div>
      )}
    </section>
  )
}
