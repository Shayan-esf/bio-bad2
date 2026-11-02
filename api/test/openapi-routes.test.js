/* openapi.yaml says of itself: "Every route the server registers is documented here; a new route
   gets an entry here too." Sixteen of them were not — the whole AI Coach surface, user
   and admin. Nothing was checking, so this does. The served side comes from the route inventory
   (scripts/route-inventory.mjs), not from a hard-coded file list: a handler moved into a new
   module stays covered. The spec side is one `get:`/`post:` under one path key; both can be read
   without a YAML parser (there is none in this package, by design).

   The Phase 6 backlog, test/fixtures/openapi-untracked.json, is empty: every route the server
   registers now has a spec entry. The ratchet stays — a new route is documented, not added to
   the fixture, and the test above catches the other direction, an entry for a route the server
   stopped serving.

   Plus the trap this test was written after: the doc generator renders the tags it knows and
   drops the rest in silence, so ten documented routes rendered nowhere at all. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { openapiSurface, readBaseline, readSpec, specOperations } from '../scripts/openapi-surface.mjs'
import { readInventory, routeFiles } from '../scripts/route-inventory.mjs'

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
  // A handler is where the inventory says it is, and it moves: these two left server.js when the
  // auth and account modules were cut out of it. Pinning the file here would be the same mistake.
  const inventory = readInventory().routes
  const handler = key => {
    const where = inventory.filter(r => r.key === key)
    assert.equal(where.length, 1, `${key} is not in the route inventory exactly once`)
    const src = read(path.join(API, where[0].file))
    // Server.js kept every route in one object literal at two spaces; a module factory indents its
    // keys by four. Take the key's own indentation rather than assuming it, or the slice runs to
    // the end of the file and a code belonging to the route below gets demanded of this one.
    const metacharacters = /[.*+?^${}()|[\]\\]/
    assert.ok(!metacharacters.test(key), `${key} would need escaping in this search`)
    const found = new RegExp(`^([ \t]*)'${key}': async`, 'm').exec(src)
    assert.ok(found, `${key} not found as a route handler in ${where[0].file}`)
    const start = found.index
    const until = new RegExp(`\n${found[1]}'(?:GET|POST|PUT|DELETE) /`)
    const next = src.slice(start + 1).search(until)
    return src.slice(start, next < 0 ? undefined : start + 1 + next)
  }
  // The two shared e-mail refusals are one map, defined beside the e-mail helpers and imported
  // wherever they are used. Read it from its own definition rather than from any one consumer.
  const emailFile = routeFiles().map(f => [f, read(path.join(API, f))]).find(([, s]) => s.includes('const EMAIL_ERRORS = {'))
  assert.ok(emailFile, 'EMAIL_ERRORS is defined in no source file the inventory scans')
  const defAt = emailFile[1].indexOf('const EMAIL_ERRORS = {')
  const defBlock = emailFile[1].slice(defAt, emailFile[1].indexOf('\n  };', defAt))
  const emailCodes = Object.fromEntries([...defBlock.matchAll(/^ {4}(\w+): \{ error: '[^']*', code: '([^']+)' \}/gm)].map(m => [m[1], m[2]]))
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
