import { PixelSprite, type PixelGrid } from "@/components/pixel/pixel-sprite"
import type { MoodId } from "../schema"

/** Mochi's head (16×14) with a different face and fur tint for each mood. */
const TOP = [
  "...oo......oo...",
  "..owpo....opwo..",
  "..owppo..oppwo..",
  "..owwwoooowwwo..",
  ".owwwwwwwwwwwwo.",
  "owwwwwwwwwwwwwwo",
]

const BOTTOM = [
  "owwwwwwwwwwwwwwo",
  "owwwwwwwwwwwwwwo",
  ".owwwwwwwwwwwwo.",
  "..oooooooooooo..",
]

const FACES: Record<MoodId, { fur: string; face: PixelGrid }> = {
  great: {
    fur: "#ffd9e2",
    face: ["owwwowwwwwwowwwo", "owwowowwwwowowwo", "owppwwoooowwppwo", "owwwwwwttwwwwwwo"],
  },
  good: {
    fur: "#ffeaa8",
    face: ["owwwhowwwwhowwwo", "owwwoowwwwoowwwo", "owppwwowwowwppwo", "owwwwwwoowwwwwwo"],
  },
  okay: {
    fur: "#dcead2",
    face: ["owwwhowwwwhowwwo", "owwwoowwwwoowwwo", "owppwwwwwwwwppwo", "owwwwwoooowwwwwo"],
  },
  low: {
    fur: "#d3e7f3",
    face: ["owwwwwwwwwwwwwwo", "owwoooawwwwoooao", "owppwwwoowwwppao", "owwwwwowwowwwwwo"],
  },
  rough: {
    fur: "#e4d8f3",
    face: ["owwowwwwwwwwowwo", "owwwoowwwwoowwwo", "owaowwwoowwwoawo", "owawwwottowwwawo"],
  },
}

export function MoodFace({ mood, className }: { mood: MoodId; className?: string }) {
  const { fur, face } = FACES[mood]
  return (
    <PixelSprite
      grid={[...TOP, ...face, ...BOTTOM]}
      palette={{ o: "#4b3b47", w: fur, p: "#f39ab2", h: "#ffffff", t: "#ef8fab", a: "#5fa8d3" }}
      className={className}
    />
  )
}
