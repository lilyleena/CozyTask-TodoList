import { NextResponse, type NextRequest } from "next/server"
import { proxyRequestSchema } from "@/features/google/schema"

/**
 * Thin proxy to the user's Apps Script web app. Calling it server-side avoids
 * browser CORS quirks with script.google.com's redirects. Only URLs of the
 * exact Apps Script /exec form are accepted, so this can't reach other hosts.
 */
export async function POST(req: NextRequest) {
  const parsed = proxyRequestSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Invalid request" }, { status: 400 })
  }
  const { url, payload } = parsed.data

  let res: Response
  try {
    res = await fetch(url, {
      method: "POST",
      // text/plain keeps Apps Script happy (it reads e.postData.contents).
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(90_000),
    })
  } catch {
    return NextResponse.json({ ok: false, error: "unreachable" }, { status: 502 })
  }

  const text = await res.text()
  try {
    return NextResponse.json(JSON.parse(text), { headers: { "Cache-Control": "no-store" } })
  } catch {
    // Google answers with an HTML page when the deployment isn't public or was removed.
    return NextResponse.json({ ok: false, error: res.status === 404 ? "not_found" : "not_public" }, { status: 502 })
  }
}
