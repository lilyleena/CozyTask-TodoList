import { NextResponse, type NextRequest } from "next/server"

/**
 * Production only: send visitors on any other address of this deployment (Vercel's extra
 * *.vercel.app aliases) to the main one. Google sign-in only accepts redirect URIs that are
 * registered exactly, so it only works on the main address.
 *
 * VERCEL_PROJECT_PRODUCTION_URL is set by Vercel (e.g. "cozy-task.vercel.app", or the custom
 * domain once one is added). Locally and on preview deployments this does nothing.
 */
export function proxy(request: NextRequest) {
  const canonical = process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : undefined
  const host = request.headers.get("host")
  if (!canonical || !host || host === canonical) return NextResponse.next()

  const target = new URL(request.nextUrl.pathname + request.nextUrl.search, `https://${canonical}`)
  return NextResponse.redirect(target, 308)
}

export const config = {
  // Everything except build assets and image optimization.
  matcher: ["/((?!_next/static|_next/image).*)"],
}
