import type { PixelGrid, PixelPalette } from "./pixel-sprite"
import { CAT_PALETTE, catGrid } from "./sprites"
import type { Mood } from "@/features/companion/lib/mood"

/* ------------------------------------------------------------------
 * Companion characters and their skins.
 *
 * Every character shares the cat's 16×18 frame and face position, so moods,
 * blinking and accessories work for all of them. A character only redraws the
 * top rows (ears, head shape) and can tint parts of the face or body.
 *
 * Palette keys: o outline, w body, p blush / inner ear, s belly or muzzle,
 * k markings, e eyes, h eye shine, m mouth, t tongue.
 * ------------------------------------------------------------------ */

export const SPECIES_IDS = ["cat", "bunny", "bear", "frog", "penguin", "fox", "panda"] as const
export type SpeciesId = (typeof SPECIES_IDS)[number]

interface Skin {
  id: string
  label: string
  level: number
  colors: PixelPalette
}

interface Character {
  label: string
  level: number
  /** Replaces the first rows of the frame: 4 rows of head room + 6 rows of head. */
  head?: PixelGrid
  /** Recolors `w` pixels in the given frame rows and columns (inclusive). */
  tint?: { rows: [number, number]; cols: [number, number]; to: string }[]
  skins: Skin[]
}

const EMPTY = "................"
const skin = (id: string, label: string, level: number, colors: PixelPalette = {}): Skin => ({ id, label, level, colors })

