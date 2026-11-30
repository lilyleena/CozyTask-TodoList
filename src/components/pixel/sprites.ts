import type { PixelGrid, PixelPalette } from "./pixel-sprite"
import type { Mood } from "@/features/companion/lib/mood"

/* ------------------------------------------------------------------
 * Mochi the loaf cat — 16×14 body inside a 16×18 frame
 * (4 empty rows on top leave room for hats & bows).
 * ------------------------------------------------------------------ */

const HEAD_ROOM = ["................", "................", "................", "................"]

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
  "owwowwwwwwwwowwo",
  ".oooooooooooooo.",
]

const EYES = {
  open: ["owwwhewwwwhewwwo", "owwweewwwweewwwo"],
  closed: ["owwwwwwwwwwwwwwo", "owweeewwwweeewwo"],
  joy: ["owwwewwwwwwewwwo", "owwewewwwwewewwo"],
}

const MOUTH = {
  small: ["owppwwwwwwwwppwo", "owwwwwwmmwwwwwwo"],
  smile: ["owppwwmwwmwwppwo", "owwwwwwmmwwwwwwo"],
  open: ["owppwwmmmmwwppwo", "owwwwwwttwwwwwwo"],
  frown: ["owppwwwmmwwwppwo", "owwwwwmwwmwwwwwo"],
}

const FACE: Record<Mood, { eyes: keyof typeof EYES; mouth: keyof typeof MOUTH }> = {
  sleepy: { eyes: "closed", mouth: "small" },
  worried: { eyes: "open", mouth: "frown" },
  content: { eyes: "open", mouth: "small" },
  happy: { eyes: "open", mouth: "smile" },
  ecstatic: { eyes: "joy", mouth: "open" },
}

export function catGrid(mood: Mood, blink = false): PixelGrid {
  const face = FACE[mood]
  const eyes = blink && face.eyes === "open" ? EYES.closed : EYES[face.eyes]
  return [...HEAD_ROOM, ...TOP, ...eyes, ...MOUTH[face.mouth], ...BOTTOM]
}

export const CAT_PALETTE: PixelPalette = {
  o: "#4b3b47",
  w: "#fff4e8",
  p: "#f9bccb",
  e: "#4b3b47",
  h: "#ffffff",
  m: "#4b3b47",
  t: "#ef8fab",
}

/* Accessories, in frame coordinates. */
export const ACCESSORIES = {
  bow: {
    x: 11,
    y: 2,
    grid: ["bb.bb", "bbkbb", "bb.bb"],
    palette: { b: "#ef8fab", k: "#c2577a" },
  },
  flower: {
    x: 1,
    y: 3,
    grid: [".f.", "fcf", ".f."],
    palette: { f: "#d5c4ec", c: "#f1c14f" },
  },
  scarf: {
    x: 0,
    y: 14,
    grid: [".sSsSsSsSsSsSss.", "...........SS...", "...........ss..."],
    palette: { s: "#93bb84", S: "#5d8a54" },
  },
  crown: {
    x: 5,
    y: 4,
    grid: ["y.yy.y", "yyyyyy", "yryyry"],
    palette: { y: "#f1c14f", r: "#e2706a" },
  },
} satisfies Record<string, { x: number; y: number; grid: PixelGrid; palette: PixelPalette }>

export const SWEAT_DROP = {
  x: 14,
  y: 7,
  grid: [".d", "dd"],
  palette: { d: "#b6d7ea" },
}

/* ------------------------------------------------------------------
 * Treats (8×8)
 * ------------------------------------------------------------------ */

export const TREAT_SPRITES = {
  strawberry: {
    grid: ["..g..g..", "...gg...", ".rrrrrr.", "rryrrryr", "rrrrrrrr", ".ryrryr.", "..rrrr..", "...rr..."],
    palette: { g: "#5d8a54", r: "#e2706a", y: "#ffe08e" },
  },
  cookie: {
    grid: ["..oooo..", ".occcco.", "occkccco", "occcckco", "ockcccco", "occcckco", ".occcco.", "..oooo.."],
    palette: { o: "#8a5a3c", c: "#e9b77a", k: "#5c3a28" },
  },
  onigiri: {
    grid: ["...oo...", "..owwo..", ".owwwwo.", ".owwwwo.", "owwwwwwo", "owkkkkwo", "okkkkkko", ".oooooo."],
    palette: { o: "#4b3b47", w: "#ffffff", k: "#3f4a3c" },
  },
} satisfies Record<string, { grid: PixelGrid; palette: PixelPalette }>

/* ------------------------------------------------------------------
 * Little potted sprout for empty states (10×11)
 * ------------------------------------------------------------------ */

export const SPROUT = {
  grid: [
    ".gg....gg.",
    "gGGg..gGGg",
    ".gGGggGGg.",
    "..ggGGgg..",
    "....gg....",
    "....gg....",
    "oooooooooo",
    "oTTTTTTTTo",
    ".oTTTTTTo.",
    ".oTTTTTTo.",
    "..oooooo..",
  ],
  palette: { g: "#5d8a54", G: "#c3dbb5", o: "#4b3b47", T: "#ffc6a5" },
}

/* Pixel heart used for rewards / streaks (7×6). */
export const HEART = {
  grid: [".oo.oo.", "oppoppo", "opppppo", ".opppo.", "..opo..", "...o..."],
  palette: { o: "#4b3b47", p: "#ef8fab" },
}

/* Pixel tomato for the focus timer (9×9). */
export const TOMATO = {
  grid: [
    "....g....",
    "..ggGgg..",
    ".orrgrro.",
    "orrrrrhro",
    "orrrrrrro",
    "orrrrrrro",
    "orrrrrrro",
    ".orrrrro.",
    "..ooooo..",
  ],
  palette: { g: "#5d8a54", G: "#93bb84", o: "#4b3b47", r: "#f8a9a0", h: "#ffffff" },
}
