#!/usr/bin/env node
/* The refactor's only moving part: every wave is a JSON move map, and this script moves the
   files (git mv, so history follows) and rewrites every specifier that pointed at them —
   static and dynamic imports, `export … from`, vi.mock-style module ids, import.meta.glob
   patterns, and the literal pack keys those globs are indexed with.

   A specifier that crosses a layer names the layer (`@domains/workout`, `@shared/ui/Icon.jsx`)
   instead of counting `../`; a specifier inside one layer stays relative so `shared/lib/**`
   keeps loading under plain Node (`scripts/fatigue-monotonic-probe.mjs`).

   Usage:
     node scripts/refactor/codemod.mjs migrate --map maps/wave-2.json [--dry-run]
     node scripts/refactor/codemod.mjs check

   `--dry-run` prints what would move and what would be rewritten. Anything the script cannot
   own — `new URL('../../x', import.meta.url)`, dynamic specifiers, base paths — is listed as a
   warning for the wave to fix by hand. */
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync, renameSync, rmdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parse as babelParse } from '@babel/parser'

const FRONTEND = fileURLToPath(new URL('../..', import.meta.url))
const SRC = path.join(FRONTEND, 'src')
const ROOTS = new Set(['app', 'shared', 'domains', 'views', 'data', 'store'])
const ALIAS = { app: 'src/app', shared: 'src/shared', domains: 'src/domains', views: 'src/views', data: 'src/data', store: 'src/store' }
const SERVER = '../api'
const EXT = ['.js', '.jsx', '.mjs', '.cjs', '.json', '.css']
const WALK_EXT = new Set(['.js', '.jsx', '.mjs', '.cjs'])
const SKIP = new Set(['node_modules', 'dist', 'android', 'ios', 'resources', '.git'])

const posix = p => p.split(path.sep).join('/')
const absOf = rel => path.resolve(FRONTEND, rel)
const dirExists = rel => { try { return statSync(absOf(rel)).isDirectory() } catch { return false } }
const fileExists = rel => { try { return statSync(absOf(rel)).isFile() } catch { return false } }

