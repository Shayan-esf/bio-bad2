/* Phase 7.6's size ratchet: a layer that stays small stays readable.
 *
 * The budget is per layer — a route module that needs 900 lines is a module that should have been
 * two — and the ceiling is a number, not a boolean, so a file already over budget cannot grow while
 * it is being left alone. Both directions are enforced: a listed file that grows past its entry
 * fails, and a listed entry that is higher than the file today fails, because a ratchet only counts
 * if it only ever tightens. A file that comes under its layer's budget drops off the list entirely.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const API = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')

const BUDGET = new Map([
  ['modules', 400],
  ['kernel', 200],
  ['store', 1100],
])

const SKIP_DIRS = new Set(['node_modules', '.scratch', 'test', 'data'])

/* Each entry is a file's own ceiling, not the layer's, and names the phase that intends to lower
   it. Phase 7.6 emptied the list: every file under modules/, kernel/ and store/ now answers to its
   layer's budget, so a new entry here needs a reason before it needs a number. */
const RATCHET = new Map([
])

function lineCount(file) {
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
  return lines.at(-1) === '' ? lines.length - 1 : lines.length
}

function layerFiles(layer) {
  const dir = path.join(API, layer)
  const out = []
  const walk = d => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name)
      if (entry.isDirectory()) { if (!SKIP_DIRS.has(entry.name)) walk(full) }
      else if (/\.m?js$/.test(entry.name)) out.push(full)
    }
  }
  walk(dir)
  return out
}

const listed = new Map()
for (const layer of BUDGET.keys()) {
  for (const file of layerFiles(layer)) {
    listed.set(path.relative(API, file).split(path.sep).join('/'), lineCount(file))
  }
}

test('a layer file stays under its budget, or under its own ratchet entry', () => {
  const over = []
  for (const [rel, lines] of listed) {
    const budget = BUDGET.get(rel.split('/')[0])
    const ceiling = RATCHET.get(rel) ?? budget
    if (lines > ceiling) over.push(`${rel} is ${lines} lines, ceiling ${ceiling}`)
  }
  assert.deepEqual(over, [], `a file grew past its ceiling — split it, do not raise the number: ${over.join('; ')}`)
})

test('a ratchet entry sits exactly on the file it excuses', () => {
  const stale = []
  for (const [rel, ceiling] of RATCHET) {
    const lines = listed.get(rel)
    assert.notEqual(lines, undefined, `${rel} is in the size ratchet but no longer exists — prune the entry`)
    if (lines <= (BUDGET.get(rel.split('/')[0]))) stale.push(`${rel} is now ${lines} lines, under budget — drop it from the ratchet`)
    else if (ceiling > lines) stale.push(`${rel} is now ${lines} lines but the entry says ${ceiling} — tighten it`)
  }
  assert.deepEqual(stale, [], stale.join('; '))
})
