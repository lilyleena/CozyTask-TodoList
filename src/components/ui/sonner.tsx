"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-sage-700" />,
        info: <InfoIcon className="size-4 text-pink-700" />,
        warning: <TriangleAlertIcon className="size-4 text-butter-500" />,
        error: <OctagonXIcon className="size-4 text-destructive" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "!rounded-2xl !border-2 !border-ink !bg-paper !text-ink !shadow-[0_4px_0_0_var(--ink)] !font-sans",
          title: "!font-bold",
          description: "!text-ink-soft",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
