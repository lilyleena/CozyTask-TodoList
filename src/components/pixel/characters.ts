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
 *
 * The anime characters are drawn as a `patch` over the whole frame (hair, headgear, outfit),
 * leaving the face pixels alone. They also use: k hair, j hair shine, w skin,
 * s / n clothes, b accent, x metal or horns.
 *
 * Pirates also change clothes per skin: the skin's `outfit` replaces the last
 * four rows. Their headgear uses c / d / x, so it keeps its color across outfits.
 * ------------------------------------------------------------------ */

export const SPECIES_IDS = ["cat", "bunny", "bear", "frog", "penguin", "fox", "panda", "shinobi", "ronin", "kitsune", "oni", "barnacle", "marlin", "corsair", "leviathan"] as const
export type SpeciesId = (typeof SPECIES_IDS)[number]

interface Skin {
  id: string
  label: string
  level: number
  colors: PixelPalette
  /** Replaces the last rows of the frame, for skins with their own clothes. */
  outfit?: PixelGrid
}

interface Character {
  label: string
  /** Which tab of the character picker it appears under. */
  group: "animal" | "anime" | "pirate"
  /** Drawn over the finished frame. "~" keeps the pixel underneath, "." clears it. */
  patch?: PixelGrid
  level: number
  /** Replaces the first rows of the frame: 4 rows of head room + 6 rows of head. */
  head?: PixelGrid
  /** Recolors `w` pixels in the given frame rows and columns (inclusive). */
  tint?: { rows: [number, number]; cols: [number, number]; to: string }[]
  skins: Skin[]
}

const EMPTY = "................"
const skin = (id: string, label: string, level: number, colors: PixelPalette = {}): Skin => ({ id, label, level, colors })

/** One outfit per island or season. s main cloth, n second cloth, b trim, w skin. */
const OUTFITS = {
  summer: [
    "..osswwwwwwsso..",
    ".osbssnwwnssbso.",
    ".osssbsnnsbssso.",
    "..oooooooooooo..",
  ],
  desert: [
    "..onnnnnnnnnno..",
    ".ossnnnnnnnnsso.",
    ".oddddddddddddo.",
    "..oooooooooooo..",
  ],
  winter: [
    "..obbbbbbbbbbo..",
    ".onnnbbnnnnnnno.",
    ".ossssbbsssssso.",
    "..oooooooooooo..",
  ],
  storm: [
    "..ossnwwwwnsso..",
    ".osssnbwwbnssso.",
    ".ossssnbbnsssso.",
    "..oooooooooooo..",
  ],
} as const satisfies Record<string, PixelGrid>

const ISLANDS = [
  { id: "summer", label: "Coral Cove", outfit: OUTFITS.summer, colors: { s: "#f08a7e", n: "#fff3df", b: "#ffe08e" } },
  { id: "desert", label: "Dune Isle", outfit: OUTFITS.desert, colors: { s: "#d9a35f", n: "#f6e4bd", b: "#8a5a3c" } },
  { id: "winter", label: "Frost Cape", outfit: OUTFITS.winter, colors: { s: "#6f93bd", n: "#eef6fc", b: "#d9534f" } },
  { id: "storm", label: "Storm Reef", outfit: OUTFITS.storm, colors: { s: "#4f477a", n: "#b49bdc", b: "#f1c14f" } },
]

/** The four island skins, unlocking two levels apart from the character's own level. */
const islandSkins = (level: number, base: PixelPalette): Skin[] =>
  ISLANDS.map(({ colors, ...island }, i) => ({ ...island, level: level + i * 2, colors: { ...base, ...colors } }))

