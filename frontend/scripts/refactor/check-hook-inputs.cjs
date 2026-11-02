// A screen-sized hook takes its whole wiring as one destructured object parameter, and the entry
// builds that object at the call site. Forget a key there and the hook reads `undefined` — no lint
// error in this config (only boundaries are linted), only a runtime crash. The sibling of
// check-ctx-keys.cjs for the `useX({ … })` / `useX({ … })` pair instead of a `const ctx` literal.
// Usage: node scripts/refactor/check-hook-inputs.cjs <entry.jsx> <hook files…>
const fs = require('fs')

const [entryPath, ...hooks] = process.argv.slice(2)
if (!entryPath || hooks.length === 0) {
  console.error('usage: check-hook-inputs.cjs <entry calling the hooks> <hook files…>')
  process.exit(2)
}
const entry = fs.readFileSync(entryPath, 'utf8')

// The identifier names of a top-level `{ a, b: c, d = 1 }` list, ignoring nested braces/brackets.
function names(list) {
  const out = []
  let depth = 0, cur = ''
  const push = part => {
    const name = (part.split(':')[0] || part).split('=')[0].trim()
    if (/^[A-Za-z_$][\w$]*$/.test(name)) out.push(name)
  }
  for (const ch of list) {
    if ('([{'.includes(ch)) depth++
    else if (')]}'.includes(ch)) depth--
    if (ch === ',' && depth === 0) { push(cur); cur = '' } else cur += ch
  }
  push(cur)
  return out
}

// The text between the first balanced pair of `open`/`close` starting at or after `from`.
function balanced(text, from, open, close) {
  const start = text.indexOf(open, from)
  if (start < 0) return null
  let depth = 0
  for (let i = start; i < text.length; i++) {
    if (text[i] === open) depth++
    else if (text[i] === close) { depth--; if (depth === 0) return text.slice(start + 1, i) }
  }
  return null
}

let bad = 0, checked = 0
for (const file of hooks) {
  const src = fs.readFileSync(file, 'utf8')
  for (const m of src.matchAll(/export function (use[A-Z][\w$]*)\s*\(\s*\{/g)) {
    const hookName = m[1]
    const params = balanced(src, m.index + m[0].length - 1, '{', '}')
    if (params == null) { console.log(`${file}: cannot read ${hookName}'s parameter list`); bad++; continue }
    const wanted = names(params)
    const at = entry.indexOf(`${hookName}(`)
    if (at < 0) { console.log(`${file}: ${hookName} is not called by ${entryPath}`); bad++; continue }
    const arg = balanced(entry, at + hookName.length + 1, '{', '}')
    if (arg == null) { console.log(`${file}: ${hookName} is called without an object literal`); bad++; continue }
    const given = new Set(names(arg))
    const missing = wanted.filter(k => !given.has(k))
    checked++
    if (missing.length) { bad++; console.log(`${file}: ${hookName} reads ${missing.join(', ')} that the entry does not pass`) }
  }
}
console.log(bad ? `${bad} hook(s) with unread or missing inputs` : `ok (${checked} hooks, all inputs passed)`)
process.exit(bad ? 1 : 0)
