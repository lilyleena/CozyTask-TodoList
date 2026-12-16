import { CalendarDays, ChartColumnBig, House, ListTodo, NotebookPen, PawPrint, Settings, Timer, type LucideIcon } from "lucide-react"

export interface NavItem {
  href: string
  label: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/tasks", label: "Tasks", icon: ListTodo },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/focus", label: "Focus", icon: Timer },
  { href: "/notes", label: "Notes", icon: NotebookPen },
  { href: "/stats", label: "Stats", icon: ChartColumnBig },
  { href: "/companion", label: "Buddy", icon: PawPrint },
]

/** Lives in the sidebar footer on desktop and the header on mobile. */
export const SETTINGS_ITEM: NavItem = { href: "/settings", label: "Settings", icon: Settings }

export const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)
