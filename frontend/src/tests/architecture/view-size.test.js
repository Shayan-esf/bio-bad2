// P5 ratchet: view pages stay decomposed. A view file over the cap must be listed in ALLOWED
// with the date and the reason; the list only ever shrinks. New pages start under the cap.
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')

const CAP = 800

// P5-continuation complete (2026-10-31): every view page is under the cap. Add an entry only
// for a page that regresses, with the date and the reason; remove it by splitting the file.
const ALLOWED = new Set([
  'src/views/admin/tabs/AdminSubscriptionsTab.jsx', // 2026-11-08: regressed in 72fbaf93 (993 lines)
])

const files = []
const walk = dir => {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name)
    if (ent.isDirectory()) walk(p)
    else if (ent.name.endsWith('.jsx') && !ent.name.includes('.test.')) files.push(path.relative(ROOT, p).split(path.sep).join('/'))
  }
}
walk(path.join(ROOT, 'src/views'))

describe('view file size ratchet', () => {
  it('no view page exceeds the cap unless explicitly allowed', () => {
    const bad = []
    for (const rel of files) {
      if (rel.includes('.test.')) continue
      const lines = readFileSync(path.join(ROOT, rel), 'utf8').split('\n').length
      if (lines > CAP && !ALLOWED.has(rel)) bad.push(`${rel} (${lines} > ${CAP})`)
    }
    expect(bad).toEqual([])
  })
  it('the allow-list names files that still exist', () => {
    const missing = [...ALLOWED].filter(rel => !files.includes(rel))
    expect(missing).toEqual([])
  })
})

// N5a — the same cap over the two trees the walk above cannot see: the store and the tests.
// Waves A–L brought every view, sheet and lib under it, but nothing ever failed when a new
// 1783-line store or a 3479-line test appeared. Each entry is dated debt with the phase that
// owns it; the list only ever shrinks.
const TEST_FILES = []
const walkTests = dir => {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'data') continue
    const p = path.join(dir, ent.name)
    if (ent.isDirectory()) walkTests(p)
    else if (/\.(js|jsx|mjs)$/.test(ent.name) && ent.name.includes('.test.')) TEST_FILES.push(path.relative(ROOT, p).split(path.sep).join('/'))
  }
}
walkTests(path.join(ROOT, 'src'))
const STORE_FILES = []
const walkStore = dir => {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name)
    if (ent.isDirectory()) walkStore(p)
    else if (/\.(js|jsx)$/.test(ent.name) && !ent.name.includes('.test.')) STORE_FILES.push(path.relative(ROOT, p).split(path.sep).join('/'))
  }
}
walkStore(path.join(ROOT, 'src/store'))

// 2026-11-01: the five files over the cap today, measured before this guard existed.
const ALLOWED_STORE = new Set([
  'src/store/core/useStore.js', // 1783 — N6/L15: the split needs an explicit decision, not a wave
])
const ALLOWED_TESTS = new Set([
  'src/tests/views/workout/Workout.test.jsx', // 3479 — N5b
  'src/domains/workout/lib/history/history.test.js', // 1659 — N5b
  'src/domains/workout/lib/progression/progression.test.js', // 1143 — N5b
  'src/domains/sync/lib/sync-merge.test.js', // 1046 — N5b
])

const overCap = list => list
  .map(rel => [rel, readFileSync(path.join(ROOT, rel), 'utf8').split('\n').length])
  .filter(([rel, lines]) => lines > CAP && !allowedFor(rel).has(rel))
  .map(([rel, lines]) => `${rel} (${lines} > ${CAP})`)
const allowedFor = rel => (rel.startsWith('src/store/') ? ALLOWED_STORE : ALLOWED_TESTS)

describe('store and test file size ratchet', () => {
  it('no store file exceeds the cap unless explicitly allowed', () => {
    expect(overCap(STORE_FILES)).toEqual([])
  })
  it('no test file exceeds the cap unless explicitly allowed', () => {
    expect(overCap(TEST_FILES)).toEqual([])
  })
  it('both allow-lists name files that still exist', () => {
    expect([...ALLOWED_STORE].filter(rel => !STORE_FILES.includes(rel))).toEqual([])
    expect([...ALLOWED_TESTS].filter(rel => !TEST_FILES.includes(rel))).toEqual([])
  })
})
