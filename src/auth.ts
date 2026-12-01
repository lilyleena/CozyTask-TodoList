import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { db } from "@/lib/db"

/**
 * Sign in with Google, handled entirely by Auth.js inside this app (works on Vercel as is).
 * Reads AUTH_SECRET, AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET from the environment.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  // The Prisma 7 generated client is structurally the same as @prisma/client's type.
  adapter: PrismaAdapter(db as unknown as Parameters<typeof PrismaAdapter>[0]),
  // Sessions live in the Session table, so signing out (or deleting the row) ends them server-side.
  session: { strategy: "database" },
  providers: [Google],
  callbacks: {
    // Only these fields reach the browser via /api/auth/session; settings columns stay server-side.
    session({ session, user }) {
      return {
        expires: session.expires,
        user: { id: user.id, name: user.name, email: user.email, image: user.image },
      } as typeof session
    },
  },
})
