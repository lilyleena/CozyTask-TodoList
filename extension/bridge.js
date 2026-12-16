// Runs on the CozyTask page and passes messages between the app and the extension.
function report(values) {
  window.postMessage(
    { source: "cozytask-blocker", type: "status", cancelled: values.cancelled === true },
    location.origin
  )
}

const reportCurrent = () => chrome.storage.local.get("cancelled").then(report)

window.addEventListener("message", (event) => {
  if (event.source !== window || event.origin !== location.origin) return
  const msg = event.data
  if (!msg || msg.source !== "cozytask-app" || !chrome.runtime?.id) return

  if (msg.type === "state") {
    const next = { endsAt: typeof msg.endsAt === "number" ? msg.endsAt : 0 }
    // A new session starts fresh; pausing keeps an earlier "cancel".
    if (msg.reset === true) next.cancelled = false
    chrome.storage.local.set(next).then(reportCurrent)
  } else if (msg.type === "cancel" || msg.type === "resume") {
    chrome.storage.local.set({ cancelled: msg.type === "cancel" }).then(reportCurrent)
  }
})

// Keeps the app in sync when "Cancel" is clicked on the blocked page.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.cancelled) reportCurrent()
})
