"use client"

import { cn } from "@/lib/utils"

interface PixelSwitchProps {
  id?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  label?: string
  disabled?: boolean
}

export function PixelSwitch({ id, checked, onCheckedChange, label, disabled }: PixelSwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative h-7 w-12 shrink-0 rounded-lg border-2 border-ink transition-colors disabled:cursor-not-allowed focus-visible:ring-4 focus-visible:ring-pink-300 focus-visible:outline-none",
        checked ? "bg-sage-300" : "bg-muted"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 size-5 rounded-md border-2 border-ink bg-paper transition-transform duration-200",
          checked && "translate-x-5"
        )}
      />
    </button>
  )
}
