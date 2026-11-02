// A local render helper reads its bindings off one `ctx` object built in the entry component.
// Forget a key there and the helper gets `undefined` — no lint error, only a runtime crash in the
// rows that use it. Usage: node scripts/refactor/check-ctx-keys.cjs <entry.jsx> <helper files…>
// The entry's `const ctx = { … }` literal is the set of keys; every `{ a, b } = ctx` destructure
// (and every direct `ctx.foo`) in the helpers must be inside it.
const fs = require('fs')

const [entryPath, ...helpers] = process.argv.slice(2)
if (!entryPath || helpers.length === 0) {
  console.error('usage: check-ctx-keys.cjs <entry with `const ctx = {…}`> <consumer files…>')
  process.exit(2)
}

const entry = fs.readFileSync(entryPath, 'utf8')
const start = entry.indexOf('const ctx = {')
if (start < 0) {
  console.error(`no \`const ctx = {\` found in ${entryPath}`)
  process.exit(2)
}
const open = start + entry.slice(start).indexOf('{')
let depth = 0, end = -1
for (let i = open; i < entry.length; i++) {
  if (entry[i] === '{') depth++
  else if (entry[i] === '}') { depth--; if (depth === 0) { end = i; break } }
}
const keys = new Set(
  entry.slice(open + 1, end).split(/[,\n]/)
    .map(part => part.trim().split(':')[0].trim())
    .filter(part => /^[A-Za-z_$][\w$]*$/.test(part))
)

const readKeys = src => {
  const out = new Set()
  for (const m of src.matchAll(/\{[^{}]*\}\s*=\s*ctx\b/g)) {
    for (const part of m[0].slice(1, m[0].lastIndexOf('}')).split(',')) {
      const name = part.trim().split(':')[0].trim()
      if (/^[A-Za-z_$][\w$]*$/.test(name)) out.add(name)
    }
  }
  for (const m of src.matchAll(/\bctx\.([A-Za-z_$][\w$]*)/g)) out.add(m[1])
  return out
}

let bad = 0
for (const file of helpers) {
  const missing = [...readKeys(fs.readFileSync(file, 'utf8'))].filter(k => !keys.has(k))
  if (missing.length) {
    bad++
    console.log(`${file}: MISSING ${missing.join(', ')}`)
  }
}
console.log(bad ? `${bad} file(s) read keys the entry's ctx does not carry` : `ok (${keys.size} ctx keys, ${helpers.length} consumers)`)
process.exit(bad ? 1 : 0)
