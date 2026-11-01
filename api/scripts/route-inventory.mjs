#!/usr/bin/env node
/* Phase 0 of the backend cleanup: the route table is a contract, so it gets a snapshot.
 *
 * Routes live in one object literal per module: `'GET /api/x': async (req, res) => …`.
 * The same shape is also used by the sign-in throttle map in server.js, whose values are
 * strings or null — those are bookkeeping, not routes, and are reported separately.
 *
 *   node scripts/route-inventory.mjs            # METHOD path → file
 *   node scripts/route-inventory.mjs --json     # routes + ignored throttle entries
 *   node scripts/route-inventory.mjs --check    # fail if the tree differs from the snapshot
 *   node scripts/route-inventory.mjs --update   # rewrite test/fixtures/routes.json
 *
 * The check is deliberately exact — including the file each route lives in. Moving a handler
 * is fine, but it has to be an aware change: update the snapshot in the same commit. That is
 * what keeps a refactor from quietly dropping a route.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const API_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
export const SNAPSHOT = path.join(API_ROOT, 'test', 'fixtures', 'routes.json')

const SKIP_DIRS = new Set(['node_modules', 'data', 'test', 'scripts', '.git'])
const SOURCE_FILE = /\.(?:c|m)?js$/
const ROUTE_KEY = /'(GET|POST|PUT|DELETE) (\/api\/[^']*)'\s*:/g

function walk(dir, root, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue
      walk(full, root, out)
    } else if (SOURCE_FILE.test(entry.name)) {
      out.push(path.relative(root, full).split(path.sep).join('/'))
    }
  }
  return out
}

/** Every source file under the API root that the inventory reads, relative and POSIX-slash. */
export function routeFiles(root = API_ROOT) {
  return walk(root, root, []).sort()
}

/** Served routes, plus the key-shaped entries whose value is data (the throttle map). */
export function readInventory(root = API_ROOT) {
  const routes = []
  const ignored = []
  for (const file of routeFiles(root)) {
    const src = fs.readFileSync(path.join(root, file), 'utf8')
    for (const match of src.matchAll(ROUTE_KEY)) {
      const key = `${match[1]} ${match[2]}`
      const value = src.slice(match.index + match[0].length).trimStart()
      const entry = { key, file }
      if (value.startsWith("'") || value.startsWith('"') || value.startsWith('`') || /^null\b/.test(value)) {
        ignored.push(entry)
      } else {
        routes.push(entry)
      }
    }
  }
  // Code-unit order, not localeCompare: the snapshot has to sort identically on every ICU.
  const byKey = (a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : a.file < b.file ? -1 : a.file > b.file ? 1 : 0)
  return { routes: routes.sort(byKey), ignored: ignored.sort(byKey) }
}

export function readSnapshot() {
  return JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8')).routes
}

export function writeSnapshot(routes) {
  // One route per line: a moved handler is a one-line diff.
  const lines = routes.map(route => `    ${JSON.stringify(route)}`).join(',\n')
  fs.writeFileSync(SNAPSHOT, `{\n  "routes": [\n${lines}\n  ]\n}\n`)
}

function diff(live, pinned) {
  const keyOf = r => `${r.key}\u0000${r.file}`
  const liveSet = new Set(live.map(keyOf))
  const pinnedSet = new Set(pinned.map(keyOf))
  const added = live.filter(r => !pinnedSet.has(keyOf(r)))
  const removed = pinned.filter(r => !liveSet.has(keyOf(r)))
  return { added, removed }
}

function main(argv) {
  const args = new Set(argv)
  const { routes, ignored } = readInventory()

  if (args.has('--update')) {
    writeSnapshot(routes)
    console.log(`route inventory: wrote ${routes.length} routes to ${path.relative(API_ROOT, SNAPSHOT)}`)
    return 0
  }

  if (args.has('--check')) {
    const pinned = readSnapshot()
    const { added, removed } = diff(routes, pinned)
    if (!added.length && !removed.length) {
      console.log(`route inventory: ok (${routes.length} routes)`)
      return 0
    }
    for (const r of added) console.error(`+ ${r.key}  (${r.file})`)
    for (const r of removed) console.error(`- ${r.key}  (${r.file})`)
    console.error('route inventory differs from test/fixtures/routes.json — review the change, then run --update')
    return 1
  }

  if (args.has('--json')) {
    console.log(JSON.stringify({ routes, ignored }, null, 2))
    return 0
  }

  for (const r of routes) console.log(`${r.key}  ${r.file}`)
  console.error(`route inventory: ${routes.length} routes, ${ignored.length} throttle-map entries`)
  return 0
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (invokedDirectly) process.exitCode = main(process.argv.slice(2))
