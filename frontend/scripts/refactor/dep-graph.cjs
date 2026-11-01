// Prints, for a proposed set of top-level declarations, everything they still reference outside
// the set (so the move would need an import) and everything the REST of the file references from
// inside the set (so the entry would need one back).
// Usage: node scripts/refactor/dep-graph.cjs <file> <name,name,...>
const fs = require('fs')
const path = require('path')
const espree = require('espree')
const { collect } = require('./scan-refs.cjs')

const [fileArg, namesArg] = process.argv.slice(2)
const src = fs.readFileSync(path.resolve(process.cwd(), fileArg), 'utf8')
const ast = espree.parse(src, { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true } })

const decls = []
for (let st of ast.body) {
  if (st.type === 'ImportDeclaration') continue
  let s = st
  if (st.type === 'ExportNamedDeclaration' && st.declaration) s = st.declaration
  else if (st.type === 'ExportDefaultDeclaration') s = st.declaration
  else if (st.type === 'ExportAllDeclaration') continue
  const names = []
  if (s.type === 'FunctionDeclaration') names.push(s.id ? s.id.name : 'default')
  else if (s.type === 'ClassDeclaration' && s.id) names.push(s.id.name)
  else if (/^Function/.test(s.type)) names.push('default')
  else if (s.type === 'VariableDeclaration') for (const d of s.declarations) if (d.id.type === 'Identifier') names.push(d.id.name)
  if (!names.length) continue
  decls.push({ names, start: s.start, end: s.end })
}
const owner = n => decls.find(d => d.names.includes(n))
const imported = new Set()
for (const st of ast.body) if (st.type === 'ImportDeclaration') for (const sp of st.specifiers) imported.add(sp.local.name)

const want = new Set(namesArg.split(',').map(s => s.trim()).filter(Boolean))
for (const n of want) if (!owner(n)) throw new Error('no top-level declaration named ' + n)

const refsOf = set => {
  const out = new Set()
  for (const d of decls) {
    if (!d.names.some(n => set.has(n))) continue
    for (const r of collect(src.slice(d.start, d.end))) if (!imported.has(r)) out.add(r)
  }
  return out
}
const inside = refsOf(want)
const outside = [...inside].filter(r => !want.has(r))
const rest = new Set(decls.filter(d => !d.names.some(n => want.has(n))).flatMap(d => [...refsOf(new Set(d.names))]))
const usedByRest = [...want].filter(n => rest.has(n) && n !== 'default')

console.log('needs from the entry (import these in the new file):', outside.sort().join(', ') || '(nothing)')
console.log('used by the code left behind (entry imports back + re-export):', usedByRest.sort().join(', ') || '(nothing)')
