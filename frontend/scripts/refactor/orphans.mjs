// Reachability report: which files under src/{app,shared,domains,views,store} are never
// imported, starting from the app entry point and every colocated test (tests are entry points
// too). src/data, src/tests, config and scripts are outside the report by design.
//
//   node scripts/refactor/orphans.mjs           report
//   node scripts/refactor/orphans.mjs --dirs    also list empty directories
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
const posix = p => p.split(path.sep).join('/')
const SHOW_DIRS = process.argv.includes('--dirs')
const LAYERS = ['src/app', 'src/shared', 'src/domains', 'src/views', 'src/store']

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'dist') continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else out.push(posix(path.relative(ROOT, p)))
  }
  return out
}

const ALL = walk(path.join(ROOT, 'src')).filter(f => /\.(js|jsx|json)$/.test(f))
const ALL_SET = new Set(ALL)
const isTest = f => /\.test\.(js|jsx)$/.test(f)

const ALIAS = [
  ['@app/', 'src/app/'], ['@shared/', 'src/shared/'], ['@domains/', 'src/domains/'],
  ['@views/', 'src/views/'], ['@data/', 'src/data/'], ['@store/', 'src/store/'],
]

function resolveSpec(fromRel, spec) {
  let base = null
  if (spec.startsWith('.')) base = path.posix.normalize(path.posix.join(path.posix.dirname(fromRel), spec))
  else {
    for (const [alias, dir] of ALIAS) {
      if (spec.startsWith(alias)) { base = dir + spec.slice(alias.length); break }
    }
  }
  if (!base) return null
  for (const c of [base, base + '.js', base + '.jsx', base + '.json', base + '/index.js', base + '/index.jsx']) {
    if (ALL_SET.has(c)) return c
  }
  return null
}

// import … from 'x', import('x'), require('x'), vi.mock family — same shapes the boundary test scans.
const SPEC_RE = /\bfrom\s+'([^']+)'|\bimport\s*\(\s*'([^']+)'|\brequire\(\s*'([^']+)'|\bvi\.(?:mock|doMock|unmock|importActual|importMock)\(\s*'([^']+)'/g

const graph = new Map()
for (const rel of ALL) {
  const text = readFileSync(path.join(ROOT, rel), 'utf8')
  const targets = new Set()
  for (const m of text.matchAll(SPEC_RE)) {
    const spec = m[1] || m[2] || m[3] || m[4]
    const target = resolveSpec(rel, spec)
    if (target && target !== rel) targets.add(target)
  }
  graph.set(rel, targets)
}

const roots = ['src/app/main.jsx']
for (const rel of ALL) if (isTest(rel)) roots.push(rel)

const seen = new Set(roots.filter(r => ALL_SET.has(r)))
const queue = [...seen]
while (queue.length) {
  const cur = queue.pop()
  for (const next of graph.get(cur) ?? []) {
    if (!seen.has(next)) { seen.add(next); queue.push(next) }
  }
}

// Tests are entry points of the suite, never orphans; barrels are API surface (some are
// asserted by barrels.test.js), so they are reported separately rather than deleted.
const isBarrel = f => /(^|\/)index\.(js|jsx)$/.test(f)
const orphans = ALL.filter(f => LAYERS.some(l => f.startsWith(l + '/')) && !seen.has(f) && !isTest(f) && !isBarrel(f)).sort()
const orphanBarrels = ALL.filter(f => LAYERS.some(l => f.startsWith(l + '/')) && !seen.has(f) && !isTest(f) && isBarrel(f)).sort()
console.log(`scanned ${ALL.length} files, reached ${seen.size}, orphans: ${orphans.length} (+ ${orphanBarrels.length} barrels)`)
for (const f of orphans) console.log('  ', f)
if (orphanBarrels.length) {
  console.log('\nunreferenced barrels (kept: they are the public API surface):')
  for (const f of orphanBarrels) console.log('  ', f)
}

if (SHOW_DIRS) {
  const dirs = new Set()
  for (const f of ALL) for (let d = posix(path.dirname(f)); d && d !== '.' && d !== 'src'; d = posix(path.dirname(d))) dirs.add(d)
  const fileDirs = new Set([...dirs].map(d => d + '/'))
  const empty = [...dirs].filter(d => !fileDirs.has(d + '/') && ![...ALL].some(f => f.startsWith(d + '/'))).sort()
  if (empty.length) { console.log('\nempty directories:'); for (const d of empty) console.log('  ', d) }
}
