"use client"

import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

const SPARKS = [
  { dx: "-22px", dy: "-18px", c: "bg-pink-500" },
  { dx: "22px", dy: "-18px", c: "bg-butter-500" },
  { dx: "-26px", dy: "6px", c: "bg-sage-500" },
  { dx: "26px", dy: "6px", c: "bg-pink-300" },
  { dx: "-10px", dy: "24px", c: "bg-butter-300" },
  { dx: "12px", dy: "24px", c: "bg-sage-300" },
  { dx: "0px", dy: "-28px", c: "bg-lilac-300" },
  { dx: "0px", dy: "28px", c: "bg-coral-300" },
]

interface TaskCheckboxProps {
  checked: boolean
  celebrating: boolean
  onToggle: () => void
  label: string
}

export function TaskCheckbox({ checked, celebrating, onToggle, label }: TaskCheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        "relative grid size-7 shrink-0 place-items-center rounded-lg border-2 border-ink transition-colors focus-visible:ring-4 focus-visible:ring-pink-300 focus-visible:outline-none",
        checked ? "bg-sage-300" : "bg-paper hover:bg-pink-50",
        celebrating && "animate-pop"
      )}
    >
      <Check
        strokeWidth={4}
        className={cn("size-4 text-ink transition-all duration-200", checked ? "scale-100 opacity-100" : "scale-50 opacity-0")}
      />
      {celebrating && (
        <span aria-hidden className="pointer-events-none absolute inset-0">
          {SPARKS.map((s, i) => (
            <span
              key={i}
              className={cn("absolute top-1/2 left-1/2 size-1.5 -translate-1/2", s.c)}
              style={
                {
                  "--dx": s.dx,
                  "--dy": s.dy,
                  animation: "sparkle 650ms ease-out forwards",
                } as React.CSSProperties
              }
            />
          ))}
        </span>
      )}
    </button>
  )
}
