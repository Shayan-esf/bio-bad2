// N9 — every /api/… path the shipped frontend calls must be a path the server actually serves.
// The route inventory is the backend's own pinned snapshot (api/test/fixtures/routes.json, kept
// honest by `node api/scripts/route-inventory.mjs --check`). Without this, a route family that
// moves or disappears — the api/* → api/modules/* rewrite of 2026-11-01 is the precedent — is only
// found when a screen 404s on a phone.
//
// What counts as a call: a `/api/…` literal in shipped source. Comments are stripped first (prose
// about `/api/...` is not a call), tests are not shipped so they are skipped, and a literal that
// ends where a template interpolation or a concatenation begins is treated as a prefix: the
// server must have at least one route under it.
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const INVENTORY = path.join(ROOT, '..', 'api', 'test', 'fixtures', 'routes.json')

const files = []
const walk = dir => {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'data' || ent.name === 'tests') continue
    const p = path.join(dir, ent.name)
    if (ent.isDirectory()) walk(p)
    else if (/\.(js|jsx)$/.test(ent.name) && !ent.name.includes('.test.')) files.push(p)
  }
}
walk(path.join(ROOT, 'src'))

// `// …` and `/* … */` — enough to drop prose; nothing in this tree builds a /api path out of a
// comment-shaped string.
const withoutComments = text => text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/^\s*\/\/.*$/gm, ' ')

const served = existsSync(INVENTORY)
  ? JSON.parse(readFileSync(INVENTORY, 'utf8')).routes.map(r => r.key.split(' ')[1])
  : []

const rel = f => path.relative(ROOT, f).split(path.sep).join('/')

// The paths the client calls, each with the files that call it.
const clientCalls = () => {
  const calls = new Map()
  for (const f of files) {
    for (const m of withoutComments(readFileSync(f, 'utf8')).matchAll(/['"`](\/api\/[^'"`\s]*)/g)) {
      // a template literal or `'/' + id` concatenation: keep the static prefix
      const prefix = m[1].split('${')[0].split('?')[0].split('#')[0]
      const normalised = prefix.replace(/\/+$/, '')
      if (normalised.length < '/api/x'.length || normalised.includes('..') || normalised.includes('…')) continue
      if (!calls.has(normalised)) calls.set(normalised, [])
      calls.get(normalised).push(rel(f))
    }
  }
  return calls
}

const isServed = call => served.some(route => {
  const withParam = route.replace(/\{[^}]+\}/g, '\u0000')
  if (call.includes('\u0000')) return false
  if (withParam === call) return true
  // the call stops where an id begins: /api/media/ must be a level the server has a route under
  return withParam.startsWith(call + '/') || withParam.startsWith(call + '\u0000')
})

describe('the frontend only calls routes the server serves', () => {
  it('the backend route snapshot is readable', () => {
    expect(existsSync(INVENTORY), `missing ${rel(INVENTORY)}`).toBe(true)
    expect(served.length).toBeGreaterThan(100)
  })

  it('every /api/ literal in shipped source resolves to a served route', () => {
    const unknown = [...clientCalls()].filter(([call]) => !isServed(call))
    expect(unknown.map(([call, from]) => `${call} <- ${[...new Set(from)].join(', ')}`).sort()).toEqual([])
  })
})
