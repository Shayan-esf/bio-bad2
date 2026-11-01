// Generic, mechanical "move module-level declarations into a sibling file" splitter.
// Usage: node scripts/refactor/move-decls.cjs <spec.json>
// spec: { file, target, banner, move: [names], reexport: [names] (entry re-exports these),
//         anchor: "import line to insert the sibling import after" }
// The entry keeps working: symbols still referenced by the code that stays behind are imported
// from the new file, and the new file gets exactly the module imports its moved code uses.
const fs = require('fs')
const path = require('path')
const espree = require('espree')
const { collect } = require('./scan-refs.cjs')

const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const root = process.cwd()
const file = path.join(root, spec.file)
const src = fs.readFileSync(file, 'utf8')
if (spec.guard && !src.includes(spec.guard)) {
  console.error(path.basename(file) + ' is not the original; restore it first')
  process.exit(1)
}

const ast = espree.parse(src, { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true } })
const importSource = new Map()
for (const st of ast.body) {
  if (st.type !== 'ImportDeclaration') continue
  for (const sp of st.specifiers) {
    // A renamed import (`import { readDayNote as readNote }`) has to be renamed again in the new
    // file: the local name is not an export of the source module.
    importSource.set(sp.local.name, {
      source: st.source.value,
      kind: sp.type === 'ImportDefaultSpecifier' ? 'default' : 'named',
      exported: sp.type === 'ImportSpecifier' ? sp.imported.name : sp.local.name,
    })
  }
}
const emitImports = entries => {
  const bySource = new Map()
  for (const [name, info] of entries) {
    if (!bySource.has(info.source)) bySource.set(info.source, { default: [], named: [] })
    bySource.get(info.source)[info.kind === 'default' ? 'default' : 'named'].push([name, info.exported])
  }
  return [...bySource.entries()].map(([source, g]) => {
    const parts = []
    if (g.default.length) parts.push(g.default.map(([name]) => name).join(', '))
    if (g.named.length) parts.push('{ ' + g.named.sort().map(([name, exported]) => (exported === name ? name : `${exported} as ${name}`)).join(', ') + ' }')
    return `import ${parts.join(', ')} from '${source}'`
  }).join('\n')
}

const decls = new Map()
for (let st of ast.body) {
  if (st.type === 'ImportDeclaration') continue
  const fullStart = st.start
  let isDefault = false
  if (st.type === 'ExportNamedDeclaration' && st.declaration) { st = st.declaration }
  // A default-exported component is kept code like any other: its references decide which moved
  // symbols the entry has to import back, so it must not be skipped here.
  else if (st.type === 'ExportDefaultDeclaration') {
    if (!st.declaration || !/^(Function|ArrowFunction|ClassDeclaration)/.test(st.declaration.type)) continue
    st = st.declaration
    isDefault = true
  } else if (st.type === 'ExportAllDeclaration') continue
  const names = []
  if (st.type === 'FunctionDeclaration') names.push(st.id ? st.id.name : 'default')
  else if (st.type === 'ClassDeclaration' && st.id) names.push(st.id.name)
  else if (st.type === 'VariableDeclaration') for (const d of st.declarations) if (d.id.type === 'Identifier') names.push(d.id.name)
  if (isDefault && !names.length) names.push('default')
  if (!names.length) continue
  for (const n of names) decls.set(n, { node: st, fullStart, exported: !isDefault && fullStart !== st.start })
}

