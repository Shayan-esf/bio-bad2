// The entry's public export surface must not shrink when code moves out of it. ESLint here reports
// neither lost exports nor unused imports, and a mechanical split silently dropped five of them once
// (23 tests failed on `stampEdits is not a function`). Run it against a pristine copy of the file
// before the move and the file after.
// Usage: node scripts/refactor/check-exports.cjs <original-file> <current-file>
const fs = require('fs')
const espree = require('espree')

const O = { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true } }
const names = f => {
  const ast = espree.parse(fs.readFileSync(f, 'utf8'), O)
  const out = new Set()
  for (const st of ast.body) {
    if (st.type === 'ExportDefaultDeclaration') out.add('default')
    if (st.type !== 'ExportNamedDeclaration') continue
    const d = st.declaration
    if (d && d.type === 'VariableDeclaration') for (const x of d.declarations) out.add(x.id.name)
    else if (d && d.id) out.add(d.id.name)
    for (const sp of st.specifiers || []) out.add(sp.exported.name)
  }
  return out
}

const [before, after] = process.argv.slice(2)
if (!before || !after) {
  console.error('usage: node check-exports.cjs <original-file> <current-file>')
  process.exit(2)
}
const a = names(before)
const b = names(after)
const lost = [...a].filter(n => !b.has(n)).sort()
const added = [...b].filter(n => !a.has(n)).sort()
console.log(lost.length ? 'LOST: ' + lost.join(', ') : 'SAME (' + b.size + ' exports)' + (added.length ? ' | added: ' + added.join(', ') : ''))
if (lost.length) process.exit(1)
