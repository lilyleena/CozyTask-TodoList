# CozyTask ✿

A cozy, gamified daily planner with a pixel-art companion.

```bash
pnpm install
pnpm dev         # http://localhost:3000
pnpm build && pnpm start
```

No setup or environment variables are needed. **Google Calendar sync** is optional and set up from inside the app (Settings → Google Calendar) with a small Google Apps Script. No Google Cloud project is needed. See [docs/GOOGLE_CALENDAR.md](docs/GOOGLE_CALENDAR.md).

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| UI | Tailwind CSS v4, shadcn/ui (Radix), lucide icons |
| State | Zustand (one store per feature) |
| Validation | Zod: forms, saved data, backup files |
| Forms | React Hook Form + `@hookform/resolvers/zod` |
| Persistence | Tasks, focus history and companion data in `localStorage`. [docs/BACKEND.md](docs/BACKEND.md) covers moving them to the database |
| Google Calendar | A Google Apps Script "bridge" the user deploys in their own account (CalendarApp), reached through one validated proxy route |

## Features

- **Dashboard:** greeting that changes with the time of day, date card, daily progress, quick-add, today's tasks, upcoming tasks, companion, daily note.
- **Tasks:** create, edit, delete (with undo), complete; search; filter by status, category and priority; sort.
- **Calendar:** month and week views, markers on days with tasks, panel for the selected day.
- **Stats:** total completed, streaks, most productive weekday, 7-day chart, 15-week history grid, category breakdown.
- **Focus:** Pomodoro timer (focus, short break, long break) with adjustable lengths and a session log. It keeps running across pages and reloads.
- **Notes & diary:** Notion-style notes (headings, to-dos, lists, quotes, code, `/` menu, templates, colors, pins, search) and a diary with one page per day, moods, a mood calendar, a writing streak and daily prompts.
- **Companion:** earns XP, levels up, unlocks characters (animals, original anime-style heroes and original pirates), skins and accessories, reacts to your day, gets treats for daily goals.
- **Site blocking:** blocks YouTube, Facebook, TikTok and Instagram while a focus session runs, with a cancel button. A web page can't block other tabs, so this needs the small extension in `extension/`: open `chrome://extensions`, turn on Developer mode, click **Load unpacked** and pick that folder. It listens on `localhost` and `cozy-task.vercel.app`; if your domain is different, edit `matches` in `extension/manifest.json`.
- **Settings:** your name, companion name, week start, default category and priority, daily goal, timer sound, JSON backup export/import, reset everything.
- **First run:** a short welcome dialog with optional starter tasks.
- **Google Calendar:** your Google events appear in CozyTask's calendar and on the dashboard. Dated tasks are copied to a separate "CozyTask" calendar in Google and kept up to date.
- **Shortcut:** press **N** anywhere to add a task.

## Structure

```
src/
  app/                 routes (thin server pages), layout, template (page transitions),
                       not-found, error, icon.svg, manifest, globals.css (design tokens)
  components/
    ui/                shadcn primitives, restyled to the cozy look
    pixel/             PixelSprite renderer, sprite art, progress bar, switch, empty state, confirm dialog
    form/              FormField (label + control + error) shared by every form
    layout/            app shell (sidebar / mobile tab bar), page headers
  features/
    tasks/             schema.ts (Zod), types, store, selectors, editor dialog, list & item UI
    calendar/          month + week views and day panel
    stats/             pure stat helpers + charts
    focus/             schema.ts, Pomodoro store, global ticker, timer UI
    notes/             schema.ts, store, Tiptap editor, notes and diary UI
    companion/         schema.ts, XP/levels, mood, treats, rewards glue, companion UI
    settings/          schema.ts, store, backup (export/import/reset), settings page, welcome dialog
    google/            Apps Script source, bridge contracts (schema.ts), client store, sync engine, events hook, setup UI
    dashboard/         home page composition
  lib/                 date helpers, storage adapter, shared Zod helpers
  hooks/               useHydrated, useNow
```

## Data & validation

- **Saved data:** each feature has its own Zustand store, saved to `localStorage` under `cozytask:<slice>`. `src/lib/storage.ts` decides where data lives.
- **Zod schemas are the source of truth:** TypeScript types are generated from them (`z.infer`), so types and validation can't drift apart.
- **Data from storage is checked on load:** each store's `merge` runs it through its schema.
  - A broken task is dropped and the rest are kept.
  - A bad setting falls back to its default instead of wiping everything.
- **Forms:** React Hook Form with `zodResolver`, using the same schemas, so the rules match everywhere.
- **Store actions validate too:** `addTask` and `updateTask` re-check their input, ready to be reused as API request validation later.
- **Cross-feature rules:** completing a task grants XP, the daily goal gives a treat, focus sessions grant XP. These live in `features/companion/rewards.ts`, so each store stays independent.
