import { memo } from "react"
import { cn } from "@/lib/utils"

export type PixelGrid = readonly string[]
export type PixelPalette = Record<string, string>

interface PixelSpriteProps {
  grid: PixelGrid
  palette: PixelPalette
  /** Extra layers drawn on top, each in the same coordinate space as `grid`. */
  overlays?: { grid: PixelGrid; palette: PixelPalette; x?: number; y?: number }[]
  className?: string
  title?: string
}

/** Collapses each row into horizontal runs so a 16×16 sprite is ~40 rects, not 256. */
function runs(grid: PixelGrid, palette: PixelPalette, ox = 0, oy = 0) {
  const rects: { x: number; y: number; w: number; fill: string }[] = []
  grid.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      const fill = palette[ch]
      if (!fill) {
        x++
        continue
      }
      let w = 1
      while (row[x + w] === ch) w++
      rects.push({ x: x + ox, y: y + oy, w, fill })
      x += w
    }
  })
  return rects
}

/**
 * Renders ASCII pixel art as a crisp SVG. Each character is a pixel; characters
 * missing from the palette are transparent.
 */
export const PixelSprite = memo(function PixelSprite({
  grid,
  palette,
  overlays = [],
  className,
  title,
}: PixelSpriteProps) {
  const width = Math.max(...grid.map((r) => r.length))
  const height = grid.length
  const rects = [
    ...runs(grid, palette),
    ...overlays.flatMap((o) => runs(o.grid, o.palette, o.x, o.y)),
  ]

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      // Intrinsic size so an unstyled sprite stays tiny instead of filling the page;
      // `w-auto` lets a height class (h-6, h-16…) set the size and keep the aspect ratio.
      width={width}
      height={height}
      className={cn("pixelated w-auto", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.fill} />
      ))}
    </svg>
  )
})