const GLOB_RE = /import\.meta\.glob(?:<\s*[^>]*>\s*)?\(\s*(['"])([^'"]+)\1/g
const MOCK_RE = /\b(?:vi|jest)\.(?:mock|doMock|unmock|importActual|importMock)\(\s*(['"])([^'"]+)\1/g
const PACK_KEY_RE = /(['"`])((?:\.\.\/)+(?:data\/i18n\/)?(?:locales|instr|exercise-names|exercise-desc)\/[^'"`]*)\1/g
const URL_RE = /new URL\(\s*(['"])(\.[^'"]*)\1\s*,\s*import\.meta\.url\s*\)/g

/* ---------- paths and moves ---------- */

export const normalizeMoves = map =>
  map.map(({ from, to }) => ({ from: posix(from).replace(/\/+$/, ''), to: posix(to).replace(/\/+$/, '') }))
    .sort((a, b) => b.from.length - a.from.length)

export function mapPath(rel, moves) {
  for (const m of moves) {
    if (rel === m.from) return m.to
    if (rel.startsWith(m.from + '/')) return m.to + rel.slice(m.from.length)
  }
  return rel
}

export const layerOf = rel => {
  if (!rel.startsWith('src/')) return null
  const seg = rel.split('/')[1]
  return ROOTS.has(seg) ? seg : null
}

export function resolveToRel(value, importerRel) {
  const clean = value.split('?')[0]
  if (clean.startsWith('@')) {
    const [head, ...rest] = clean.split('/')
    const name = head.slice(1)
    const base = name === 'server' ? SERVER : ALIAS[name]
    if (!base) return null
    return rest.length ? path.posix.join(base, rest.join('/')) : base
  }
  if (!clean.startsWith('.')) return null
  return path.posix.normalize(path.posix.join(path.posix.dirname(importerRel), clean))
}

export function withExtension(rel, existsFile = fileExists) {
  if (existsFile(rel)) return rel
  for (const ext of EXT) if (existsFile(rel + ext)) return rel + ext
  for (const ext of EXT) {
    const idx = path.posix.join(rel, 'index' + ext)
    if (existsFile(idx)) return idx
  }
  return null
}

const stripExt = p => p.replace(/\.[a-z0-9]+$/i, '')

export function relativeSpec(importerRel, targetRel) {
  const rel = path.posix.relative(path.posix.dirname(importerRel), targetRel)
  return rel.startsWith('.') ? rel : './' + rel
}

export function emit(targetRel, importerRel, original) {
  const clean = original.split('?')[0]
  const query = original.slice(clean.length)
  const hadExt = path.posix.extname(clean) !== ''
  const il = layerOf(importerRel)
  const tl = layerOf(targetRel)
  let spec
  // Only files inside the app use the aliases: vite.config.js and the plain-node scripts are
  // loaded without a resolver, so they must keep a relative path.
  if (il && (targetRel === SERVER || targetRel.startsWith(SERVER + '/'))) {
    spec = '@server' + targetRel.slice(SERVER.length)
  } else if (il && tl && tl !== il) {
    spec = '@' + tl + targetRel.slice('src/'.length + tl.length)
  } else {
    spec = path.posix.relative(path.posix.dirname(importerRel), targetRel) || '.'
  }
  if (!spec.startsWith('.') && !spec.startsWith('@')) spec = './' + spec
  return (hadExt ? spec : stripExt(spec)) + query
}

/* ---------- file content ---------- */

/* Returns the rewritten text plus what changed. `existsFile` is injectable so the fixture test
   can plan a rewrite against a virtual tree. */
export function planRewrites({ source, rel, newRel, moves, existsFile = fileExists }) {
  const edits = []
  const warnings = []
  for (const spec of sourceSpecs(source)) {
    if (spec.kind === 'glob') {
      const next = planGlob(spec.value, rel, newRel, moves)
      if (next && next !== spec.value) edits.push({ ...spec, next })
      continue
    }
    const target = resolveToRel(spec.value, rel)
    if (!target) continue
    // A pack key indexes the object import.meta.glob returns, so it must be spelled exactly as
    // the glob keys are: relative to the importer, never an alias. It may end in `/` for a key
    // built as `'<dir>/' + lang + '.js'`, and it names a folder, so there is no extension to find.
    // The packs always live in src/data/i18n, which makes the true target known even when the key
    // went stale (the file moved one level deeper since the key was last written).
    if (spec.kind === 'pack-key') {
      const dir = spec.value.match(/(?:^|\/)(?:data\/i18n\/)?(locales|instr|exercise-names|exercise-desc)\/(.*)$/)
      if (!dir) continue
      const target = 'src/data/i18n/' + dir[1] + '/' + dir[2].replace(/\/$/, '')
      const mapped = mapPath(target, moves)
      const next = relativeSpec(newRel, mapped) + (spec.value.endsWith('/') ? '/' : '')
      if (next !== spec.value) edits.push({ ...spec, next })
      continue
    }
    // A second run sees a specifier that still points at the old place (a file the previous run
    // left behind because its target had already moved): follow the map once more to find it.
    const direct = withExtension(target, existsFile)
    const resolved = direct ?? withExtension(mapPath(target, moves), existsFile)
    if (!resolved) { warnings.push({ rel, kind: 'unresolved', value: spec.value }); continue }
    const mapped = mapPath(resolved, moves)
    // Only a move can change a specifier's meaning. An unmoved file pointing at a module that
    // is not moving either keeps its wording, so a one-folder move never rewrites the tree.
    if (newRel === rel && direct && mapPath(target, moves) === target) continue
    const next = emit(mapped, newRel, spec.value)
    if (next !== spec.value) edits.push({ ...spec, next })
  }
  if (!edits.length) return { text: source, edits, warnings }
  edits.sort((a, b) => b.start - a.start)
  let text = source
  for (const e of edits) {
    const end = e.end || e.start + e.value.length
    text = text.slice(0, e.start) + e.next + text.slice(end)
  }
  return { text, edits, warnings }
}

const sourceSpecs = readSpecs

function readSpecs(source) {
  // Babel, not es-module-lexer: two thirds of this tree is JSX and the lexer reads `<div>` as a
  // syntax error. Only the string literals are wanted, so a full AST is enough.
  const ast = babelParse(source, { sourceType: 'module', plugins: ['jsx'], errorRecovery: true })
  const out = []
  const add = node => { if (node && typeof node.value === 'string') out.push({ start: node.start + 1, end: node.end - 1, value: node.value, kind: 'import' }) }
  const visit = node => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) { for (const n of node) visit(n); return }
    if (node.type === 'ImportDeclaration' || ((node.type === 'ExportNamedDeclaration' || node.type === 'ExportAllDeclaration') && node.source)) add(node.source)
    if (node.type === 'ImportExpression') add(node.source)
    if (node.type === 'CallExpression' && node.callee?.type === 'Import') add(node.arguments?.[0])
    for (const key of Object.keys(node)) if (key !== 'loc' && key !== 'start' && key !== 'end') visit(node[key])
  }
  visit(ast.program.body)
  for (const m of source.matchAll(MOCK_RE)) out.push({ start: m.index + m[0].indexOf(m[2], m[0].indexOf('(')), end: 0, value: m[2], kind: 'mock' })
  for (const m of source.matchAll(PACK_KEY_RE)) {
    if (m[2].includes('*')) continue
    out.push({ start: m.index + 1, end: 0, value: m[2], kind: 'pack-key' })
  }
  for (const m of source.matchAll(GLOB_RE)) out.push({ start: m.index + m[0].indexOf(m[2], m[0].indexOf('(')), end: 0, value: m[2], kind: 'glob' })
  // A glob argument also looks like a pack key; the lexer's own imports win, then the glob.
  const seen = new Set()
  return out.filter(s => (seen.has(s.start) ? false : (seen.add(s.start), true)))
}

function planGlob(value, rel, newRel, moves) {
  const star = value.indexOf('*')
  if (star === -1) return null
  const cut = value.lastIndexOf('/', star) + 1
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(rel), value.slice(0, cut).replace(/\/$/, '')))
  const mapped = mapPath(base, moves)
  const lead = path.posix.relative(path.posix.dirname(newRel), mapped)
  return (lead ? lead + '/' : './') + value.slice(cut)
}

/* ---------- walking, moving, applying ---------- */

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (WALK_EXT.has(path.extname(e.name))) out.push(posix(path.relative(FRONTEND, p)))
  }
  return out
}

function gitMv(fromRel, toRel) {
  try { execFileSync('git', ['mv', fromRel, toRel], { cwd: FRONTEND, stdio: 'pipe' }) }
  catch { renameSync(absOf(fromRel), absOf(toRel)) }
}

export function moveEntry(fromRel, toRel, log = () => {}) {
  const from = absOf(fromRel)
  if (!existsSync(from)) {
    if (existsSync(absOf(toRel))) return 'already'
    throw new Error(`missing source: ${fromRel}`)
  }
  if (statSync(from).isDirectory()) {
    if (!dirExists(toRel)) {
      mkdirSync(path.dirname(absOf(toRel)), { recursive: true })
      gitMv(fromRel, toRel)
      log(`dir  ${fromRel} -> ${toRel}`)
      return 'moved'
    }
    for (const child of readdirSync(from)) moveEntry(`${fromRel}/${child}`, `${toRel}/${child}`, log)
    if (!readdirSync(from).length) rmdirSync(from)
    return 'merged'
  }
  if (existsSync(absOf(toRel))) throw new Error(`destination exists: ${toRel}`)
  mkdirSync(path.dirname(absOf(toRel)), { recursive: true })
  gitMv(fromRel, toRel)
  log(`file ${fromRel} -> ${toRel}`)
  return 'moved'
}

async function migrate(mapFile, { dryRun = false } = {}) {
  const moves = normalizeMoves(JSON.parse(readFileSync(absOf(mapFile), 'utf8')))
  const sources = new Map()
  for (const rel of walk(path.join(FRONTEND, 'src'))) sources.set(rel, readFileSync(absOf(rel), 'utf8'))
  for (const rel of walk(path.join(FRONTEND, 'scripts'))) sources.set(rel, readFileSync(absOf(rel), 'utf8'))
  const viteRel = 'vite.config.js'
  if (existsSync(absOf(viteRel))) sources.set(viteRel, readFileSync(absOf(viteRel), 'utf8'))

  const log = line => { if (dryRun) console.log(line) }
  // The fixture's own source strings look like imports and keys; rewriting them corrupts it.
  const rewritable = rel => !rel.startsWith('scripts/refactor/')
  // Plan against the tree as it is now: after the move the old paths are gone, and a plain
  // specifier like `../../src/data/i18n/locales/de.js` would no longer resolve even though it must be rewritten.
  const plans = []
  for (const [rel, source] of sources) {
    const newRel = mapPath(rel, moves)
    if (!rewritable(rel)) continue
    const { text, edits, warnings: w } = planRewrites({ source, rel, newRel, moves })
    plans.push({ rel, newRel, text, edits, warnings: w })
  }

  if (!dryRun) { for (const m of moves) moveEntry(m.from, m.to, log) }
  else for (const m of moves) log(`${dirExists(m.from) || fileExists(m.from) ? 'move' : 'skip'} ${m.from} -> ${m.to}`)

  let files = 0, rewrites = 0
  const warnings = []
  for (const plan of plans) {
    const { rel, newRel, text, edits } = plan
    warnings.push(...plan.warnings)
    if (!edits.length) continue
    files++
    rewrites += edits.length
    if (!dryRun) {
      mkdirSync(path.dirname(absOf(newRel)), { recursive: true })
      writeFileSync(absOf(newRel), text)
    }
  }

  const htmlRel = 'index.html'
  if (existsSync(absOf(htmlRel))) {
    const html = readFileSync(absOf(htmlRel), 'utf8')
    const next = html.replace(/(src|href)="\/?(src\/[^"]+)"/g, (m, attr, p) => `${attr}="/${mapPath(p, moves)}"`)
    if (next !== html && !dryRun) writeFileSync(absOf(htmlRel), next)
    if (next !== html) { files++; rewrites++ }
  }

  const unresolved = warnings.filter(w => w.kind === 'unresolved' && !w.rel.startsWith('scripts/refactor/'))
  console.log(`${dryRun ? 'would rewrite' : 'rewrote'} ${rewrites} specifiers in ${files} files (${moves.length} entries)${dryRun ? ' — dry run, nothing changed' : ''}`)
  if (unresolved.length) {
    console.log(`\n${unresolved.length} unresolved specifier(s) — the wave must fix these:`)
    for (const w of unresolved) console.log(`  ${w.rel}: ${w.value}`)
  }
  if (!dryRun) writeFileSync(absOf(mapFile.replace(/\.json$/, '') + '.applied.json'), JSON.stringify({ at: new Date().toISOString(), moves, rewrites, files }, null, 2))
  return { rewrites, files, unresolved }
}

export async function check() {
  const files = [...walk(path.join(FRONTEND, 'src')), ...walk(path.join(FRONTEND, 'scripts'))]
  if (existsSync(absOf('vite.config.js'))) files.push('vite.config.js')
  const bad = []
  const unowned = []
  for (const rel of files) {
    if (rel.startsWith('scripts/refactor/')) continue   // the fixture strings are not imports
    const source = readFileSync(absOf(rel), 'utf8')
    for (const spec of sourceSpecs(source)) {
      if (spec.kind === 'glob' || spec.kind === 'pack-key') continue   // keys, not specifiers
      const target = resolveToRel(spec.value, rel)
      if (!target) continue
      if (!withExtension(target)) bad.push({ rel, value: spec.value })
    }
    for (const m of source.matchAll(URL_RE)) unowned.push({ rel, value: m[2] })
  }
  for (const alias of Object.values(ALIAS)) if (!dirExists(alias)) unowned.push({ rel: '(alias)', value: alias })
  console.log(`${files.length} files checked; ${bad.length} unresolved specifier(s)`)
  for (const b of bad) console.log(`  ${b.rel}: ${b.value}`)
  if (unowned.length) {
    console.log(`\n${unowned.length} path(s) not owned by the codemod (new URL / alias target missing):`)
    for (const u of unowned) console.log(`  ${u.rel}: ${u.value}`)
  }
  return bad
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2)
  if (cmd === 'migrate') {
    const i = rest.indexOf('--map')
    if (i === -1) throw new Error('migrate needs --map maps/wave-N.json')
    return migrate(rest[i + 1], { dryRun: rest.includes('--dry-run') })
  }
  if (cmd === 'check') return check()
  console.log('usage: codemod.mjs migrate --map <map.json> [--dry-run] | check')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(e => { console.error(e); process.exit(1) })
