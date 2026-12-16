const $ = (id) => document.getElementById(id)

let target = null
try {
  const url = new URL(decodeURIComponent(location.hash.slice(1)))
  if (url.protocol === "https:" || url.protocol === "http:") target = url
} catch {}
if (target) $("site").textContent = target.hostname.replace(/^www\./, "")

async function render() {
  const { endsAt = 0, cancelled = false } = await chrome.storage.local.get(["endsAt", "cancelled"])
  const left = endsAt - Date.now()
  const blocking = !cancelled && left > 0

  $("back").hidden = $("cancel").hidden = $("clock").hidden = !blocking
  $("open").hidden = blocking || !target
  $("title").textContent = blocking ? "It's focus time" : "You're free to go"
  $("message").hidden = !blocking
  if (blocking) {
    const s = Math.ceil(left / 1000)
    $("clock").textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0")
  }
}

$("back").onclick = async () => {
  if (history.length > 2) return history.go(-2)
  const tab = await chrome.tabs.getCurrent()
  chrome.tabs.remove(tab.id)
}
$("cancel").onclick = async () => {
  await chrome.storage.local.set({ cancelled: true })
  if (target) location.replace(target.href)
  else render()
}
$("open").onclick = () => location.replace(target.href)

render()
setInterval(render, 500)
