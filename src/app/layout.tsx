import type { Metadata, Viewport } from "next"
import { Nunito, Pixelify_Sans } from "next/font/google"
import { AppShell } from "@/components/layout/app-shell"
import "./globals.css"

const body = Nunito({
  variable: "--font-body",
  subsets: ["latin"],
})

const pixel = Pixelify_Sans({
  variable: "--font-pixel",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: { default: "CozyTask", template: "%s · CozyTask" },
  description: "A cozy, gamified daily planner with a pixel companion.",
}

export const viewport: Viewport = {
  themeColor: "#fff6ea",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${pixel.variable} h-full antialiased`}>
      <body className="min-h-full">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
