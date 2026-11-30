# Google Calendar sync (no Google Cloud needed)

CozyTask connects to Google Calendar through a small **Google Apps Script** that you deploy in your own Google account. You only need a normal Google account. There's no Google Cloud project, OAuth client or server configuration.

## What it does

- **Shows** your Google events in CozyTask: month and week views, the day panel, and "Today's schedule" on the dashboard. Hidden or unticked calendars in Google are skipped.
- **Copies** every task that has a due date into a separate **"CozyTask"** calendar, and keeps it updated when you edit, complete, delete or un-date a task.
- **Never changes** your other calendars.

## Setup (about 5 minutes)

Everything is guided in **Settings → Google Calendar**:

1. **Copy script.** It contains a random secret key generated for you. Keep it private.
2. Open [script.google.com](https://script.google.com/home/projects/create). Replace the sample code with the script and press **Save**.
3. **Deploy → New deployment →** gear icon **→ Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, then **Authorize access**. Google warns "Google hasn't verified this app" because it's your own script: choose **Advanced → Go to (project name) → Allow**.
4. Copy the **Web app URL** (it ends in `/exec`), paste it into CozyTask and press **Connect**.

## Why "Anyone" is safe enough here

"Anyone" only means Google doesn't require a login to call the URL. The script ignores every request that doesn't carry the secret key, which exists only in your script and in this browser. Treat the URL and the script like a password.

To revoke access completely, delete the project at script.google.com, or go to [myaccount.google.com/permissions](https://myaccount.google.com/permissions) and remove it.

## How the sync behaves

- **When changes are pushed:** about 2.5 seconds after a task changes, every 5 minutes, and when you come back online. **Settings → Sync now** forces a sync.
- **Which tasks are synced:**
  - A task with a time becomes a 30-minute event; a date-only task becomes all-day.
  - Event colour follows priority, and completed tasks turn grey with a ✓.
  - Tasks due more than 30 days ago are not pushed the first time.
- **No duplicates:** the script remembers which event belongs to which task, and tags each event with the task's ID, so a reinstall can still find it.
- **Direction:** tasks go CozyTask → Google. Edits made in Google to the CozyTask calendar are overwritten by the next sync. Google events are shown, but don't become tasks.
- **Disconnect** forgets the script on this device. The "CozyTask" calendar stays in Google.

## Updating the script

If CozyTask says the script is out of date, or the secret doesn't match:

1. Go to **Settings → Google Calendar → Set up again** and copy the new script.
2. In the Apps Script project, paste it over the old code.
3. Choose **Deploy → Manage deployments → Edit → Version: New version → Deploy**. This keeps the same URL.
4. Paste the URL into CozyTask again.

## Troubleshooting

| Message | Fix |
| --- | --- |
| "The script isn't reachable" | In the deployment, set **Who has access: Anyone**, and make sure you pasted the **Web app** URL ending in `/exec`, not the editor URL. |
| "The script's secret doesn't match" | You pasted an older copy of the script. Copy it again from Settings and redeploy a new version. |
| "That script deployment no longer exists" | The deployment was archived or deleted. Create a new deployment and paste its URL. |
| Events don't appear | In Google Calendar, make sure the calendar is ticked under "My calendars". Then refresh CozyTask's calendar. |
| Slow first sync | Apps Script writes about 2–3 events per second. Many tasks take a minute the first time. |
