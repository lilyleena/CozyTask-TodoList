"use client"

import Link from "next/link"
import { useRef, useState, type ReactNode } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRight, Download, Minus, Plus, RotateCcw, Upload } from "lucide-react"
import { toast } from "sonner"
import { FormField } from "@/components/form/form-field"
import { PageHeader, SectionTitle } from "@/components/layout/page-header"
import { ConfirmDialog } from "@/components/pixel/confirm-dialog"
import { PixelSwitch } from "@/components/pixel/pixel-switch"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCompanionStore } from "@/features/companion/store"
import { COMPANION_NAME_MAX } from "@/features/companion/schema"
import { useFocusStore } from "@/features/focus/store"
import { CATEGORIES, PRIORITIES } from "@/features/tasks/constants"
import type { CategoryId, Priority } from "@/features/tasks/types"
import { useTaskStore } from "@/features/tasks/store"
import { downloadBackup, readBackup, resetAllData, restoreBackup, type Backup } from "../backup"
import { profileFormSchema, USER_NAME_MAX } from "../schema"
import { useSettingsStore } from "../store"
import { GoogleCalendarCard } from "@/features/google/components/google-connect"

/** `account` is a server-rendered slot (the Account card reads the session on the server). */
export function SettingsView({ account }: { account?: ReactNode }) {
  // Remount the profile form whenever the saved values change (save, import, reset).
  const profileKey = useSettingsStore((s) => s.userName) + "|" + useCompanionStore((s) => s.name)
  return (
    <>
      <PageHeader title="Settings" subtitle="Make CozyTask feel like yours." />
      <div className="grid gap-6 [&>*]:min-w-0 xl:grid-cols-2">
        <ProfileCard key={profileKey} />
        {account}
        <GoogleCalendarCard />
        <PreferencesCard />
        <DataCard />
        <AboutCard />
      </div>
    </>
  )
}

function Row({ label, hint, htmlFor, children }: { label: string; hint?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b-2 border-dashed border-line py-3 last:border-0">
      <div className="min-w-0">
        <label htmlFor={htmlFor} className="font-bold">
          {label}
        </label>
        {hint && <p className="text-xs text-ink-soft">{hint}</p>}
      </div>
      <div className="ml-auto">{children}</div>
    </div>
  )
}

function ProfileCard() {
  const userName = useSettingsStore((s) => s.userName)
  const update = useSettingsStore((s) => s.update)
  const companionName = useCompanionStore((s) => s.name)
  const rename = useCompanionStore((s) => s.rename)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { userName, companionName },
  })

  const onSubmit = handleSubmit((values) => {
    update({ userName: values.userName })
    rename(values.companionName)
    reset(values)
    toast.success("Profile saved")
  })

  return (
    <section className="cozy-card p-5 sm:p-6">
      <SectionTitle>Profile</SectionTitle>
      <form onSubmit={onSubmit} noValidate className="grid gap-4">
        <FormField label="Your name" htmlFor="user-name" error={errors.userName?.message} optional hint="Used in your daily greeting.">
          <Input
            id="user-name"
            placeholder="e.g. Sam"
            maxLength={USER_NAME_MAX + 4}
            autoComplete="given-name"
            aria-invalid={!!errors.userName}
            {...register("userName")}
          />
        </FormField>
        <FormField label="Companion's name" htmlFor="companion-name-settings" error={errors.companionName?.message}>
          <Input
            id="companion-name-settings"
            maxLength={COMPANION_NAME_MAX + 4}
            aria-invalid={!!errors.companionName}
            {...register("companionName")}
          />
        </FormField>
        <div className="flex justify-end gap-2">
          {isDirty && (
            <Button type="button" variant="outline" onClick={() => reset({ userName, companionName })}>
              Discard
            </Button>
          )}
          <Button type="submit" disabled={!isDirty}>
            Save profile
          </Button>
        </div>
      </form>
    </section>
  )
}

