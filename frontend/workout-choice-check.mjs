import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

const profile = await mkdtemp(join(tmpdir(), 'biopad-choice-'))
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', '--disable-gpu', '--remote-debugging-port=0', '--user-data-dir=' + profile,
  '--no-first-run', 'about:blank',
], { stdio: 'ignore' })
let ws
try {
  async function until(fn, label) {
    for (let i = 0; i < 240; i++) {
      const result = await fn()
      if (result) return result
      await wait(100)
    }
    throw Error(label)
  }
  const [port] = (await until(() => readFile(join(profile, 'DevToolsActivePort'), 'utf8').catch(() => ''), 'Chrome startup')).split(/\r?\n/)
  const [tab] = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json()
  ws = new WebSocket(tab.webSocketDebuggerUrl)
  await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }))
  let serial = 0
  const pending = new Map()
  ws.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data)
    if (pending.has(message.id)) {
      pending.get(message.id)(message)
      pending.delete(message.id)
    } else if (message.method === 'Runtime.exceptionThrown') {
      console.error(message.params.exceptionDetails.exception?.description)
    }
  })
  async function cdp(method, params = {}) {
    const id = ++serial
    const response = new Promise(resolve => pending.set(id, resolve))
    ws.send(JSON.stringify({ id, method, params }))
    const result = await response
    if (result.error) throw Error(result.error.message)
    return result.result
  }
  async function evaluate(expression) {
    const result = await cdp('Runtime.evaluate', { expression, returnByValue: true })
    if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || expression)
    return result.result.value
  }
  const click = selector => evaluate('document.querySelector(' + JSON.stringify(selector) + ').click()')
  const key = (name, modifiers = 0) => cdp('Input.dispatchKeyEvent', {
    type: 'keyDown', key: name, code: name, modifiers, windowsVirtualKeyCode: { Tab: 9, Escape: 27 }[name],
  })
  const exists = selector => evaluate('!!document.querySelector(' + JSON.stringify(selector) + ')')
  async function size(width, height) {
    await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: true })
  }
  await cdp('Runtime.enable')
  await size(320, 568)
  await cdp('Page.navigate', { url: 'http://127.0.0.1:5194/workout-choice-check.html' })
  await until(() => exists('#routines'), 'Fixture did not render')
  assert(await evaluate('document.querySelector("img.card-header-glyph").naturalWidth > 0'))
  await evaluate('document.querySelector("#routines").focus()')
  await click('#routines')
  await until(() => exists('[role=dialog] input'), 'Picker did not open')
  assert(await evaluate('document.activeElement.matches("[role=dialog] h3")'))
  await key('Tab', 8)
  assert(await evaluate('document.activeElement.textContent.includes("14")'))
  await key('Tab')
  assert(await evaluate('document.activeElement.matches(".workout-choice__header button")'))
  assert(await evaluate('(() => { const body = document.querySelector(".workout-choice__body"); return body.scrollHeight > body.clientHeight && body.scrollWidth <= body.clientWidth })()'))
  await evaluate('document.querySelector("input").focus()')
  await cdp('Input.insertText', { text: 'نام آزمون' })
  await until(() => exists('[role=status].workout-choice__empty'), 'Search did not show an empty result')
  await click('.workout-choice__search button')
  await cdp('Input.insertText', { text: 'سینه' })
  await until(() => evaluate('document.querySelectorAll(".workout-choice__routines .item").length === 1'), 'Search did not narrow the list')
  await click('.workout-choice__routines .item')
  await until(() => evaluate('document.body.dataset.picked === "r0" && document.activeElement.id === "routines"'), 'Selection or focus restore failed')

  await size(390, 660)
  await evaluate('document.documentElement.dataset.theme = "dark"')
  await click('#rest')
  await until(() => exists('.workout-choice__reasons'), 'Rest sheet did not open')
  assert(await evaluate('(() => { const grid = document.querySelector(".workout-choice__reasons"); return grid.children.length === 4 && new Set([...grid.children].map(b => b.offsetLeft)).size === 2 && grid.scrollWidth <= grid.clientWidth })()'))
  await click('.workout-choice__reason')
  await until(async () => !(await exists('[role=dialog]')), 'Saving reason did not close sheet')
  await click('#rest')
  await until(() => exists('.workout-choice__reason[aria-pressed=true]'), 'Saved reason was not selected upon reopen')
  await click('.workout-choice__clear')
  await until(async () => !(await exists('[role=dialog]')), 'Clearing reason did not close sheet')
  await click('#rest')
  await until(() => exists('.workout-choice__reason'), 'Rest sheet did not reopen')
  assert(!(await exists('.workout-choice__reason[aria-pressed=true]')))
  await key('Escape')
  await until(async () => !(await exists('[role=dialog]')), 'Escape did not close sheet')
  await click('#rest')
  await until(() => exists('.workout-choice__swap'), 'Rest sheet did not reopen after Escape')
  await click('.workout-choice__swap')
  await until(() => evaluate('!!document.querySelector(".sheet") && !document.querySelector(".workout-choice__swap") && document.querySelector(".sheet").textContent.includes("سینه")'), 'Swap did not open day planner')
  console.log('Chrome RTL checks passed at 320px and 390px: icon, search, selection, focus loop and restore, rest save/clear, Escape, swap.')
} finally {
  ws?.close()
  chrome.kill()
}

