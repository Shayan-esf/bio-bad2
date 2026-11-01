#!/usr/bin/env node
/* The OpenAPI side of Phase 0. Before this, the contract test scanned three hard-coded files
   (server.js, coach/routes.js, vision/routes.js). Moving a handler to another module would
   have taken it out of the scan without failing anything. This reads the route inventory
   instead, so coverage follows the route wherever it goes.
 *
 * Part of the served surface is still undocumented (the AI, calorie, check-in, diet,
 * membership and gym surfaces, plus the admin screens added after the spec was last touched).
 * Phase 6 closes that gap. Until then the backlog lives in
 * test/fixtures/openapi-untracked.json, and the contract test treats it as a ratchet:
 * documenting a route requires removing its line; adding an undocumented route requires
 * documenting it, not appending to the list.
 *
 *   node scripts/openapi-surface.mjs             # counts + the undocumented list
 *   node scripts/openapi-surface.mjs --json      # served / documented / undocumented / unserved
 *   node scripts/openapi-surface.mjs --update    # rewrite the Phase 6 baseline
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { API_ROOT, readInventory } from './route-inventory.mjs'

export const SPEC = path.join(API_ROOT, 'openapi.yaml')
export const BASELINE = path.join(API_ROOT, 'test', 'fixtures', 'openapi-untracked.json')

/** openapi.yaml as the parser wants it: LF, whatever the checkout did to line endings. */
export function readSpec() {
  return fs.readFileSync(SPEC, 'utf8').replace(/\r\n?/g, '\n')
}

/** Every operation under `paths:`, as "METHOD /path". */
export function specOperations(yaml) {
  const out = []
  let inPaths = false
  let current = null
  for (const line of yaml.split('\n')) {
    if (/^paths:/.test(line)) { inPaths = true; continue }
    if (inPaths && /^[a-zA-Z]/.test(line)) inPaths = false // the next top-level key ends it
    if (!inPaths) continue
    const p = /^ {2}(\/[^:]*):/.exec(line)
    if (p) { current = p[1]; continue }
    const m = /^ {4}(get|post|put|delete):/.exec(line)
    if (m && current) out.push(`${m[1].toUpperCase()} ${current}`)
  }
  return out
}

export function openapiSurface() {
  const served = readInventory().routes.map(route => route.key)
  const documented = [...new Set(specOperations(readSpec()))]
  const servedSet = new Set(served)
  const documentedSet = new Set(documented)
  return {
    served: [...servedSet].sort(),
    documented: [...documentedSet].sort(),
    undocumented: [...servedSet].filter(route => !documentedSet.has(route)).sort(),
    unserved: [...documentedSet].filter(route => !servedSet.has(route)).sort(),
  }
}

export function readBaseline() {
  return JSON.parse(fs.readFileSync(BASELINE, 'utf8')).routes
}

export function writeBaseline(routes) {
  const lines = routes.map(route => `    ${JSON.stringify(route)}`).join(',\n')
  const note = 'Routes served but not yet in openapi.yaml. Phase 6 shrinks this to empty; '
    + 'document a new route instead of adding it here.'
  fs.writeFileSync(BASELINE, `{\n  "note": ${JSON.stringify(note)},\n  "routes": [\n${lines}\n  ]\n}\n`)
}

function main(argv) {
  const args = new Set(argv)
  const surface = openapiSurface()
  if (args.has('--update')) {
    writeBaseline(surface.undocumented)
    console.log(`openapi baseline: ${surface.undocumented.length} undocumented routes written to ${path.relative(API_ROOT, BASELINE)}`)
    return 0
  }
  if (args.has('--json')) {
    console.log(JSON.stringify(surface, null, 2))
    return 0
  }
  console.log(`served ${surface.served.length} · documented ${surface.documented.length}`
    + ` · undocumented ${surface.undocumented.length} · documented-but-unserved ${surface.unserved.length}`)
  if (surface.undocumented.length) {
    console.log('\nundocumented (Phase 6):')
    for (const route of surface.undocumented) console.log(`  ${route}`)
  }
  return 0
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (invokedDirectly) process.exitCode = main(process.argv.slice(2))
