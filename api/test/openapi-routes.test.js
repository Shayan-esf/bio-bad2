/* openapi.yaml says of itself: "Every route the server registers is documented here; if you add
   a route there, add it here too." Sixteen of them were not — the whole AI Coach surface, user
   and admin. Nothing was checking, so this does. The served side comes from the route inventory
   (scripts/route-inventory.mjs), not from a hard-coded file list: a handler moved into a new
   module stays covered. The spec side is one `get:`/`post:` under one path key; both can be read
   without a YAML parser (there is none in this package, by design).

   Part of the served surface is still undocumented (AI, calorie, check-in, diet, membership,
   gym, and the admin screens added after the spec was last touched). Phase 6 closes that gap.
   Until then the backlog is test/fixtures/openapi-untracked.json, and this test is a ratchet:
   the list may shrink, never grow. Documenting a route means deleting its line; adding a route
   means documenting it.

   Plus the trap this test was written after: the doc generator renders the tags it knows and
   drops the rest in silence, so ten documented routes rendered nowhere at all. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { openapiSurface, readBaseline, readSpec, specOperations } from '../scripts/openapi-surface.mjs'

const API = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const ROOT = path.join(API, '..')
const read = f => fs.readFileSync(f, 'utf8')
// openapi.yaml is CRLF on a Windows checkout (core.autocrlf); every parser here reads LF.
const spec = readSpec()

test('the OpenAPI spec documents no route the server does not serve', () => {
  assert.deepEqual(
    openapiSurface().unserved,
    [],
    'documented routes the server does not serve — remove them from api/openapi.yaml'
  )
})

test('every served route is documented, or listed on the shrink-only Phase 6 baseline', () => {
  const { served, undocumented } = openapiSurface()
  assert.ok(served.length >= 250, `only found ${served.length} routes — the route table moved`)
  assert.deepEqual(
    undocumented,
    readBaseline(),
    'the undocumented set changed: document new routes in api/openapi.yaml, and remove '
      + 'newly documented ones from test/fixtures/openapi-untracked.json (the list only shrinks)'
  )
})

// The Coach surface in particular: this test exists because all sixteen were missing.
test('the contract covers the AI Coach surface end to end', () => {
  const ops = new Set(specOperations(spec))
  for (const r of ['GET /api/coach/status', 'POST /api/coach/review', 'GET /api/admin/coach', 'POST /api/admin/coach/connect']) {
    assert.ok(ops.has(r), `${r} is missing from the spec`)
  }
})

test('every tag the spec uses is one the docs generator renders', () => {
  const declared = [...spec.matchAll(/^ {2}- name: (\S+)$/gm)].map(m => m[1])
  const used = new Set([...spec.matchAll(/^ {6}tags: \[([^\]]+)\]/gm)].flatMap(m => m[1].split(',').map(s => s.trim())))
  for (const tag of used) assert.ok(declared.includes(tag), `tag "${tag}" is used but never declared under tags:`)

  // scripts/build-api-docs.mjs renders one section per entry in its own TAGS map and drops any
  // operation whose first tag is not in it — silently, which is how ten Coach routes went
  // missing from the published page while being perfectly well documented here.
  const docs = read(path.join(ROOT, 'scripts', 'build-api-docs.mjs'))
  const known = [.../const TAGS = \{([\s\S]*?)\n\}/.exec(docs)[1].matchAll(/^\s{2}(\w+):/gm)].map(m => m[1])
  for (const tag of used) assert.ok(known.includes(tag), `tag "${tag}" renders nowhere — add it to TAGS in scripts/build-api-docs.mjs`)
})

/* The e-mail routes answer with codes a client switches on. /api/register/password answered
   `400 email-invalid` for a while with the spec listing only the password policy under 400. */
test('every error code the e-mail and password signup routes return is in their spec entry', () => {
  const server = read(path.join(API, 'server.js'))
  const handler = key => {
    const start = server.indexOf(`  '${key}': async`)
    assert.ok(start >= 0, key)
    const next = server.slice(start + 1).search(/\n {2}'(GET|POST|PUT|DELETE) \//)
    return server.slice(start, next < 0 ? undefined : start + 1 + next)
  }
  const emailCodes = Object.fromEntries([...server.matchAll(/^\s{2}(\w+): \{ error: '[^']*', code: '([^']+)' \}/gm)].map(m => [m[1], m[2]]))
  const operation = (p, method) => {
    const from = spec.indexOf(`\n  ${p}:\n`)
    assert.ok(from >= 0, p)
    const rest = spec.slice(from + 1)
    const block = rest.slice(0, rest.slice(1).search(/\n {2}\/|\n[a-zA-Z]/) + 1)
    const op = block.slice(block.indexOf(`\n    ${method}:`))
    const end = op.slice(1).search(/\n {4}\w+:/)
    const text = end < 0 ? op : op.slice(0, end + 1)
    // Follow the shared responses it points at.
    const refs = [...text.matchAll(/#\/components\/responses\/(\w+)/g)].map(m => {
      const at = spec.indexOf(`\n    ${m[1]}:\n`)
      const tail = spec.slice(at + 1)
      return tail.slice(0, tail.slice(1).search(/\n {4}\w+:/) + 1)
    })
    return [text, ...refs].join('\n')
  }
  for (const [key, p, method] of [
    ['POST /api/register/password', '/api/register/password', 'post'],
    ['POST /api/account/email', '/api/account/email', 'post']
  ]) {
    const src = handler(key)
    const codes = new Set([
      ...[...src.matchAll(/code: '([^']+)'/g)].map(m => m[1]),
      ...[...src.matchAll(/EMAIL_ERRORS\.(\w+)/g)].map(m => emailCodes[m[1]])
    ])
    assert.ok(codes.size > 1, key)
    const doc = operation(p, method)
    for (const c of codes) assert.ok(doc.includes(c), `${key} returns "${c}" but its openapi entry never mentions it`)
  }
})
