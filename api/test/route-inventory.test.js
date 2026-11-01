/* Phase 0 of the backend cleanup. The route table is the HTTP contract, and the dangerous
   failure in a refactor is losing a route in silence: the server still boots, one endpoint
   just stops existing. scripts/route-inventory.mjs reads every `'METHOD /api/path': async …`
   entry from the source tree; this pins that set to test/fixtures/routes.json. Moving a
   handler to another file is allowed, but it has to update the snapshot in the same change,
   which is the review this test exists to force. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readInventory, readSnapshot, routeFiles } from '../scripts/route-inventory.mjs'

test('the route inventory matches its committed snapshot', () => {
  assert.deepEqual(
    readInventory().routes,
    readSnapshot(),
    'the served route set changed — if it is intentional, run: npm run routes:update'
  )
})

test('no METHOD + path is registered twice', () => {
  const seen = new Map()
  for (const route of readInventory().routes) {
    seen.set(route.key, [...(seen.get(route.key) || []), route.file])
  }
  const duplicates = [...seen].filter(([, files]) => files.length > 1)
  assert.deepEqual(duplicates, [], 'a duplicate key silently overrides the earlier handler')
})

test('the scanner still sees the whole route table', () => {
  const { routes, ignored } = readInventory()
  // A regex or walk that broke on line endings would show up as a much shorter table long
  // before it showed up as a failing endpoint.
  assert.ok(routes.length >= 250, `only ${routes.length} routes found — the scanner stopped reading a file`)

  // server.js's sign-in throttle map is keyed like a route table, so the scanner skips entries
  // whose value is data (`'password'`, null). Every such key is also a real route today; one
  // that is not means either a stale throttle entry or the filter hiding a handler.
  const served = new Set(routes.map(route => route.key))
  const orphaned = [...new Set(ignored.filter(entry => !served.has(entry.key)).map(entry => entry.key))].sort()
  assert.deepEqual(orphaned, [], 'throttle-map key has no served route — stale entry, or the scanner is hiding a handler')
})

test('the walk skips tests, scripts, data and node_modules', () => {
  const files = routeFiles()
  assert.ok(files.includes('server.js'))
  for (const file of files) {
    assert.ok(!file.startsWith('test/'), file)
    assert.ok(!file.startsWith('scripts/'), file)
    assert.ok(!file.startsWith('data/'), file)
    assert.ok(!file.includes('node_modules'), file)
  }
})
