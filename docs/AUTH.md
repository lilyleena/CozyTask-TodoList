# Sign-in with Google

CozyTask uses [Auth.js](https://authjs.dev) (v5) with the Google provider. Everything runs inside the
Next.js app, so it deploys to Vercel with no extra server. Users, accounts and sessions are stored in
Postgres through the Prisma adapter.

| Piece | Where |
| --- | --- |
| Auth.js config (Google provider, Prisma adapter, database sessions) | `src/auth.ts` |
| Auth routes (`/api/auth/*`) | `src/app/api/auth/[...nextauth]/route.ts` |
| Sign in / sign out actions | `src/features/account/actions.ts` |
| Current user helper for Server Components / Actions | `src/lib/session.ts` (`getCurrentUser`) |
| Account card on the Settings page | `src/features/account/components/account-card.tsx` |

Signing in is optional. Tasks still live in `localStorage` until step 3 of [BACKEND.md](BACKEND.md).

## Google OAuth client

In [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services → Credentials**,
open your OAuth client (type **Web application**):

- **Authorized redirect URIs** (not "JavaScript origins"), one per environment:
  - `http://localhost:3000/api/auth/callback/google`
  - `https://<your-app>.vercel.app/api/auth/callback/google`
  - any custom domain: `https://<domain>/api/auth/callback/google`
- **OAuth consent screen**: while the app is in *Testing*, only accounts listed under **Test users**
  can sign in. Publish the app to let anyone sign in.

Preview deployments get a new URL each time, and Google only accepts exact redirect URIs, so sign-in
works on the production URL (and custom domains) but not on preview URLs.

## Local setup

1. `cp .env.example .env`, then fill in `AUTH_SECRET`, `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.
2. `docker compose up -d` (local Postgres on port 5433), then `pnpm db:migrate`.
   Or point `DATABASE_URL` at a Neon branch and skip Docker.
3. `pnpm dev`, open **Settings → Account → Sign in with Google**.

## Deploying to Vercel + Neon

1. **Neon**: create a project (free tier is fine). From **Connect**, copy both connection strings:
   the pooled one (host contains `-pooler`) and the direct one.
2. **Vercel**: import the Git repository. In **Settings → Environment Variables** (Production), add:

   | Name | Value |
   | --- | --- |
   | `DATABASE_URL` | Neon pooled connection string |
   | `DIRECT_URL` (or `DATABASE_URL_UNPOOLED`) | Neon direct connection string (used by migrations) |
   | `AUTH_SECRET` | a new long random string (don't reuse the local one) |
   | `AUTH_GOOGLE_ID` | Google client ID |
   | `AUTH_GOOGLE_SECRET` | Google client secret |

   Vercel's Neon integration (Storage → Neon) can set the database variables for you; check that it
   provides both a pooled and a direct (unpooled) URL and map them to the names above.
3. **Deploy.** The `vercel-build` script runs `prisma migrate deploy` (creates or updates tables),
   then `next build`. `pnpm install` regenerates the Prisma client via `postinstall`.
4. **Google**: add `https://<your-app>.vercel.app/api/auth/callback/google` as a redirect URI.

Auth.js detects Vercel and trusts its host automatically, so `AUTH_URL` is not needed.

## How it behaves

- **Sessions** are rows in the `Session` table (30 days by default). Users are created in `User` on
  first sign-in and linked through `Account` (`provider = "google"`).
- **Sign out** deletes the CozyTask session. It does not sign the browser out of Google.
- The Google button asks Google to show the account picker every time (`prompt=select_account`).