const MOVE = spec.move
for (const n of MOVE) if (!decls.has(n)) throw new Error('missing module declaration ' + n)
const moved = MOVE.map(n => decls.get(n)).sort((a, b) => a.node.start - b.node.start)
const movedNames = new Set(MOVE)
const REEXPORT = new Set(spec.reexport || [])
const lineStart = (s, pos) => s.lastIndexOf('\n', pos - 1) + 1
// The declaration normally starts at column 0, so its own newline is at pos-1: step over it
// before looking for the line above, or the walk sees an empty line and stops immediately.
const leadComment = (s, pos) => {
  let from = lineStart(s, pos)
  for (;;) {
    if (from < 2) return from
    const ls = s.lastIndexOf('\n', from - 2) + 1
    const line = s.slice(ls, from)
    const t = line.trim()
    if (!t) break
    if (!(t.startsWith('//') || t.startsWith('/*') || t.startsWith('*') || t.endsWith('*/'))) break
    from = ls
  }
  return from
}

const refsOf = entries => {
  const s = new Set()
  for (const e of entries) for (const r of collect(src.slice(e.node.start, e.node.end))) s.add(r)
  return s
}
const movedRefs = refsOf(moved)
const keptRefs = refsOf([...decls].filter(([n]) => !movedNames.has(n)).map(([, e]) => e))

// a moved symbol is imported back only when the code left behind still references it
const stillNeeded = [...movedNames].filter(n => keptRefs.has(n)).sort()
// Moved code that reads a module-level binding which stayed behind would be written as a bare
// undefined identifier - the linter here does not flag those, so refuse and let the spec fix it.
const stranded = [...movedRefs].filter(r => decls.has(r) && !movedNames.has(r))
if (stranded.length) {
  console.error('moved code reads declarations that stay in the entry: ' + stranded.sort().join(', '))
  console.error('add them to "move" (and to "reexport" if the entry must keep publishing them)')
  process.exit(1)
}
const movedOut = moved.map(e => {
  const name = e.node.type === 'FunctionDeclaration' || e.node.type === 'ClassDeclaration' ? e.node.id.name : e.node.declarations[0].id.name
  const comment = src.slice(leadComment(src, e.fullStart), lineStart(src, e.fullStart)).replace(/\n$/, '')
  let chunk = src.slice(e.node.start, e.node.end)
  if (e.exported) chunk = 'export ' + chunk
  else if (keptRefs.has(name) || REEXPORT.has(name)) chunk = 'export ' + chunk
  return comment ? comment + '\n' + chunk : chunk
}).join('\n\n')

const movedImports = [...movedRefs].filter(r => importSource.has(r) && !movedNames.has(r)).sort().map(n => [n, importSource.get(n)])
const head = [spec.banner, emitImports(movedImports)].filter(s => s && s.trim()).join('\n\n')
const out = head + '\n\n' + movedOut + '\n' + (spec.moveBack || '')
fs.writeFileSync(path.join(root, spec.target), out, 'utf8')

let text = src
for (const e of [...moved].sort((a, b) => b.node.start - a.node.start)) {
  const from = leadComment(text, e.fullStart)
  let to = e.node.end
  while (text[to] === '\n' || text[to] === '\r') to++
  text = text.slice(0, from) + text.slice(to)
}
if (stillNeeded.length) {
  if (!spec.anchor || !text.includes(spec.anchor)) throw new Error('anchor import line not found: ' + spec.anchor)
  text = text.replace(spec.anchor, spec.anchor + '\nimport { ' + stillNeeded.join(', ') + ' } from \'' + spec.sibling + '\'')
}
// the source spaced its imports out; the holes left by the moved blocks are folded back up
text = text.replace(/^([^\n]*from '[^\n]*')[ \t]*\r?\n(?:[ \t]*\r?\n)+(?=(?:[ \t]*\/\/[^\n]*\r?\n)*[ \t]*import )/gm, '$1\n')
text = text.replace(/\n*$/, '\n')
if (REEXPORT.size) text += '\n' + [...REEXPORT].sort().map(n => `export { ${n} } from '${spec.sibling}'`).join('\n') + '\n'
fs.writeFileSync(file, text, 'utf8')
console.log('moved:', MOVE.length, '| entry still needs:', stillNeeded.join(', ') || '(nothing)', '| entry lines:', text.split('\n').length)
