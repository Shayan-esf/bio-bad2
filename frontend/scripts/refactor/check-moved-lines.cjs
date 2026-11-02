// Fidelity gate: every non-trivial line of the original file must still exist
// verbatim somewhere in the new tree (imports/props/wiring are the expected exceptions).
const fs = require('node:fs')
const path = require('node:path')

const [origFile, ...newFiles] = process.argv.slice(2)
const norm = (l) => l.trim().replace(/[;,]+$/, '')
const IGNORE = /^\s*(\/\/|\/\*|\*|import\b|export\b|const\s+\w+\s*=\s*[\{\[]?\s*$|from\b|}|export default)/

const orig = fs.readFileSync(origFile, 'utf8').split(/\r?\n/)
const corpus = new Set()
for (const f of newFiles) {
  for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) corpus.add(norm(l))
}

const missing = []
for (const [i, l] of orig.entries()) {
  if (!l.trim() || IGNORE.test(l)) continue
  if (corpus.has(norm(l))) continue
  missing.push(`${i + 1}: ${l.trim()}`)
}
console.log(`orig lines ${orig.length} / corpus lines ${corpus.size}`)
console.log(`MISSING ${missing.length}`)
for (const m of missing) console.log('  ' + m)
