#!/usr/bin/env node
// Measures the production bundle (raw + gzip, per file and total) and, given a baseline,
// prints the difference. CI runs it in every pipeline and keeps the result as an artifact,
// so a merge request can fetch main's numbers and show what it adds — the one thing
// reviewers otherwise never see until a self-hoster asks why the app got slower.
//
//   node scripts/bundle-size.mjs --out bundle-size.json              # measure dist/
//   node scripts/bundle-size.mjs --compare baseline.json current.json # print the delta
//
// Report-only: growth is a review question, not a build failure.
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'

const args = process.argv.slice(2)
// fileURLToPath, not URL.pathname: the latter leaves a leading slash on Windows
// (/D:/code/…) and percent-encodes the directory name, so dist/ was never readable here.
const dist = fileURLToPath(new URL('../dist/', import.meta.url))

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]
  )
}

function measure() {
  const files = {}
  let raw = 0, gzip = 0
  for (const f of walk(dist)) {
    if (!/\.(js|css|html)$/.test(f)) continue
    const buf = readFileSync(f)
    const g = gzipSync(buf, { level: 9 }).length
    // Hashed chunk names change on every build; key by the stable part so deltas line up.
    const key = relative(dist, f).replace(/-[A-Za-z0-9_-]{8}\.(js|css)$/, '.$1')
    files[key] = { raw: buf.length, gzip: g }
    raw += buf.length
    gzip += g
  }
  return { total: { raw, gzip }, files }
}

// What the browser pulls before it paints anything: every asset index.html points at — the entry
// script, its modulepreload graph, CSS and the fonts. This, not the whole dist, is the number a
// budget should hold: the 19 locale packs are lazy and no session ever downloads more than one.
// Keyed by the stable name (hash stripped) like measure() does, so a rebuild still lines up; two
// chunks that collapse onto one key are summed, never overwritten.
function startup() {
  const html = readFileSync(join(dist, 'index.html'), 'utf8')
  const refs = new Set([...html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)].map((m) => m[1]))
  const files = {}
  let raw = 0, gzip = 0
  for (const r of refs) {
    const f = join(dist, r)
    if (!existsSync(f)) continue
    const buf = readFileSync(f)
    const g = gzipSync(buf, { level: 9 }).length
    const key = r.replace(/-[A-Za-z0-9_-]{8}\.(js|css)$/, '.$1')
    const prev = files[key] || { raw: 0, gzip: 0, chunks: 0 }
    files[key] = { raw: prev.raw + buf.length, gzip: prev.gzip + g, chunks: prev.chunks + 1 }
    raw += buf.length
    gzip += g
  }
  return { total: { raw, gzip }, files }
}

const baselinePath = join(fileURLToPath(new URL('.', import.meta.url)), 'bundle-baseline.json')
// Growth that is both relative and real: 2% of the payload, never under 20 kB, so a rebuilt
// hash or one extra icon does not fail a run.
const MAX_GROWTH = 0.02
const MAX_GROWTH_ABS = 20 * 1024

const kb = (n) => (n / 1024).toFixed(1).padStart(8) + ' kB'
const delta = (a, b) => {
  const d = b - a
  if (!a) return '     (new)'
  const pct = ((d / a) * 100).toFixed(1)
  return (d >= 0 ? '+' : '') + (d / 1024).toFixed(1) + ' kB (' + (d >= 0 ? '+' : '') + pct + '%)'
}

if (args[0] === '--out') {
  const r = measure()
  writeFileSync(args[1], JSON.stringify(r, null, 2))
  console.log(`bundle: ${kb(r.total.raw).trim()} raw, ${kb(r.total.gzip).trim()} gzip, ${Object.keys(r.files).length} files`)
} else if (args[0] === '--compare') {
  let base
  try { base = JSON.parse(readFileSync(args[1], 'utf8')) } catch { base = null }
  const cur = JSON.parse(readFileSync(args[2], 'utf8'))
  if (!base) {
    console.log('no baseline from main available — nothing to compare against')
    process.exit(0)
  }
  console.log('bundle size vs main (gzip):')
  const names = new Set([...Object.keys(base.files), ...Object.keys(cur.files)])
  for (const n of [...names].sort()) {
    const a = base.files[n]?.gzip ?? 0, b = cur.files[n]?.gzip ?? 0
    if (a === b) continue
    console.log(`  ${n.padEnd(40)} ${kb(a)} -> ${kb(b)}   ${b ? delta(a, b) : '(removed)'}`)
  }
  console.log(`  ${'TOTAL'.padEnd(40)} ${kb(base.total.gzip)} -> ${kb(cur.total.gzip)}   ${delta(base.total.gzip, cur.total.gzip)}`)
  const growth = (cur.total.gzip - base.total.gzip) / base.total.gzip
  if (growth > 0.1) console.log(`\n⚠ the gzipped bundle grew by ${(growth * 100).toFixed(1)}% — worth a look in review`)
} else if (args[0] === '--startup') {
  const r = startup()
  for (const [n, v] of Object.entries(r.files).sort((a, b) => b[1].gzip - a[1].gzip)) {
    if (v.gzip < 1024) continue
    console.log(`  ${n.padEnd(34)} ${kb(v.gzip)} gz${kb(v.raw)} raw`)
  }
  console.log(`  ${'FIRST LOAD'.padEnd(34)} ${kb(r.total.gzip)} gz${kb(r.total.raw)} raw   ${Object.keys(r.files).length} files`)
  if (args[1] === '--out') writeFileSync(args[2], JSON.stringify(r, null, 2))
} else if (args[0] === '--budget') {
  const cur = startup()
  if (args[1] === '--write') {
    writeFileSync(baselinePath, JSON.stringify(cur, null, 2))
    console.log(`budget baseline written: ${kb(cur.total.gzip).trim()} gzip across ${Object.keys(cur.files).length} files`)
    process.exit(0)
  }
  let base
  try { base = JSON.parse(readFileSync(baselinePath, 'utf8')) } catch { base = null }
  if (!base) {
    console.error(`no baseline at ${baselinePath} — run: node scripts/bundle-size.mjs --budget --write`)
    process.exit(2)
  }
  const grew = cur.total.gzip - base.total.gzip
  const over = grew > base.total.gzip * MAX_GROWTH && grew > MAX_GROWTH_ABS
  console.log(`first load: ${kb(cur.total.gzip).trim()} gz (baseline ${kb(base.total.gzip).trim()})  ${delta(base.total.gzip, cur.total.gzip)}`)
  for (const [n, v] of Object.entries(cur.files).sort((a, b) => b[1].gzip - a[1].gzip)) {
    const d = v.gzip - (base.files[n]?.gzip ?? 0)
    if (Math.abs(d) < 4096) continue
    console.log(`  ${n.padEnd(34)} ${kb(base.files[n]?.gzip ?? 0)} -> ${kb(v.gzip)}   ${base.files[n] ? delta(base.files[n].gzip, v.gzip) : '(not in baseline)'}`)
  }
  if (over) {
    console.error(`\nover budget: the payload a session downloads grew by ${(grew / 1024).toFixed(1)} kB (${((grew / base.total.gzip) * 100).toFixed(1)}%).`)
    console.error('If that is intended, re-baseline: node scripts/bundle-size.mjs --budget --write')
    process.exit(1)
  }
} else {
  console.error('usage: bundle-size.mjs --out FILE | --compare BASE CURRENT | --startup [--out FILE] | --budget [--write]')
  process.exit(2)
}
