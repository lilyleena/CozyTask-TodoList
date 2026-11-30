export type TreatId = "strawberry" | "cookie" | "onigiri"

export const TREATS: { id: TreatId; label: string }[] = [
  { id: "strawberry", label: "Strawberry" },
  { id: "cookie", label: "Choco cookie" },
  { id: "onigiri", label: "Onigiri" },
]

export const randomTreat = (): TreatId => TREATS[Math.floor(Math.random() * TREATS.length)].id
