import Link from "next/link"
import { PixelSprite } from "@/components/pixel/pixel-sprite"
import { CAT_PALETTE, catGrid } from "@/components/pixel/sprites"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="grid min-h-[60dvh] place-items-center">
      <div className="cozy-card flex max-w-md flex-col items-center gap-4 p-8 text-center">
        <PixelSprite grid={catGrid("worried")} palette={CAT_PALETTE} className="h-20" />
        <p className="font-pixel text-5xl">404</p>
        <h1 className="font-pixel text-2xl">This page wandered off</h1>
        <p className="text-ink-soft">We looked under every cushion but couldn&apos;t find it.</p>
        <Button asChild>
          <Link href="/">Back to my planner</Link>
        </Button>
      </div>
    </div>
  )
}
