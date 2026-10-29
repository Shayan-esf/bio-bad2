// Cross-domain imports go through the domain's barrel.
//
// Every `import { x } from '<another domain>/components/Foo.jsx'>` is rewritten to
// `@domains/<domain>/index.js`, and the barrel gains the export line that name needs.
// Pure `.js` modules (lib/, platform/, models) keep their deep import: pulling a domain's whole
// barrel for a pure function would fold every domain into one module cycle. What the barrel
// protects is the UI surface — components, views, sheets — and those are `.jsx`.
// Default and namespace imports have no faithful barrel form, so they are reported and left.
//
//   node scripts/refactor/barrels.mjs [--dry-run] [--only=a,b]
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { parse } from '@babel/parser'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
const posix = p => p.split(path.sep).join('/')
const DRY = process.argv.includes('--dry-run')
const onlyArg = process.argv.find(a => a.startsWith('--only='))
const ONLY = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',').map(s => s.trim()).filter(Boolean)) : null

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === 'dist') continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (/\.(js|jsx)$/.test(e.name)) out.push(posix(path.relative(ROOT, p)))
  }
  return out
}

const ALL = walk(path.join(ROOT, 'src'))
const ALL_SET = new Set(ALL)
const domainOf = rel => (rel.match(/^src\/domains\/([^/]+)\//) ?? [])[1] ?? null

function resolveSpec(fromRel, spec) {
  let base
  if (spec.startsWith('.')) base = path.posix.normalize(path.posix.join(path.posix.dirname(fromRel), spec))
  else if (spec.startsWith('src/')) base = path.posix.normalize(spec)
  else if (spec.startsWith('@domains/')) base = 'src/domains/' + spec.slice('@domains/'.length)
  else return null
  for (const c of [base, base + '.js', base + '.jsx', base + '/index.js', base + '/index.jsx']) if (ALL_SET.has(c)) return c
  return null
}

const astCache = new Map()
const astOf = rel => {
  if (astCache.has(rel)) return astCache.get(rel)
  let ast = null
  try { ast = parse(readFileSync(path.join(ROOT, rel), 'utf8'), { sourceType: 'module', plugins: ['jsx'] }) } catch { ast = null }
  astCache.set(rel, ast)
  return ast
}

// Exported names of a module: name -> 'named' | 'default' (own `export *` resolved one level).
const exportCache = new Map()
function exportsOf(rel) {
  if (exportCache.has(rel)) return exportCache.get(rel)
  const out = new Map()
  exportCache.set(rel, out)
  const ast = astOf(rel)
  if (!ast) return out
  for (const node of ast.program.body) {
    if (node.type === 'ExportNamedDeclaration') {
      if (node.declaration) {
        const d = node.declaration
        if (d.id) out.set(d.id.name, 'named')
        if (d.declarations) for (const v of d.declarations) if (v.id.type === 'Identifier') out.set(v.id.name, 'named')
      }
      for (const s of node.specifiers) {
        const exported = s.exported.name ?? s.exported.value
        const local = s.local?.name ?? s.local?.value
        if (exported === 'default') {
          // `export { default } from './Foo.jsx'` republishes the default; a barrel that writes
          // `export { default as X }` on top of it gets X, not a name of the source file.
          out.set('default', 'default')
          continue
        }
        out.set(exported, local === 'default' ? 'default' : 'named')
      }
    } else if (node.type === 'ExportDefaultDeclaration') {
      // A default export answers to the name `default`, never to the function's own name; the
      // public name a barrel gives it is decided by the `export { default as X }` line.
      out.set('default', 'default')
    } else if (node.type === 'ExportAllDeclaration') {
      const t = resolveSpec(rel, node.source.value)
      if (t) for (const [n, k] of exportsOf(t)) if (n !== 'default') out.set(n, 'named')
    }
  }
  return out
}

// name -> [{ file, kind }] inside one domain (index.js and tests excluded).
const domainIndex = new Map()
for (const rel of ALL) {
  const d = domainOf(rel)
  if (!d || rel.endsWith('/index.js') || /\.test\.jsx?$/.test(rel)) continue
  if (!domainIndex.has(d)) domainIndex.set(d, new Map())
  const map = domainIndex.get(d)
  for (const [name, kind] of exportsOf(rel)) {
    if (!map.has(name)) map.set(name, [])
    if (!map.get(name).some(c => c.file === rel)) map.get(name).push({ file: rel, kind })
  }
}

const barrelPath = d => `src/domains/${d}/index.js`
const barrelNames = new Map()
function namesInBarrel(d) {
  if (barrelNames.has(d)) return barrelNames.get(d)
  const out = new Set()
  barrelNames.set(d, out)
  const rel = barrelPath(d)
  if (!ALL_SET.has(rel)) return out
  const ast = astOf(rel)
  if (!ast) return out
  for (const node of ast.program.body) {
    if (node.type === 'ExportNamedDeclaration') {
      for (const s of node.specifiers) {
        const n = s.exported.name ?? s.exported.value
        if (n !== 'default') out.add(n)
      }
    } else if (node.type === 'ExportAllDeclaration') {
      const t = resolveSpec(rel, node.source.value)
      if (t) for (const n of exportsOf(t).keys()) if (n !== 'default') out.add(n)
    }
  }
  return out
}

// `--flatten`: a domain barrel must say what it publishes. Every `export * from './features/x'`
// is replaced by the explicit names that star actually resolved to. Sub-barrels keep their
// `export *` — the root is where a silent conflict could swap a winner. A name two sub-barrels
// both export used to be ambiguous (and therefore invisible); it now belongs to the first one
// in barrel order, and the clash is reported so the choice can be reviewed.
if (process.argv.includes('--flatten')) {
  const roots = [...new Set(ALL.filter(rel => /^src\/domains\/[^/]+\/index\.js$/.test(rel)))]
  let barrels = 0
  let statements = 0
  for (const rel of roots) {
    const domain = domainOf(rel)
    if (ONLY && !ONLY.has(domain)) continue
    const ast = astOf(rel)
    if (!ast) continue
    const text = readFileSync(path.join(ROOT, rel), 'utf8')
    const seen = new Map()
    const dups = []
    const edits = []
    for (const node of ast.program.body) {
      if (node.type !== 'ExportAllDeclaration') continue
      const spec = node.source.value
      const target = resolveSpec(rel, spec)
      if (!target) { console.log(`?? ${rel}: cannot resolve ${spec}`); continue }
      const keep = []
      for (const name of [...exportsOf(target).keys()].filter(n => n !== 'default').sort()) {
        if (seen.has(name)) { dups.push(`${name} kept from ${seen.get(name)}, dropped from ${spec}`); continue }
        seen.set(name, spec)
        keep.push(name)
      }
      const q = text[node.source.start]
      edits.push({ start: node.start, end: node.end, next: keep.length ? `export { ${keep.join(', ')} } from ${q}${spec}${q}` : '' })
    }
    if (!edits.length) continue
    let out = text
    for (const e of [...edits].sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.next + out.slice(e.end)
    if (!DRY) writeFileSync(path.join(ROOT, rel), out)
    barrels++
    statements += edits.length
    for (const d of dups) console.log(`  dup ${domain}: ${d}`)
  }
  console.log(`flattened ${statements} export * statement(s) in ${barrels} barrel(s)${DRY ? ' (dry run)' : ''}`)
  process.exit(0)
}

// `--prune`: drop names a root barrel lists but its source does not export (the failure mode a
// flattening run against a stale name map can leave behind). Only the name list is touched.
if (process.argv.includes('--prune')) {
  const roots = [...new Set(ALL.filter(rel => /^src\/domains\/[^/]+\/index\.js$/.test(rel)))]
  let removed = 0
  for (const rel of roots) {
    const ast = astOf(rel)
    if (!ast) continue
    const text = readFileSync(path.join(ROOT, rel), 'utf8')
    const edits = []
    for (const node of ast.program.body) {
      if (node.type !== 'ExportNamedDeclaration' || !node.source) continue
      if (node.specifiers.some(s => s.type !== 'ExportSpecifier')) continue
      const target = resolveSpec(rel, node.source.value)
      if (!target) continue
      const have = exportsOf(target)
      const keep = []
      const dropped = []
      for (const s of node.specifiers) {
        const local = s.local.name ?? s.local.value
        const exported = s.exported.name ?? s.exported.value
        if (local === 'default' ? have.has('default') : have.has(local)) {
          keep.push(local === exported ? local : `${local} as ${exported}`)
        } else {
          dropped.push(exported)
        }
      }
      if (!dropped.length) continue
      removed += dropped.length
      const q = text[node.source.start]
      const next = keep.length ? `export { ${keep.join(', ')} } from ${q}${node.source.value}${q}` : ''
      edits.push({ start: node.start, end: node.end, next })
      console.log(`  prune ${rel}: ${dropped.join(', ')} (not exported by ${node.source.value})`)
    }
    if (!edits.length) continue
    let out = text
    for (const e of [...edits].sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.next + out.slice(e.end)
    if (!DRY) writeFileSync(path.join(ROOT, rel), out)
  }
  console.log(`pruned ${removed} name(s)${DRY ? ' (dry run)' : ''}`)
  process.exit(0)
}

const pending = new Map() // domain -> [{ name, from, kind }]
const rewrites = []       // { rel, start, end, next }
const skipped = []

for (const rel of ALL) {
  const from = domainOf(rel)
  if (!from) continue
  if (ONLY && !ONLY.has(from)) continue
  const ast = astOf(rel)
  if (!ast) { skipped.push(`${rel} :: parse error`); continue }
  for (const node of ast.program.body) {
    if (node.type !== 'ImportDeclaration' && node.type !== 'ExportNamedDeclaration') continue
    if (!node.source) continue
    const spec = node.source.value
    if (!spec.startsWith('@domains/') && !spec.startsWith('.')) continue
    const target = resolveSpec(rel, spec)
    if (!target) continue
    const to = domainOf(target)
    if (!to || to === from) continue
    if (target === barrelPath(to)) continue
    if (!target.endsWith('.jsx')) continue
    const kinds = (node.specifiers ?? []).map(s => s.type)
    if (kinds.includes('ImportDefaultSpecifier') || kinds.includes('ImportNamespaceSpecifier') ||
        kinds.includes('ExportDefaultSpecifier') || kinds.includes('ExportNamespaceSpecifier')) {
      skipped.push(`${rel} :: ${spec} (default/namespace)`)
      continue
    }
    if (!kinds.length) { skipped.push(`${rel} :: ${spec} (side-effect)`); continue }
    const have = namesInBarrel(to)
    let ok = true
    const local = []
    for (const s of node.specifiers) {
      const name = (s.imported ?? s.local).name ?? (s.imported ?? s.local).value
      if (have.has(name)) continue
      const cands = domainIndex.get(to)?.get(name) ?? []
      const pick = cands.find(c => c.file === target) ?? cands[0]
      if (!pick) { skipped.push(`${rel} :: ${spec} — ${name} is exported nowhere in ${to}`); ok = false; break }
      local.push({ name, from: pick.file, kind: pick.kind })
    }
    if (!ok) continue
    rewrites.push({ rel, start: node.source.start, end: node.source.end, next: `@domains/${to}/index.js`, to, target, local })
  }
}

// A barrel pulls in its whole domain. When the importing module is already reachable from that
// barrel, pointing at it would close a module cycle (and a live TDZ when the barrel's exports are
// still initialising). Those imports stay deep and are reported for the boundary test to pin.
const ALIASES = [['@app', 'src/app'], ['@shared', 'src/shared'], ['@domains', 'src/domains'], ['@views', 'src/views'], ['@data', 'src/data'], ['@store', 'src/store']]
function resolveAny(fromRel, spec) {
  const alias = ALIASES.find(([a]) => spec === a || spec.startsWith(a + '/'))
  if (alias) return resolveSpec(fromRel, alias[1] + spec.slice(alias[0].length))
  if (spec.startsWith('.')) return resolveSpec(fromRel, spec)
  return null
}

const graph = new Map(ALL.map(rel => [rel, []]))
for (const rel of ALL) {
  const ast = astOf(rel)
  if (!ast) continue
  const out = graph.get(rel)
  for (const node of ast.program.body) {
    if (node.type !== 'ImportDeclaration' && node.type !== 'ExportAllDeclaration' && node.type !== 'ExportNamedDeclaration') continue
    if (!node.source) continue
    const target = resolveAny(rel, node.source.value)
    if (target) out.push(target)
  }
}
for (const r of rewrites) graph.get(r.rel).push(barrelPath(r.to))

// Kosaraju: strongly connected components over the rewritten graph.
const order = []
const seen = new Set()
const dfs1 = start => {
  const stack = [[start, 0]]
  seen.add(start)
  while (stack.length) {
    const top = stack[stack.length - 1]
    const [node, i] = top
    const next = graph.get(node) ?? []
    if (i < next.length) {
      top[1]++
      const to = next[i]
      if (!seen.has(to)) { seen.add(to); stack.push([to, 0]) }
    } else { order.push(node); stack.pop() }
  }
}
for (const rel of ALL) if (!seen.has(rel)) dfs1(rel)
const reversed = new Map(ALL.map(rel => [rel, []]))
for (const [rel, outs] of graph) for (const to of outs) reversed.get(to)?.push(rel)
const comp = new Map()
let c = 0
for (const rel of [...order].reverse()) {
  if (comp.has(rel)) continue
  const stack = [rel]
  const group = new Set()
  while (stack.length) {
    const n = stack.pop()
    if (comp.has(n)) continue
    comp.set(n, c)
    group.add(n)
    for (const back of reversed.get(n) ?? []) if (!comp.has(back)) stack.push(back)
  }
  c++
}
const kept = []
for (const r of rewrites) {
  const a = comp.get(r.rel)
  const b = comp.get(barrelPath(r.to))
  if (a !== undefined && a === b) { skipped.push(`${r.rel} :: ${r.next} (cycle — ${path.posix.basename(r.target)} would pull the domain barrel back)`); continue }
  kept.push(r)
}
rewrites.length = 0
rewrites.push(...kept)
for (const r of rewrites) {
  if (!pending.has(r.to)) pending.set(r.to, [])
  const arr = pending.get(r.to)
  for (const p of r.local) if (!arr.some(x => x.name === p.name)) arr.push(p)
}

const byFile = new Map()
for (const r of rewrites) {
  if (!byFile.has(r.rel)) byFile.set(r.rel, [])
  byFile.get(r.rel).push(r)
}

let rewritten = 0
for (const [rel, list] of byFile) {
  const abs = path.join(ROOT, rel)
  const text = readFileSync(abs, 'utf8')
  let out = text
  for (const r of [...list].sort((a, b) => b.start - a.start)) {
    const quoted = text.slice(r.start, r.end)
    out = out.slice(0, r.start) + quoted[0] + r.next + quoted[quoted.length - 1] + out.slice(r.end)
  }
  if (!DRY) writeFileSync(abs, out)
  rewritten += list.length
}

let added = 0
for (const [d, items] of pending) {
  if (!items.length) continue
  const rel = barrelPath(d)
  if (!ALL_SET.has(rel)) { console.log(`!! ${rel} missing — cannot publish ${items.map(i => i.name).join(', ')}`); continue }
  const abs = path.join(ROOT, rel)
  const text = readFileSync(abs, 'utf8')
  const lines = items.map(({ name, from, kind }) => {
    const relFrom = './' + posix(path.posix.relative(`src/domains/${d}`, from))
    return kind === 'default' ? `export { default as ${name} } from '${relFrom}'` : `export { ${name} } from '${relFrom}'`
  })
  const block = `${text.endsWith('\n') ? '' : '\n'}// cross-domain surface\n${lines.join('\n')}\n`
  if (!DRY) writeFileSync(abs, text + block)
  added += lines.length
  console.log(`+ ${d}: ${lines.length}`)
}

console.log(`rewrote ${rewritten} import(s)${DRY ? ' (dry run)' : ''}; barrel exports +${added}`)
for (const s of skipped) console.log('  skip ' + s)
