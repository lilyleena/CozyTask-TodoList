# Backend roadmap: PostgreSQL + Prisma + Auth.js

CozyTask stores everything in `localStorage`. Google Calendar sync runs through an Apps Script bridge and needs no backend. This is the plan for adding a real backend later without rewriting the UI.

Auth.js with Google sign-in needs a Google Cloud OAuth client. Email (magic link) or GitHub sign-in are alternatives that avoid it.

## Reusable pieces

| Piece | Where | Reused for |
| --- | --- | --- |
| Zod input schemas | `features/*/schema.ts` (`taskInputSchema`, `profileFormSchema`, …) | Validating API / Server Action payloads |
| Zod stored-data schemas | `taskSchema`, `persistedCompanionSchema`, … | Shape of DB rows and responses |
| Single write path | store actions (`addTask`, `updateTask`, `setCompleted`, …) and `useTaskActions` | Swap the body for server calls; components don't change |
| Backup format | `features/settings/backup.ts` (`backupSchema`) | One-time import of a user's local data into their new account |

## Steps

1. **Database.** Add Prisma with PostgreSQL. Draft model:

   ```prisma
   model User {
     id            String   @id @default(cuid())
     email         String   @unique
     name          String?
     weekStartsOn  Int      @default(1)
     soundEnabled  Boolean  @default(true)
     tasks         Task[]
     companion     Companion?
     sessions      FocusSession[]
     // + Auth.js Account / Session / VerificationToken models
   }

   model Task {
     id          String    @id @default(cuid())
     userId      String
     user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
     title       String    @db.VarChar(80)
     description String    @default("") @db.VarChar(400)
     category    String
     priority    String
     dueDate     String?   // "yyyy-MM-dd": calendar day, deliberately not a timestamp
     dueTime     String?   // "HH:mm"
     completed   Boolean   @default(false)
     completedAt DateTime?
     createdAt   DateTime  @default(now())
     updatedAt   DateTime  @updatedAt
     @@index([userId, dueDate])
   }

   model Companion {
     userId         String  @id
     user           User    @relation(fields: [userId], references: [id], onDelete: Cascade)
     name           String  @default("Mochi")
     xp             Int     @default(0)
     dailyGoal      Int     @default(3)
     treats         Json
     awarded        Json
     lastRewardDate String?
   }

   model FocusSession {
     id          String   @id @default(cuid())
     userId      String
     user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
     mode        String
     minutes     Int
     completedAt DateTime
   }
   ```

2. **Auth.** Add Auth.js with the Prisma adapter. Guard the data routes in `proxy.ts`; in Next 16, `middleware` was renamed `proxy`.
3. **Server Actions.** For example `createTask(input)`: check the user is logged in, run `taskInputSchema.parse(input)`, then `prisma.task.create`. Do the same for update, complete and delete. Award XP on the server so it can't be faked.
4. **Client stores become caches.** Each store action calls its Server Action and updates the store with an optimistic update. Remove `persist` (or keep it only as an offline cache).
5. **Migration.** On first sign-in, if `localStorage` has data, offer "Import your local planner". Build it with `createBackup()`, send it to a `importBackup` action that validates with `backupSchema`, then clear local storage.
