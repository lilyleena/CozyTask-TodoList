# Backend roadmap: PostgreSQL + Prisma + Auth.js

CozyTask stores everything in `localStorage`. Google Calendar sync runs through an Apps Script bridge and needs no backend. This is the plan for adding a real backend later without rewriting the UI.

Sign-in uses Auth.js with Google, and everything deploys to Vercel + Neon. See [AUTH.md](AUTH.md).

## Reusable pieces

| Piece | Where | Reused for |
| --- | --- | --- |
| Zod input schemas | `features/*/schema.ts` (`taskInputSchema`, `profileFormSchema`, …) | Validating API / Server Action payloads |
| Zod stored-data schemas | `taskSchema`, `persistedCompanionSchema`, … | Shape of DB rows and responses |
| Single write path | store actions (`addTask`, `updateTask`, `setCompleted`, …) and `useTaskActions` | Swap the body for server calls; components don't change |
| Backup format | `features/settings/backup.ts` (`backupSchema`) | One-time import of a user's local data into their new account |

## Steps

1. **Database.** ✅ Done. Prisma 7 + PostgreSQL. The schema is in `prisma/schema.prisma`, config in `prisma.config.ts`, and the server-only client in `src/lib/db.ts`. Setup:

   ```sh
   cp .env.example .env        # set DATABASE_URL
   docker compose up -d        # or use a hosted Postgres
   pnpm db:migrate             # creates prisma/migrations and the tables
   ```

   On Vercel, the `vercel-build` script applies migrations (`prisma migrate deploy`) before building. The client is regenerated on `pnpm install` (postinstall). Differences from the original draft: settings and timer durations are columns on `User`, treats are three int columns, and the client-side `awarded` map is `Task.xpAwarded`. The live timer state stays on the device.

2. **Auth.** ✅ Done. Auth.js v5 with Google sign-in. See [AUTH.md](AUTH.md). Sign-in is optional for now. Use `getCurrentUser()` from `src/lib/session.ts` inside every Server Action. A `proxy.ts` guard can come with step 3, once there are routes that require sign-in.
3. **Server Actions.** For example `createTask(input)`: check the user is logged in, run `taskInputSchema.parse(input)`, then `prisma.task.create`. Do the same for update, complete and delete. Award XP on the server so it can't be faked.
4. **Client stores become caches.** Each store action calls its Server Action and updates the store with an optimistic update. Remove `persist` (or keep it only as an offline cache).
5. **Migration.** On first sign-in, if `localStorage` has data, offer "Import your local planner". Build it with `createBackup()`, send it to a `importBackup` action that validates with `backupSchema`, then clear local storage.
