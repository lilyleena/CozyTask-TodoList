"use client"

import { useEffect } from "react"
import { PixelSprite } from "@/components/pixel/pixel-sprite"
import { CAT_PALETTE, catGrid } from "@/components/pixel/sprites"
import { Button } from "@/components/ui/button"

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="grid min-h-[60dvh] place-items-center">
      <div className="cozy-card flex max-w-md flex-col items-center gap-4 p-8 text-center">
        <PixelSprite grid={catGrid("worried")} palette={CAT_PALETTE} className="h-20" />
        <h1 className="font-pixel text-2xl">Oops, something tipped over</h1>
        <p className="text-ink-soft">Your tasks are safe. Try again, and if it keeps happening, export a backup from Settings.</p>
        <Button onClick={() => retry()}>Try again</Button>
      </div>
    </div>
  )
}
