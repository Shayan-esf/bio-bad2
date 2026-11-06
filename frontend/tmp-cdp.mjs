import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const udd = fs.mkdtempSync(path.join(os.tmpdir(), 'dossier-h-'))
const shotDir = path.join(udd, 'shots')
fs.mkdirSync(shotDir, { recursive: true })

const chrome = spawn(CHROME, [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${udd}`,
  '--no-first-run', '--disable-gpu', 'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] })

const wsUrl = await new Promise(res => {
  let buf = ''
  chrome.stderr.on('data', d => {
    buf += d.toString()
    const m = buf.match(/ws:\/\/[^\s]+/)
    if (m) res(m[0])
  })
  setTimeout(() => res(null), 8000)
})
if (!wsUrl) { console.log('NO WS'); process.exit(1) })

const list = await (await fetch(`http://localhost:${new URL(wsUrl).port}/json/list`)).json()
const page = list.find(t => t.type === 'page')
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise(r => ws.onopen = r)

let id = 0
const pending = new Map()
ws.onmessage = ev => {
  const m = JSON.parse(ev.data)
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
}
const send = (method, params = {}) => new Promise(res => {
  const i = ++id
  pending.set(i, res)
  ws.send(JSON.stringify({ id: i, method, params }))
})
const ev = async expr => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })
  return r.result?.result?.value
}

await send('Page.enable')
await send('Runtime.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true })
await send('Emulation.setDeviceOrientationOverride', { angle: 0 })
await send('Page.navigate', { url: 'http://localhost:5173/tmp-dossier-harness.html' })

for (let i = 0; i < 40; i++) {
  if (await ev('!!window.__ready && !!document.querySelector(".dossier-rail")')) break
  await new Promise(r => setTimeout(r, 500))
}

const info = await ev(`(() => {
  const rail = document.querySelector('.dossier-rail')
  const cs = getComputedStyle(rail)
  return {
    railClient: rail.clientWidth,
    railScroll: rail.scrollWidth,
    overflow: rail.scrollWidth - rail.clientWidth,
    scrollbar: cs.scrollbarWidth,
    font: getComputedStyle(document.querySelector('.dossier-chip')).fontFamily,
    chips: [...document.querySelectorAll('.dossier-chip')].map(c => {
      const r = c.getBoundingClientRect()
      const rr = rail.getBoundingClientRect()
      return { label: c.textContent.trim(), w: Math.round(r.width),
               visible: Math.round(Math.min(r.right, rr.right) - Math.max(r.left, rr.left)),
               inView: Math.min(r.width, Math.min(r.right, rr.right) - Math.max(r.left, rr.left)) > r.width * 0.6 }
    }),
  }
})()`)
console.log(JSON.stringify(info, null, 1))

const shot = await send('Page.captureScreenshot', { format: 'png' })
const p = path.join(shotDir, 'rail.png')
fs.writeFileSync(p, Buffer.from(shot.result.data, 'base64'))
console.log('SHOT', p)
chrome.kill()
process.exit(0)
