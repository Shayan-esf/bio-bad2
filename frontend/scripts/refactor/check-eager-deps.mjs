// A route that routes.jsx splits out with lazy() must not be reachable from the shell statically:
// one barrel import anywhere in the eager graph folds its whole chunk back into the first load.
// This walks the source graph (not dist), so it names the file and the chain that re-merged it.
// Usage: node scripts/refactor/check-eager-deps.mjs [--count] [routes-file]
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { posix } from 'node:path'

const SRC = 'src'
const ENTRY = 'src/app/main.jsx'
const ROUTES = process.argv.find((a, i) => i >= 2 && !a.startsWith('--')) || 'src/app/routes.jsx'
const isTest = f => /\.test\.(js|jsx)$/.test(f)

// Read the alias map out of vite.config.js so this can not drift from what the bundler resolves.
const config = readFileSync('vite.config.js', 'utf8')
const aliases = [...config.matchAll(/\{ find: '(@[a-z]+)', replacement: layer\('([a-z]+)'\) \}/g)]
  .map(m => [m[1], `src/${m[2]}`])
if (aliases.length < 4) throw new Error('could not read the alias map from vite.config.js')

const files = new Set()
;(function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const p = posix.join(dir, entry)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(js|jsx)$/.test(p) && !isTest(p)) files.add(p)
  }
})(SRC)

function resolve(from, spec) {
  let base = null
  for (const [find, to] of aliases) if (spec === find || spec.startsWith(`${find}/`)) base = to + spec.slice(find.length)
  if (base === null) base = posix.normalize(posix.dirname(from) + '/' + spec)
  for (const cand of new Set([base, `${base}.js`, `${base}.jsx`, `${base}/index.js`, `${base}/index.jsx`])) {
    if (files.has(cand)) return cand
  }
  return null
}

const parsed = new Map()
function staticDeps(file) {
  if (parsed.has(file)) return parsed.get(file)
  const text = readFileSync(file, 'utf8')
  const specs = new Set()
  for (const m of text.matchAll(/from\s*'([^']+)'/g)) specs.add(m[1])
  for (const m of text.matchAll(/^\s*import\s*'([^']+)'/gm)) specs.add(m[1])
  // `import('x')` inside lazy() is the split itself, not a static edge, so it is never collected.
  const out = [...specs].map(s => resolve(file, s)).filter(Boolean)
  parsed.set(file, out)
  return out
}

const eager = new Set([ENTRY])
const parent = new Map([[ENTRY, null]])
for (const queue = [ENTRY]; queue.length;) {
  const from = queue.shift()
  for (const to of staticDeps(from)) {
    if (eager.has(to)) continue
    eager.add(to)
    parent.set(to, from)
    queue.push(to)
  }
}

const lazyTargets = [...readFileSync(ROUTES, 'utf8').matchAll(/import\('([^']+)'\)/g)]
  .map(m => resolve(ROUTES, m[1]))
  .filter(Boolean)
const chain = file => {
  const out = []
  for (let c = file; c; c = parent.get(c)) out.unshift(c)
  return out
}
const leaks = lazyTargets.filter(t => eager.has(t))

if (process.argv.includes('--count')) {
  console.log(`${eager.size} files eager of ${files.size}, ${lazyTargets.length} lazy routes, ${leaks.length} leaked`)
}
if (leaks.length) {
  console.error(`\n${leaks.length} lazy route(s) are still inside the shell's static closure:`)
  for (const l of leaks) console.error(`  ${chain(l).join('\n   ->  ')}`)
  console.error('\nPoint the importer at the concrete module (a .jsx sub-barrel or the file itself),')
  console.error('or keep the page behind lazy() everywhere it is reached.')
  process.exit(1)
}
console.log(`eager closure: ${eager.size}/${files.size} files · ${lazyTargets.length} lazy routes all split out`)