export const CHARACTERS: Record<SpeciesId, Character> = {
  cat: {
    label: "Cat",
    level: 1,
    skins: [
      skin("cream", "Cream", 1),
      skin("ginger", "Ginger", 2, { w: "#f6b980", p: "#ffd9dd" }),
      skin("smoky", "Smoky", 4, { w: "#c9c5d3" }),
      skin("sakura", "Sakura", 6, { w: "#fbd3df", p: "#ef8fab" }),
    ],
  },
  bunny: {
    label: "Bunny",
    level: 1,
    head: [
      "....oo....oo....",
      "...owpo..opwo...",
      "...owpo..opwo...",
      "...owpo..opwo...",
      "...owpo..opwo...",
      "...owwo..owwo...",
      "..owwwoooowwwo..",
      ".owwwwwwwwwwwwo.",
      "owwwwwwwwwwwwwwo",
      "owwwwwwwwwwwwwwo",
    ],
    skins: [
      skin("snow", "Snow", 1, { w: "#ffffff" }),
      skin("cocoa", "Cocoa", 2, { w: "#d9b59a" }),
      skin("lavender", "Lavender", 4, { w: "#e2d5f3" }),
      skin("peach", "Peach", 6, { w: "#ffd3bb", p: "#f19a9a" }),
    ],
  },
  bear: {
    label: "Bear",
    level: 2,
    head: [
      EMPTY, EMPTY, EMPTY, EMPTY,
      "..ooo......ooo..",
      ".owpwo....owpwo.",
      ".owwwoooooowwwo.",
      ".owwwwwwwwwwwwo.",
      "owwwwwwwwwwwwwwo",
      "owwwwwwwwwwwwwwo",
    ],
    tint: [{ rows: [12, 13], cols: [5, 10], to: "s" }],
    skins: [
      skin("honey", "Honey", 2, { w: "#dda46f", s: "#f7dfc2" }),
      skin("choco", "Choco", 3, { w: "#a97c66", s: "#e8cdbb" }),
      skin("polar", "Polar", 5, { w: "#f4f8fb", s: "#dcebf3" }),
      skin("berry", "Berry", 7, { w: "#e9a0b6", s: "#fbdce5" }),
    ],
  },
  frog: {
    label: "Frog",
    level: 3,
    head: [
      EMPTY, EMPTY, EMPTY, EMPTY,
      "..oooo....oooo..",
      ".owwwwo..owwwwo.",
      ".owwwwo..owwwwo.",
      "owwwwwwoowwwwwwo",
      "owwwwwwwwwwwwwwo",
      "owwwwwwwwwwwwwwo",
    ],
    tint: [{ rows: [14, 16], cols: [4, 11], to: "s" }],
    skins: [
      skin("leaf", "Leaf", 3, { w: "#a9d08e", s: "#e6f1c9" }),
      skin("mint", "Mint", 4, { w: "#a6ddd0", s: "#e2f5ee" }),
      skin("lemon", "Lemon", 6, { w: "#f3dc79", s: "#fdf3c4" }),
      skin("bubblegum", "Bubblegum", 8, { w: "#f3afd0", s: "#fde3f0" }),
    ],
  },
  penguin: {
    label: "Penguin",
    level: 4,
    head: [
      EMPTY, EMPTY, EMPTY, EMPTY,
      EMPTY,
      "....oooooooo....",
      "..oowwwwwwwwoo..",
      ".owwwwwwwwwwwwo.",
      ".owwsssswsssswo.",
      "owwsssssssssswwo",
    ],
    tint: [
      { rows: [10, 13], cols: [2, 13], to: "s" },
      { rows: [14, 16], cols: [4, 11], to: "s" },
    ],
    skins: [
      skin("classic", "Classic", 4, { w: "#6f7391", s: "#fffaf2", m: "#e08a2e", t: "#f3b04f" }),
      skin("icy", "Icy", 5, { w: "#8dbbd8", s: "#f2fbff", m: "#e08a2e", t: "#f3b04f" }),
      skin("plum", "Plum", 7, { w: "#9d80b6", s: "#fbf3ff", m: "#e08a2e", t: "#f3b04f" }),
      skin("rose", "Rose", 9, { w: "#d9849f", s: "#fff3f6", m: "#e08a2e", t: "#f3b04f" }),
    ],
  },
  fox: {
    label: "Fox",
    level: 5,
    head: [
      EMPTY, EMPTY, EMPTY,
      "..oo........oo..",
      ".okko......okko.",
      ".okkko....okkko.",
      ".owpwo....owpwo.",
      ".owwwwoooowwwwo.",
      ".owwwwwwwwwwwwo.",
      "owwwwwwwwwwwwwwo",
    ],
    tint: [{ rows: [12, 16], cols: [4, 11], to: "s" }],
    skins: [
      skin("autumn", "Autumn", 5, { w: "#ef9a62", s: "#fff6ea", k: "#7a4a3a" }),
      skin("arctic", "Arctic", 6, { w: "#dde6ee", s: "#ffffff", k: "#8496a8" }),
      skin("dusk", "Dusk", 8, { w: "#a99bc9", s: "#f3eefb", k: "#5e5080" }),
      skin("golden", "Golden", 10, { w: "#f1c14f", s: "#fff5d1", k: "#a3701c" }),
    ],
  },
  panda: {
    label: "Panda",
    level: 7,
    head: [
      EMPTY, EMPTY, EMPTY, EMPTY,
      "..ooo......ooo..",
      ".okkko....okkko.",
      ".okkkooooookkko.",
      ".owwwwwwwwwwwwo.",
      "owwwwwwwwwwwwwwo",
      "owwwwwwwwwwwwwwo",
    ],
    tint: [
      { rows: [10, 11], cols: [2, 6], to: "k" },
      { rows: [10, 11], cols: [9, 13], to: "k" },
    ],
    skins: [
      skin("classic", "Classic", 7, { w: "#ffffff", k: "#968795", e: "#211a20" }),
      skin("matcha", "Matcha", 8, { w: "#f4f8e8", k: "#93bb84", e: "#26331f" }),
      skin("taro", "Taro", 10, { w: "#faf5ff", k: "#b9a0dc", e: "#32243f" }),
      skin("cherry", "Cherry", 12, { w: "#fff6f7", k: "#ef8fab", e: "#4a1f2c" }),
    ],
  },
}

/** The chosen skin of a character, or its first one if the id is missing or unknown. */
export function skinOf(species: SpeciesId, skinId?: string): Skin {
  const { skins } = CHARACTERS[species]
  return skins.find((s) => s.id === skinId) ?? skins[0]
}

export function characterArt(species: SpeciesId, skinId: string | undefined, mood: Mood, blink = false) {
  const { head, tint = [] } = CHARACTERS[species]
  const rows = [...catGrid(mood, blink)]
  head?.forEach((row, y) => (rows[y] = row))
  for (const { rows: [top, bottom], cols: [left, right], to } of tint) {
    for (let y = top; y <= bottom; y++) {
      rows[y] = [...rows[y]].map((ch, x) => (ch === "w" && x >= left && x <= right ? to : ch)).join("")
    }
  }
  const palette: PixelPalette = { ...CAT_PALETTE, ...skinOf(species, skinId).colors }
  return { grid: rows as PixelGrid, palette }
}
