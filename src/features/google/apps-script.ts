/**
 * Source of the Google Apps Script "bridge" the user deploys in their own Google account.
 * It replaces a Google Cloud OAuth client: the script runs as the user, uses the built-in
 * CalendarApp service, and only answers requests carrying the shared secret.
 *
 * Bump BRIDGE_VERSION when the protocol changes so the app can ask users to redeploy.
 */
export const BRIDGE_VERSION = 1

export function buildAppsScript(secret: string) {
  return `/**
 * CozyTask ↔ Google Calendar bridge (v${BRIDGE_VERSION})
 * Paste into a new project at https://script.google.com, then
 * Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 * Keep the SECRET private: anyone with the URL *and* the secret can use this bridge.
 */
const SECRET = "${secret}";
const VERSION = ${BRIDGE_VERSION};
const CALENDAR_NAME = "CozyTask";
const MARKER = "[cozytask-calendar]";
const EVENT_MINUTES = 30;
const COLORS = { low: "2", medium: "5", high: "11", done: "8" };
const MAX_CALENDARS = 12;
const MAX_EVENTS_PER_CALENDAR = 250;

function doGet() {
  return json({ ok: true, app: "cozytask-bridge", version: VERSION });
}

function doPost(e) {
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (!safeEqual(String(req.secret || ""), SECRET)) return json({ ok: false, error: "bad_secret" });
    switch (req.action) {
      case "ping": return json(ping());
      case "events": return json(listEvents(req.start, req.end, req.timeZone));
      case "sync": return json(withLock(function () { return sync(req.timeZone, req.upserts || [], req.deletes || []); }));
      default: return json({ ok: false, error: "unknown_action" });
    }
  } catch (err) {
    return json({ ok: false, error: String((err && err.message) || err) });
  }
}

function ping() {
  return {
    ok: true,
    version: VERSION,
    email: Session.getEffectiveUser().getEmail(),
    timeZone: Session.getScriptTimeZone(),
  };
}

/* ---------- reading events ---------- */

function listEvents(start, end, tz) {
  const zone = tz || Session.getScriptTimeZone();
  const from = Utilities.parseDate(start + " 00:00", zone, "yyyy-MM-dd HH:mm");
  const to = new Date(Utilities.parseDate(end + " 00:00", zone, "yyyy-MM-dd HH:mm").getTime() + 86400000);
  const cozyId = PropertiesService.getScriptProperties().getProperty("calendarId");
  const calendars = CalendarApp.getAllCalendars()
    .filter(function (c) { return !c.isHidden() && c.isSelected() && c.getId() !== cozyId; })
    .slice(0, MAX_CALENDARS);

  const events = [];
  calendars.forEach(function (cal) {
    let items;
    try { items = cal.getEvents(from, to).slice(0, MAX_EVENTS_PER_CALENDAR); } catch (err) { return; }
    items.forEach(function (ev) {
      const allDay = ev.isAllDayEvent();
      let startKey, endKey, startTime = null, endTime = null;
      if (allDay) {
        startKey = fmt(ev.getAllDayStartDate(), zone, "yyyy-MM-dd");
        endKey = fmt(new Date(ev.getAllDayEndDate().getTime() - 86400000), zone, "yyyy-MM-dd");
        if (endKey < startKey) endKey = startKey;
      } else {
        startKey = fmt(ev.getStartTime(), zone, "yyyy-MM-dd");
        startTime = fmt(ev.getStartTime(), zone, "HH:mm");
        // An event ending exactly at midnight doesn't occupy the next day.
        const endAt = new Date(ev.getEndTime().getTime() - 1);
        endKey = fmt(endAt, zone, "yyyy-MM-dd");
        if (endKey < startKey) endKey = startKey;
        endTime = fmt(ev.getEndTime(), zone, "HH:mm");
      }
      events.push({
        id: cal.getId() + ":" + ev.getId() + ":" + startKey + (startTime || ""),
        calendarId: cal.getId(),
        calendarName: cal.getName(),
        color: cal.getColor() || "#7986cb",
        title: ev.getTitle() || "(No title)",
        allDay: allDay,
        startKey: startKey,
        endKey: endKey,
        startTime: startTime,
        endTime: endTime,
        htmlLink: "https://calendar.google.com/calendar/r/day/" + startKey.replace(/-/g, "/"),
      });
    });
  });
  return { ok: true, events: events };
}

/* ---------- writing tasks ---------- */

function sync(tz, upserts, deletes) {
  const cal = cozyCalendar(tz);
  const props = PropertiesService.getScriptProperties();
  const result = { ok: true, upserted: [], deleted: [], failed: [] };

  upserts.forEach(function (t) {
    try { upsertTask(cal, props, t, tz); result.upserted.push(t.id); }
    catch (err) { result.failed.push({ id: t.id, error: String(err.message || err) }); }
  });
  deletes.forEach(function (id) {
    try {
      const ev = findEvent(cal, props, id, null);
      if (ev) ev.deleteEvent();
      props.deleteProperty("t:" + id);
      result.deleted.push(id);
    } catch (err) { result.failed.push({ id: id, error: String(err.message || err) }); }
  });
  return result;
}

function cozyCalendar(tz) {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty("calendarId");
  let cal = savedId ? CalendarApp.getCalendarById(savedId) : null;
  if (!cal) {
    // Reuse a CozyTask calendar from an earlier setup instead of making a duplicate.
    cal = CalendarApp.getCalendarsByName(CALENDAR_NAME).filter(function (c) {
      return c.isOwnedByMe() && (c.getDescription() || "").indexOf(MARKER) >= 0;
    })[0] || null;
  }
  if (!cal) {
    cal = CalendarApp.createCalendar(CALENDAR_NAME, { color: CalendarApp.Color.PINK, timeZone: tz || Session.getScriptTimeZone() });
    cal.setDescription("Tasks with due dates from your CozyTask planner. Edit them in CozyTask: changes made here may be overwritten. " + MARKER);
  }
  if (cal.getId() !== savedId) props.setProperty("calendarId", cal.getId());
  return cal;
}

/** Finds the event for a task: saved id first, then by tag near the due date (after a reinstall). */
function findEvent(cal, props, taskId, dueDate) {
  const saved = props.getProperty("t:" + taskId);
  if (saved) {
    const ev = cal.getEventById(saved);
    if (ev) return ev;
  }
  if (!dueDate) return null;
  const zone = cal.getTimeZone();
  const day = Utilities.parseDate(dueDate + " 00:00", zone, "yyyy-MM-dd HH:mm");
  const hits = cal.getEvents(new Date(day.getTime() - 86400000), new Date(day.getTime() + 2 * 86400000))
    .filter(function (ev) { return ev.getTag("cozytaskId") === taskId; });
  return hits[0] || null;
}

function upsertTask(cal, props, t, tz) {
  const zone = tz || cal.getTimeZone();
  const title = (t.completed ? "✓ " : "") + t.title;
  const label = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  const description = [t.description, label(t.category) + " · " + label(t.priority) + " priority" + (t.completed ? " · Done ✓" : ""), "Synced from CozyTask"]
    .filter(function (s) { return s; }).join("\\n\\n");

  let ev = findEvent(cal, props, t.id, t.dueDate);
  if (t.dueTime) {
    const start = Utilities.parseDate(t.dueDate + " " + t.dueTime, zone, "yyyy-MM-dd HH:mm");
    const end = new Date(start.getTime() + EVENT_MINUTES * 60000);
    if (ev) { ev.setTime(start, end); ev.setTitle(title); }
    else ev = cal.createEvent(title, start, end);
  } else {
    // Noon in the calendar's zone avoids off-by-one days for all-day events.
    const day = Utilities.parseDate(t.dueDate + " 12:00", cal.getTimeZone(), "yyyy-MM-dd HH:mm");
    if (ev) { ev.setAllDayDate(day); ev.setTitle(title); }
    else ev = cal.createAllDayEvent(title, day);
  }
  ev.setDescription(description);
  ev.setColor(t.completed ? COLORS.done : COLORS[t.priority] || COLORS.medium);
  // Tasks shouldn't mark you as busy (ignored if this Calendar feature isn't available).
  try { ev.setTransparency(CalendarApp.EventTransparency.TRANSPARENT); } catch (err) {}
  ev.setTag("cozytaskId", t.id);
  props.setProperty("t:" + t.id, ev.getId());
}

/* ---------- helpers ---------- */

function withLock(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function fmt(date, zone, pattern) { return Utilities.formatDate(date, zone, pattern); }

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
`
}
