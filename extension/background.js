const BLOCKED_DOMAINS = [
  "youtube.com", "youtu.be",
  "facebook.com", "fb.com", "fb.watch",
  "tiktok.com",
  "instagram.com",
]

function isDistracting(raw) {
  try {
    const { protocol, hostname } = new URL(raw)
    if (protocol !== "http:" && protocol !== "https:") return false
    return BLOCKED_DOMAINS.some((d) => hostname === d || hostname.endsWith("." + d))
  } catch {
    return false
  }
}

// State lives in chrome.storage because MV3 service workers are shut down when idle.
// The end time is checked on every use, so blocking stops by itself when the timer runs out.
async function shouldBlock() {
  const { endsAt = 0, cancelled = false } = await chrome.storage.local.get(["endsAt", "cancelled"])
  return !cancelled && endsAt > Date.now()
}

function block(tabId, url) {
  const page = chrome.runtime.getURL("blocked.html") + "#" + encodeURIComponent(url)
  chrome.tabs.update(tabId, { url: page }).catch(() => {})
}

async function sweep() {
  if (!(await shouldBlock())) return
  for (const tab of await chrome.tabs.query({})) {
    if (tab.id != null && tab.url && isDistracting(tab.url)) block(tab.id, tab.url)
  }
}

// Fires for new loads and for in-page (single-page app) URL changes.
chrome.tabs.onUpdated.addListener(async (tabId, change) => {
  if (!change.url || !isDistracting(change.url)) return
  if (await shouldBlock()) block(tabId, change.url)
})

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && (changes.endsAt || changes.cancelled)) sweep()
})
