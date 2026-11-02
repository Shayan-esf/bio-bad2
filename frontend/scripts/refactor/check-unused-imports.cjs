// Imported local names a module no longer references. ESLint here does not report them, so every
// cut leaves imports behind — history.js shed 16 of them in one pass.
// Usage: node scripts/refactor/check-unused-imports.cjs <file...>
const fs = require('fs')
const path = require('path')
const espree = require('espree')
const { collect } = require(path.join(__dirname, 'scan-refs.cjs'))

const O = { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true } }
let problems = 0
for (const f of process.argv.slice(2)) {
  const src = fs.readFileSync(f, 'utf8')
  const ast = espree.parse(src, O)
  const locals = []
  for (const st of ast.body) {
    if (st.type !== 'ImportDeclaration') continue
    for (const sp of st.specifiers) locals.push({ name: sp.local.name, line: src.slice(0, sp.start).split('\n').length })
  }
  // every reference anywhere but the import statements themselves
  const refs = new Set()
  for (const st of ast.body) {
    if (st.type === 'ImportDeclaration') continue
    for (const r of collect(src.slice(st.start, st.end))) refs.add(r)
    if (st.type === 'ExportNamedDeclaration' && !st.declaration) for (const sp of st.specifiers) refs.add(sp.local.name)
    if (st.type === 'ExportDefaultDeclaration') refs.add('default')
  }
  const dead = locals.filter(l => !refs.has(l.name))
  if (dead.length) problems++
  console.log(path.relative(process.cwd(), f) + ': ' + (dead.length ? dead.map(d => d.name + '@' + d.line).join(', ') : 'clean'))
}
if (problems) process.exit(1)
