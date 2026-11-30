import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

/**
 * Cozy "sticker" buttons: ink outline + a hard bottom shadow that
 * collapses when pressed, so every click feels like pushing a real key.
 */
const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center rounded-xl border-2 border-ink font-bold whitespace-nowrap transition-[transform,box-shadow,background-color] duration-100 outline-none select-none shadow-[0_3px_0_0_var(--ink)] hover:-translate-y-px hover:shadow-[0_4px_0_0_var(--ink)] active:translate-y-[3px] active:shadow-[0_0_0_0_var(--ink)] focus-visible:ring-4 focus-visible:ring-pink-300 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-pink-300 text-ink hover:bg-pink-500/70",
        secondary: "bg-sage-300 text-ink hover:bg-sage-500/70",
        butter: "bg-butter-300 text-ink hover:bg-butter-500/70",
        outline: "bg-paper text-ink hover:bg-pink-50",
        ghost:
          "border-transparent bg-transparent shadow-none hover:translate-y-0 hover:bg-pink-100 hover:shadow-none active:translate-y-0",
        destructive: "bg-coral-300 text-ink hover:bg-coral-500/70",
        link: "border-transparent bg-transparent text-pink-700 underline-offset-4 shadow-none hover:translate-y-0 hover:underline hover:shadow-none active:translate-y-0",
      },
      size: {
        default: "h-10 gap-2 px-4 text-sm",
        xs: "h-7 gap-1 rounded-lg px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 rounded-lg px-3 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2 px-6 text-base",
        icon: "size-10",
        "icon-xs": "size-7 rounded-lg [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8 rounded-lg",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
