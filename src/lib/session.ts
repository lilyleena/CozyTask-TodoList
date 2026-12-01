import "server-only"
import { cache } from "react"
import { auth } from "@/auth"

export type CurrentUser = { id: string; name: string | null; email: string; image: string | null }

/**
 * The Data Access Layer entry point: the signed-in user, or null.
 * Reads the request cookies, so callers must render inside a <Suspense> boundary.
 * Server Actions must call this themselves rather than trust the client.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const session = await auth()
  const u = session?.user
  if (!u?.id || !u.email) return null
  return { id: u.id, name: u.name ?? null, email: u.email, image: u.image ?? null }
})
