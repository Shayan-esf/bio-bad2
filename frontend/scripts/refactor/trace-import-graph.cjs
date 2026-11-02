// Reachability check over static imports: answers "does file A load module B at all?" with the
// chain that proves it. Used to attribute a red test name to the wave that owns the code it
// actually renders, instead of guessing from file names.
// Usage: node scripts/refactor/trace-import-graph.cjs <start-file> [target ...]
//        (no target = print the whole reached set, one path per line)
const fs = require('fs')
const path = require('node:path')

const SRC = path.resolve(__dirname, '../../src')
const ALIAS = {
  '@app': 'app', '@shared': 'shared', '@domains': 'domains',
  '@views': 'views', '@data': 'data', '@store': 'store',
}

function resolve(spec, fromFile) {
  let base
  if (spec.startsWith('.')) base = path.resolve(path.dirname(fromFile), spec)
  else {
    const key = Object.keys(ALIAS).find(k => spec === k || spec.startsWith(k + '/'))
    if (!key) return null
    base = path.resolve(SRC, ALIAS[key], spec.slice(key.length + 1))
  }
  for (const cand of [base, base + '.js', base + '.jsx', path.join(base, 'index.js'), path.join(base, 'index.jsx')]) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) return cand
  }
  return null
}

function importsOf(file) {
  const src = fs.readFileSync(file, 'utf8')
  const re = /(?:^|\n)\s*(?:import|export)[\s\S]{0,400}?from\s*['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g
  const out = new Set()
  let m
  while ((m = re.exec(src))) {
    const spec = m[1] || m[2]
    if (spec && !spec.startsWith('@server') && !spec.startsWith('node:')) out.add(spec)
  }
  return [...out]
}

const [startArg, ...targetArgs] = process.argv.slice(2)
if (!startArg) { console.error('usage: trace-import-graph.cjs <start-file> [target ...]'); process.exit(2) }
const targets = targetArgs.map(t => path.resolve(t))
const seen = new Set()
const parent = new Map()
const queue = [path.resolve(startArg)]
const hits = []
while (queue.length) {
  const f = queue.shift()
  if (seen.has(f)) continue
  seen.add(f)
  if (targets.includes(f)) hits.push(f)
  for (const spec of importsOf(f)) {
    const r = resolve(spec, f)
    if (r && !r.includes('.test.') && !seen.has(r)) { parent.set(r, f); queue.push(r) }
  }
}
const rel = p => path.relative(SRC, p).replace(/\\/g, '/')
const chain = f => { const c = [f]; let cur = f; while (parent.has(cur)) { cur = parent.get(cur); c.unshift(cur) } return c.map(rel).join(' → ') }
console.log(`files reached: ${seen.size}`)
if (!targets.length) for (const f of seen) console.log(rel(f))
else if (!hits.length) console.log('none of the targets is in the graph')
else for (const h of hits) console.log('REACHES: ' + chain(h))
