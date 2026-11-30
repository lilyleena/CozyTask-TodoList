import type { ReactNode } from "react"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

interface FormFieldProps {
  label: string
  htmlFor: string
  error?: string
  optional?: boolean
  counter?: string
  hint?: string
  className?: string
  children: ReactNode
}

/** Label + control + inline error, shared by every React Hook Form form. */
export function FormField({ label, htmlFor, error, optional, counter, hint, className, children }: FormFieldProps) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={htmlFor} className="font-bold">
          {label}
          {optional && <span className="font-normal text-ink-soft"> (optional)</span>}
        </Label>
        {counter && <span className="text-xs text-ink-soft tabular-nums">{counter}</span>}
      </div>
      {children}
      {error ? (
        <p role="alert" id={`${htmlFor}-error`} className="text-xs font-bold text-destructive">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-ink-soft">{hint}</p>
      )}
    </div>
  )
}
