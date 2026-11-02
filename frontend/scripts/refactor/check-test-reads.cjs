// Source-reading tests break silently when the suite or the file it reads moves: the read happens
// at module scope, so the file stops collecting and vitest reports nothing but a collection error.
// Resolves every path a test reads at import time — `new URL(x, import.meta.url)`,
// `readFileSync(x)` and `resolve(process.cwd(), x)` — and lists the ones that point nowhere.
// Usage: node scripts/refactor/check-test-reads.cjs
const fs = require('fs')
const p = require('path')

const SRC = p.resolve(__dirname, '..', '..', 'src')
const FE = p.resolve(__dirname, '..', '..')

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = p.join(dir, e.name)
    if (e.isDirectory()) walk(f, out)
    else if (/\.(test\.)?(js|jsx|mjs)$/.test(e.name)) out.push(f)
  }
  return out
}

const URL_RE = /new URL\(\s*'([^']+)'(?:\s*\+\s*'([^']*)')?[^)]*import\.meta\.url\s*\)/g
const CWD_RE = /(?:resolve|join)\(\s*process\.cwd\(\)\s*,\s*'([^']+)'\s*\)/g
const READ_RE = /readFileSync\(\s*'([^']+)'/g

let bad = 0
for (const file of walk(SRC)) {
  const src = fs.readFileSync(file, 'utf8')
  for (const m of src.matchAll(URL_RE)) {
    const rel = (m[1] + (m[2] || '')).replace(/^\.?\//, '')
    if (!/^(?:\.\.|src|app|shared|domains|views|data|store|scripts)/.test(m[1] + (m[2] || '')) && !/^[a-z]/.test(m[1])) continue
    const target = p.resolve(p.dirname(file), m[1] + (m[2] || ''))
    if (!fs.existsSync(target)) { bad++; console.log('MISSING', p.relative(FE, file).replace(/\\/g, '/'), '->', m[1] + (m[2] || '')) }
  }
  for (const m of src.matchAll(CWD_RE)) {
    const target = p.resolve(FE, m[1])
    if (!fs.existsSync(target)) { bad++; console.log('MISSING', p.relative(FE, file).replace(/\\/g, '/'), '-> (cwd)' + m[1]) }
  }
  for (const m of src.matchAll(READ_RE)) {
    if (m[1].startsWith('node:') || /^[A-Z_]+$/.test(m[1])) continue
    const target = p.resolve(p.dirname(file), m[1])
    if (!fs.existsSync(target)) { bad++; console.log('MISSING', p.relative(FE, file).replace(/\\/g, '/'), '->', m[1]) }
  }
}
console.log(bad ? `files with unread paths: ${bad}` : 'ALL READS RESOLVE')
if (bad) process.exit(1)
