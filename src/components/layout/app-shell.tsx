"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, type ReactNode } from "react"
import { PixelSprite } from "@/components/pixel/pixel-sprite"
import { CAT_PALETTE, catGrid } from "@/components/pixel/sprites"
import { Toaster } from "@/components/ui/sonner"
import { useHydrated } from "@/hooks/use-hydrated"
import { cn } from "@/lib/utils"
import { CompanionSprite } from "@/features/companion/components/companion-sprite"
import { useCompanion } from "@/features/companion/use-companion"
import { MiniTimer } from "@/features/focus/components/mini-timer"
import { useSiteBlockerBridge } from "@/features/focus/blocker"
import { useFocusTicker } from "@/features/focus/use-focus-ticker"
import { TaskEditorDialog } from "@/features/tasks/components/task-form-dialog"
import { useTaskEditor } from "@/features/tasks/editor-store"
import { WelcomeDialog } from "@/features/settings/components/welcome-dialog"
import { SignInPrompt } from "@/features/account/components/sign-in-prompt"
import { GoogleSync } from "@/features/google/components/google-sync"
import { todayKey } from "@/lib/date"
import { PixelProgress } from "@/components/pixel/pixel-progress"
import { isActive, NAV_ITEMS, SETTINGS_ITEM, type NavItem } from "./nav-items"

function Logo({ collapsed }: { collapsed?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-xl px-1 outline-none focus-visible:ring-4 focus-visible:ring-pink-300">
      <span className="grid size-10 place-items-center rounded-xl border-2 border-ink bg-pink-100 shadow-[0_2px_0_0_var(--ink)]">
        <PixelSprite grid={catGrid("happy").slice(4)} palette={CAT_PALETTE} className="h-6" />
      </span>
      {!collapsed && <span className="font-pixel text-xl text-ink">CozyTask</span>}
    </Link>
  )
}

function SidebarCompanion() {
  const c = useCompanion()
  return (
    <Link
      href="/companion"
      className="flex items-center gap-3 rounded-2xl border-2 border-ink bg-sage-100 p-3 shadow-[0_3px_0_0_var(--ink)] transition-transform hover:-translate-y-0.5"
    >
      <CompanionSprite mood={c.mood} accessories={c.accessories} className="size-12 shrink-0" still />
      <div className="min-w-0 flex-1">
        <p className="font-pixel truncate leading-none">{c.name}</p>
        <p className="mt-1 mb-1.5 text-xs font-bold text-ink-soft">Level {c.level}</p>
        <PixelProgress value={c.percent} size="sm" fill="bg-sage-500" label="Companion experience" />
      </div>
    </Link>
  )
}

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      title={item.label}
      className={cn(
        "flex items-center gap-3 rounded-xl border-2 px-3 py-2.5 font-bold transition-all md:justify-center lg:justify-start",
        active
          ? "border-ink bg-pink-300 text-ink shadow-[0_3px_0_0_var(--ink)]"
          : "border-transparent text-ink-soft hover:border-line hover:bg-pink-50 hover:text-ink"
      )}
    >
      <item.icon className="size-5 shrink-0" strokeWidth={2.25} />
      <span className="md:sr-only lg:not-sr-only">{item.label}</span>
    </Link>
  )
}

function Sidebar({ hydrated }: { hydrated: boolean }) {
  const pathname = usePathname()
  return (
    <aside className="sticky top-0 hidden h-dvh shrink-0 flex-col gap-6 border-r-2 border-ink bg-paper/80 px-3 py-6 backdrop-blur md:flex md:w-20 lg:w-64 lg:px-5">
      <div className="hidden lg:block">
        <Logo />
      </div>
      <div className="mx-auto lg:hidden">
        <Logo collapsed />
      </div>

      <nav aria-label="Main" className="grid gap-1.5">
        {NAV_ITEMS.map((item) => (
          <SidebarLink key={item.href} item={item} active={isActive(pathname, item.href)} />
        ))}
      </nav>

      {hydrated && (
        <div className="mt-auto grid gap-3">
          <MiniTimer className="justify-center lg:justify-start" compact />
          <nav aria-label="Account">
            <SidebarLink item={SETTINGS_ITEM} active={isActive(pathname, SETTINGS_ITEM.href)} />
          </nav>
          <div className="hidden lg:block">
            <SidebarCompanion />
          </div>
        </div>
      )}
    </aside>
  )
}

function MobileSettingsLink() {
  const active = isActive(usePathname(), SETTINGS_ITEM.href)
  return (
    <Link
      href={SETTINGS_ITEM.href}
      aria-label="Settings"
      aria-current={active ? "page" : undefined}
      className={cn(
        "grid size-10 place-items-center rounded-xl border-2 transition-colors",
        active ? "border-ink bg-pink-300 shadow-[0_2px_0_0_var(--ink)]" : "border-transparent text-ink-soft hover:bg-pink-50"
      )}
    >
      <SETTINGS_ITEM.icon className="size-5" strokeWidth={2.25} />
    </Link>
  )
}

function MobileNav() {
  const pathname = usePathname()
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-ink bg-paper/95 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-7">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href)
          return (
            <li key={item.href} className="min-w-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="flex flex-col items-center gap-0.5 py-1 text-[11px] font-bold"
              >
                <span
                  className={cn(
                    "grid h-8 w-full max-w-11 place-items-center rounded-xl border-2 transition-all",
                    active ? "border-ink bg-pink-300 shadow-[0_2px_0_0_var(--ink)]" : "border-transparent text-ink-soft"
                  )}
                >
                  <item.icon className="size-5" strokeWidth={2.25} />
                </span>
                <span className={active ? "text-ink" : "text-ink-soft"}>{item.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function LoadingScreen() {
  return (
    <div className="grid min-h-[60dvh] place-items-center" aria-busy="true" aria-live="polite">
      <div className="flex flex-col items-center gap-3">
        <PixelSprite grid={catGrid("sleepy")} palette={CAT_PALETTE} className="h-16 animate-bob" />
        <p className="font-pixel text-ink-soft">Opening your planner…</p>
      </div>
    </div>
  )
}

function FocusTicker() {
  useFocusTicker()
  useSiteBlockerBridge()
  return null
}

/** Press "N" anywhere (outside text fields) to create a task. */
function useNewTaskShortcut() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "n" || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      const el = e.target as HTMLElement | null
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return
      if (document.querySelector("[role=dialog], [role=alertdialog]")) return
      e.preventDefault()
      useTaskEditor.getState().openCreate({ dueDate: todayKey() })
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
}

function GlobalShortcuts() {
  useNewTaskShortcut()
  return null
}

export function AppShell({ children }: { children: ReactNode }) {
  const hydrated = useHydrated()

  return (
    <>
      <div className="flex min-h-dvh">
        <Sidebar hydrated={hydrated} />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between border-b-2 border-ink bg-paper/90 px-4 py-2.5 backdrop-blur md:hidden">
            <Logo />
            <div className="flex items-center gap-2">
              {hydrated && <MiniTimer compact />}
              <MobileSettingsLink />
            </div>
          </header>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 sm:px-6 md:pb-10 lg:px-10 lg:pt-10">
            {hydrated ? children : <LoadingScreen />}
          </main>
        </div>
      </div>
      <MobileNav />
      {hydrated && (
        <>
          <FocusTicker />
          <GlobalShortcuts />
          <GoogleSync />
          <TaskEditorDialog />
          <WelcomeDialog />
          <SignInPrompt />
        </>
      )}
      <Toaster position="top-center" richColors={false} />
    </>
  )
}