export const CHARACTERS: Record<SpeciesId, Character> = {
  cat: {
    label: "Cat",
    group: "animal",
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
    group: "animal",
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
    group: "animal",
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
    group: "animal",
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
    group: "animal",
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
    group: "animal",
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
    group: "animal",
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
  shinobi: {
    label: "Shinobi",
    group: "anime",
    level: 1,
    patch: [
      "................",
      "...o...oo...o...",
      "..oko.okko.oko..",
      "..okkookkkokko..",
      ".okkkkkjkkkkkko.",
      "okkkjjkkkkkkkkko",
      "okkkkkkkkkkkkkko",
      "obbbboxxxxobbbbo",
      "obbbboxooxobbbbo",
      "okkwkwwwwwwkwkko",
      "ok~~~~~~~~~~~~ko",
      "ok~~~~~~~~~~~~ko",
      "o~~~~~~~~~~~~~~o",
      ".o~~~~~~~~~~~~o.",
      "..onnnnnnnnnno..",
      ".ossnnnnnnnnsso.",
      ".osssssbbssssso.",
      "..oooooooooooo..",
    ],
    skins: [
      skin("sunset", "Sunset", 1, { w: "#ffe0c7", k: "#f3a64f", j: "#ffd08a", b: "#5b6c9e", x: "#dce3ea", s: "#e98552", n: "#ffc39a", e: "#3f5f9e" }),
      skin("midnight", "Midnight", 3, { w: "#ffe0c7", k: "#4d4a6b", j: "#8b86b5", b: "#b9495b", x: "#dce3ea", s: "#575478", n: "#a7a2cc", e: "#9b3145" }),
      skin("forest", "Forest", 5, { w: "#f5cfae", k: "#6f4e3d", j: "#a87c63", b: "#4f7a4b", x: "#e4e8dc", s: "#7fa46f", n: "#cfe0bd", e: "#3f6b3a" }),
      skin("frost", "Frost", 7, { w: "#ffe6d8", k: "#cfdcea", j: "#ffffff", b: "#6689ad", x: "#eef3f8", s: "#8fadc9", n: "#dbe9f4", e: "#3d6f9c" }),
    ],
  },
  ronin: {
    label: "Ronin",
    group: "anime",
    level: 2,
    patch: [
      "......oooo......",
      ".....okkkko.....",
      ".....okjkko.....",
      "......obbo......",
      "....ooookooo....",
      "..ookkkkkkkkoo..",
      ".okkjjkkkkkkkko.",
      "okkjkkkkkkkkkkko",
      "okkkkkkkkkkkkkko",
      "okkkwkwwwwkwkkko",
      "ok~~~~~~~~~~~~ko",
      "ok~~~~~~~~~~~~ko",
      "o~~~~~~~~~~~~~~o",
      ".o~~~~~~~~~~~~o.",
      "..osswwwwwwsso..",
      ".ossssnwwnsssso.",
      ".obbbbbnnbbbbbo.",
      "..oooooooooooo..",
    ],
    skins: [
      skin("indigo", "Indigo", 2, { w: "#ffdfc4", k: "#3f3a52", j: "#7d7699", b: "#c2577a", s: "#6275ad", n: "#f5efe2", e: "#33415f" }),
      skin("maple", "Maple", 4, { w: "#f3c9a5", k: "#7b3f35", j: "#b97562", b: "#4b3b47", s: "#cf6a58", n: "#fbe9d0", e: "#6b2c24" }),
      skin("bamboo", "Bamboo", 6, { w: "#ffe0c7", k: "#4e5a3d", j: "#8d9c72", b: "#8a5a3c", s: "#86a76f", n: "#f4f0d8", e: "#3b4f2b" }),
      skin("wisteria", "Wisteria", 8, { w: "#ffe6da", k: "#6b5291", j: "#ab93cf", b: "#4b3b47", s: "#b49bdc", n: "#faf5ff", e: "#553684" }),
    ],
  },
  kitsune: {
    label: "Kitsune",
    group: "anime",
    level: 4,
    patch: [
      "................",
      "..o..........o..",
      ".oko........oko.",
      ".okpo......opko.",
      ".okppo....oppko.",
      ".okkkkooookkkko.",
      "okkjjkkkkkkkkkko",
      "okjkkkkbbkkkkkko",
      "okkkkkkkkkkkkkko",
      "okkwwkwwwwkwwkko",
      "ok~~~~~~~~~~~~ko",
      "ok~~~~~~~~~~~~ko",
      "ok~~~~~~~~~~~~ko",
      "okk~~~~~~~~~~kko",
      "okknnnwwwwnnnkko",
      "okknnnnbbnnnnkko",
      "okobbbbbbbbbboko",
      ".o.oooooooooo.o.",
    ],
    skins: [
      skin("shrine", "Shrine", 4, { w: "#ffe4d2", k: "#f4eee4", j: "#ffffff", p: "#f39ab2", b: "#d9534f", n: "#fffaf2", e: "#b8423f" }),
      skin("amber", "Amber", 6, { w: "#ffdfc4", k: "#e79a4f", j: "#ffcb8c", p: "#f7a7a0", b: "#7a4a3a", n: "#fff1da", e: "#9a5a14" }),
      skin("sakura", "Sakura", 8, { w: "#ffe6df", k: "#f3a9c2", j: "#ffdce8", p: "#e06f94", b: "#a64468", n: "#fff6f9", e: "#a63d67" }),
      skin("moon", "Moon", 10, { w: "#ffe6dc", k: "#8f86b8", j: "#cbc4ea", p: "#efa3bd", b: "#4f477a", n: "#f3f0ff", e: "#4f3f9a" }),
    ],
  },
  oni: {
    label: "Oni",
    group: "anime",
    level: 6,
    patch: [
      "................",
      "...o........o...",
      "..oxo......oxo..",
      "..oxxo....oxxo..",
      "..oxxooooooxxo..",
      ".okkxkkkkkkxkko.",
      "okkjjkkkkkkkkkko",
      "okjkkkkkkkkkkkko",
      "okkkkkkkkkkkkkko",
      "okkwkkwwwwkkwkko",
      "ok~~~~~~~~~~~~ko",
      "ok~~~~~~~~~~~~ko",
      "o~~~~~~~~~~~~~~o",
      ".o~~~~~~~~~~~~o.",
      "..osssswwsssso..",
      ".osbssssssssbso.",
      ".onnnnnbbnnnnno.",
      "..oooooooooooo..",
    ],
    skins: [
      skin("ember", "Ember", 6, { w: "#f6a29a", p: "#e06f78", k: "#4b3b47", j: "#8d7788", x: "#fff1c7", b: "#4b3b47", s: "#f1c14f", n: "#c98a2b", e: "#7c1f28" }),
      skin("azure", "Azure", 8, { w: "#b9ddf0", p: "#f0a5bd", k: "#f4f1fa", j: "#ffffff", x: "#ffe08e", b: "#3f5f86", s: "#6f93bd", n: "#3f5f86", e: "#24456e" }),
      skin("jade", "Jade", 10, { w: "#cfe6bd", p: "#f2a2a8", k: "#e2706a", j: "#f8a9a0", x: "#fff7e3", b: "#3f5c38", s: "#86a76f", n: "#4f7a4b", e: "#2f4f29" }),
      skin("violet", "Violet", 12, { w: "#ddcff2", p: "#ee94b5", k: "#5e4a86", j: "#a28cca", x: "#ffd3e0", b: "#382b57", s: "#9d80c6", n: "#5e4a86", e: "#4a2585" }),
    ],
  },
  barnacle: {
    label: "Luffy",
    group: "pirate",
    level: 1,
    patch: [
      "..o...o..o...o..",
      ".oko.okooko.oko.",
      ".okkokkkkkkokko.",
      "okkjkkkkkkkjkkko",
      "okjkkkkkkkkkkkko",
      "okkkkkkkkkkkkkko",
      "occcccccccccccco",
      "ocddccccccccddco",
      "okkkkkkkkkkkkkko",
      "okkwkwwwwwwkwkko",
      "ok~~~~~~~~~~~~ko",
      "ok~~~~~~~~~~~~ko",
      "o~~~~~~~~~~~~~~o",
      ".o~~~~~~~~~~~~o.",
      EMPTY, EMPTY, EMPTY, EMPTY,
    ],
    skins: islandSkins(1, { w: "#e8b08c", k: "#5b3a6e", j: "#9b72b0", c: "#f08a2e", d: "#ffd08a", e: "#3d2449" }),
  },
  marlin: {
    label: "Zoro",
    group: "pirate",
    level: 8,
    patch: [
      "............ooo.",
      "....oooooooooxo.",
      "..ookkkkkkkkoxo.",
      ".okkjjkkkkkooooo",
      ".okjkkkkkkkkkoxo",
      "okkkkkkkkkkkkoco",
      "occccccccccccoco",
      "occcccddcccccoco",
      "okkkkkkkkkkkkkko",
      "okwwkwwwwwwkwwko",
      "ok~~~~~~~~~~~~ko",
      "ok~~~~~~~~~~~~ko",
      "o~~~~~~~~~~~~~~o",
      ".o~~~~~~~~~~~~o.",
      EMPTY, EMPTY, EMPTY, EMPTY,
    ],
    skins: islandSkins(8, { w: "#f0c29c", k: "#31425e", j: "#6c84a8", c: "#8d2f45", d: "#e4e8ee", x: "#e4e8ee", e: "#24314a" }),
  },
  corsair: {
    label: "Shanks",
    group: "pirate",
    level: 9,
    patch: [
      "...........ooo..",
      "..........oddo..",
      ".....oooooodo...",
      "....occcccddo...",
      "..oocccccccccoo.",
      "occccccccccccccc",
      ".oddddddddddddo.",
      "okkkkkkkkkkkkkko",
      "okjjkkkkkkkkjjko",
      "okkwkwwwwwwkwkko",
      "ok~~~~~~~~~~~~ko",
      "ok~~~~~~~~~~~~ko",
      "ok~~~~~~~~~~~~ko",
      "okk~~~~~~~~~~kko",
      EMPTY, EMPTY, EMPTY, EMPTY,
    ],
    skins: islandSkins(9, { w: "#d9a07c", k: "#7d8694", j: "#c9d1dc", c: "#2f5d50", d: "#f6e4bd", e: "#2c3540" }),
  },
  leviathan: {
    label: "Kaido",
    group: "pirate",
    level: 10,
    patch: [
      ".o.o........o.o.",
      "ododo......ododo",
      ".oddo......oddo.",
      "..oddo....oddo..",
      "...oddooooddo...",
      "..occccccccccco.",
      "occcccccccccccco",
      "occcoocccccoocco",
      "occccccccccccccc",
      "occwccwwwwccwcco",
      "od~~~~~~~~~~~~do",
      "oc~~~~~~~~~~~~co",
      "o~~~~~~~~~~~~~~o",
      ".o~~~~~~~~~~~~o.",
      EMPTY, EMPTY, EMPTY, EMPTY,
    ],
    skins: islandSkins(10, { w: "#e6d3c2", p: "#e58f86", c: "#7a2e2a", d: "#f1c14f", e: "#3d1513" }),
  },
}

/** The chosen skin of a character, or its first one if the id is missing or unknown. */
export function skinOf(species: SpeciesId, skinId?: string): Skin {
  const { skins } = CHARACTERS[species]
  return skins.find((s) => s.id === skinId) ?? skins[0]
}

export function characterArt(species: SpeciesId, skinId: string | undefined, mood: Mood, blink = false) {
  const { head, patch, tint = [] } = CHARACTERS[species]
  const rows = [...catGrid(mood, blink)]
  head?.forEach((row, y) => (rows[y] = row))
  for (const { rows: [top, bottom], cols: [left, right], to } of tint) {
    for (let y = top; y <= bottom; y++) {
      rows[y] = [...rows[y]].map((ch, x) => (ch === "w" && x >= left && x <= right ? to : ch)).join("")
    }
  }
  patch?.forEach((row, y) => {
    rows[y] = [...row].map((ch, x) => (ch === "~" ? rows[y][x] : ch)).join("")
  })
  const { colors, outfit } = skinOf(species, skinId)
  outfit?.forEach((row, i) => (rows[rows.length - outfit.length + i] = row))
  const palette: PixelPalette = { ...CAT_PALETTE, ...colors }
  return { grid: rows as PixelGrid, palette }
}
