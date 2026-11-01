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
const ALLOWED = new Set([])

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