function PreferencesCard() {
  const s = useSettingsStore()
  const dailyGoal = useCompanionStore((c) => c.dailyGoal)
  const setDailyGoal = useCompanionStore((c) => c.setDailyGoal)

  return (
    <section className="cozy-card p-5 sm:p-6">
      <SectionTitle>Preferences</SectionTitle>
      <Row label="Week starts on" hint="Calendar and stats follow this." htmlFor="pref-week">
        <Select value={String(s.weekStartsOn)} onValueChange={(v) => s.update({ weekStartsOn: v === "0" ? 0 : 1 })}>
          <SelectTrigger id="pref-week" className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="1">Monday</SelectItem>
            <SelectItem value="0">Sunday</SelectItem>
          </SelectContent>
        </Select>
      </Row>
      <Row label="Default category" hint="Pre-selected for new tasks." htmlFor="pref-category">
        <Select value={s.defaultCategory} onValueChange={(v) => s.update({ defaultCategory: v as CategoryId })}>
          <SelectTrigger id="pref-category" className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {CATEGORIES.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                <c.icon className="size-4" /> {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Row>
      <Row label="Default priority" htmlFor="pref-priority">
        <Select value={s.defaultPriority} onValueChange={(v) => s.update({ defaultPriority: v as Priority })}>
          <SelectTrigger id="pref-priority" className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            {PRIORITIES.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Row>
      <Row label="Daily goal" hint="Tasks to finish for the daily treat.">
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="icon-xs" aria-label="Lower daily goal" disabled={dailyGoal <= 1} onClick={() => setDailyGoal(dailyGoal - 1)}>
            <Minus />
          </Button>
          <span className="font-pixel w-7 text-center text-lg tabular-nums" aria-live="polite">
            {dailyGoal}
          </span>
          <Button variant="outline" size="icon-xs" aria-label="Raise daily goal" disabled={dailyGoal >= 20} onClick={() => setDailyGoal(dailyGoal + 1)}>
            <Plus />
          </Button>
        </div>
      </Row>
      <Row label="Timer sound" hint="A little chime when a session ends." htmlFor="pref-sound">
        <PixelSwitch id="pref-sound" checked={s.soundEnabled} onCheckedChange={(v) => s.update({ soundEnabled: v })} />
      </Row>
      <Row label="Focus durations" hint="Adjust session lengths on the Focus page.">
        <Button asChild variant="outline" size="sm">
          <Link href="/focus">
            Open Focus <ArrowRight />
          </Link>
        </Button>
      </Row>
    </section>
  )
}

function DataCard() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<Backup | null>(null)
  const taskCount = useTaskStore((s) => s.tasks.length)
  const sessions = useFocusStore((s) => s.history.length)

  const onFile = async (file: File | undefined) => {
    if (!file) return
    const result = await readBackup(file)
    if (fileRef.current) fileRef.current.value = ""
    if (!result.ok) return toast.error("Couldn't import that file", { description: result.error })
    setPending(result.backup)
  }

  return (
    <section className="cozy-card p-5 sm:p-6">
      <SectionTitle>Your data</SectionTitle>
      <p className="text-sm text-ink-soft">
        Everything is saved privately in this browser ({taskCount} tasks, {sessions} focus sessions). Make a backup to move
        it to another device or keep it safe.
      </p>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Button
          variant="secondary"
          onClick={() => {
            downloadBackup()
            toast.success("Backup downloaded")
          }}
        >
          <Download /> Export backup
        </Button>
        <Button variant="outline" onClick={() => fileRef.current?.click()}>
          <Upload /> Import backup
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </div>

      <div className="mt-6 rounded-2xl border-2 border-dashed border-coral-300 bg-coral-300/10 p-4">
        <p className="font-bold">Start over</p>
        <p className="mb-3 text-sm text-ink-soft">Deletes all tasks, notes, diary entries, focus history and your companion&apos;s progress (and the tasks&apos; copies in Google Calendar, if connected).</p>
        <ConfirmDialog
          title="Reset everything?"
          description="This permanently deletes all your tasks, notes, diary entries, focus sessions, XP and settings from this browser. Export a backup first if you might want them back."
          confirmLabel="Delete everything"
          onConfirm={() => {
            resetAllData()
            toast("All data cleared", { description: "A fresh start ✿" })
          }}
          trigger={
            <Button variant="destructive" size="sm">
              <RotateCcw /> Reset all data
            </Button>
          }
        />
      </div>

      <AlertDialog open={pending !== null} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace your data?</AlertDialogTitle>
            <AlertDialogDescription>
              {pending &&
                `This backup has ${pending.data.tasks.length} tasks and ${pending.data.focus.history.length} focus sessions. ${pending.data.notes ? "Importing replaces everything currently in this browser." : "Importing replaces everything currently in this browser, except your notes and diary (this backup is older than them)."}`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!pending) return
                restoreBackup(pending)
                toast.success("Backup restored")
                setPending(null)
              }}
            >
              Import
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}

function AboutCard() {
  return (
    <section className="cozy-card bg-pink-50 p-5 sm:p-6">
      <SectionTitle>About CozyTask</SectionTitle>
      <ul className="grid gap-2 text-sm">
        <li>
          <b>Keyboard:</b> press <kbd className="rounded border-2 border-ink bg-paper px-1.5 font-bold">N</kbd> anywhere to add a task.
        </li>
        <li>
          <b>Privacy:</b> no tracking. Sign in with Google to add tasks. Your planner stays on this device unless you export it.
        </li>
        <li>
          <b>Version:</b> 1.0
        </li>
      </ul>
    </section>
  )
}
