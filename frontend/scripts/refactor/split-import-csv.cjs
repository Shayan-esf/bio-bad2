// Splits src/domains/workout/lib/import/import-csv.js: the dialect/exercise-name matching
// (header map, aliases, matcher tables) moves to import-dialect.js; the row parsing,
// time/unit helpers, bodyweight scan, parseImport/mergeImport stay behind the same entry.
// Re-runnable: expects the original file, fails loudly otherwise.
const fs = require('fs')
const path = require('path')
const espree = require('espree')
const { collect } = require('./scan-refs.cjs')

const root = process.cwd()
const dir = path.join(root, 'src/domains/workout/lib/import')
const file = path.join(dir, 'import-csv.js')
const src = fs.readFileSync(file, 'utf8')
if (!src.includes('export function parseWorkoutCSV(')) {
  console.error('import-csv.js is not the original; restore it first')
  process.exit(1)
}

const ast = espree.parse(src, { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true } })

const importSource = new Map()
for (const st of ast.body) {
  if (st.type !== 'ImportDeclaration') continue
  for (const sp of st.specifiers) {
    importSource.set(sp.local.name, { source: st.source.value, kind: sp.type === 'ImportDefaultSpecifier' ? 'default' : 'named' })
  }
}
const emitImports = entries => {
  const bySource = new Map()
  for (const [name, info] of entries) {
    if (!bySource.has(info.source)) bySource.set(info.source, { default: [], named: [] })
    bySource.get(info.source)[info.kind === 'default' ? 'default' : 'named'].push(name)
  }
  return [...bySource.entries()].map(([source, g]) => {
    const parts = []
    if (g.default.length) parts.push(g.default.join(', '))
    if (g.named.length) parts.push('{ ' + g.named.sort().join(', ') + ' }')
    return `import ${parts.join(', ')} from '${source}'`
  }).join('\n')
}

// module-level declarations, in source order
const decls = new Map()
for (let st of ast.body) {
  if (st.type === 'ImportDeclaration') continue
  let fullStart = st.start
  if (st.type === 'ExportNamedDeclaration' && st.declaration) { fullStart = st.start; st = st.declaration }
  else if (st.type === 'ExportDefaultDeclaration' || st.type === 'ExportAllDeclaration') continue
  const names = []
  if (st.type === 'FunctionDeclaration' && st.id) names.push(st.id.name)
  else if (st.type === 'VariableDeclaration') for (const d of st.declarations) if (d.id.type === 'Identifier') names.push(d.id.name)
  if (!names.length) continue
  for (const n of names) decls.set(n, { node: st, fullStart })
}

const MOVE = [
  'parseCSV', 'delimiterOf', 'norm', 'COLUMNS', 'mapHeader', 'detectSource',
  'SYN', 'ALIAS_EX', 'ALIAS_IDX', 'aliasIndex', 'buildIndex', 'INDEX', 'keyOf', 'wordsOf', 'FILLER',
  'NAME_BP', 'CATEGORY_BP', 'bpFromName', 'matchExercise', 'matchHevyTitle',
]
const PUBLIC = ['parseCSV', 'detectSource', 'matchExercise', 'matchHevyTitle', 'bpFromName']
for (const n of MOVE) if (!decls.has(n)) throw new Error('missing module declaration ' + n)
const moved = MOVE.map(n => decls.get(n)).sort((a, b) => a.node.start - b.node.start)
const movedNames = new Set(MOVE)

// free identifiers of the moved block decide both files' imports
const movedRefs = new Set()
for (const e of moved) for (const r of collect(src.slice(e.node.start, e.node.end))) movedRefs.add(r)
const keptRefs = new Set()
for (const [n, e] of decls) {
  if (movedNames.has(n)) continue
  for (const r of collect(src.slice(e.node.start, e.node.end))) keptRefs.add(r)
}

// a declaration's doc comment sits above its line; carry it along
const lineStart = (s, pos) => s.lastIndexOf('\n', pos - 1) + 1
// The declaration starts at column 0, so pos-1 is its own newline: step over that first, or the
// walk reads an empty "previous line" and stops before collecting any comment.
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

const movedOut = moved.map(e => {
  const name = e.node.type === 'FunctionDeclaration' ? e.node.id.name : e.node.declarations[0].id.name
  const comment = src.slice(leadComment(src, e.fullStart), lineStart(src, e.fullStart)).replace(/\n$/, '')
  let chunk = src.slice(e.node.start, e.node.end)
  if (PUBLIC.includes(name) || keptRefs.has(name)) chunk = chunk.replace(/^(function|const|let)/, 'export $1')
  return comment ? comment + '\n' + chunk : chunk
}).join('\n\n')

const movedImports = [...movedRefs].filter(r => importSource.has(r)).sort().map(n => [n, importSource.get(n)])
const banner = '// Reading another app\u2019s CSV dialect: the header map, the name aliases and the exercise matcher.\n' +
  '// Lives behind import-csv.js, which keeps the row parsing and the public entry.\n'
fs.writeFileSync(path.join(dir, 'import-dialect.js'),
  banner + '\n' + emitImports(movedImports) + '\n\n' + movedOut + '\n', 'utf8')

// ---- rewrite the entry file
let text = src
for (const e of [...moved].sort((a, b) => b.node.start - a.node.start)) {
  const from = leadComment(text, e.fullStart)
  let to = e.node.end
  while (text[to] === '\n' || text[to] === '\r') to++
  text = text.slice(0, from) + text.slice(to)
}
const needs = [...keptRefs].filter(r => movedNames.has(r)).sort()
text = text.replace(
  "import { clampIncline, inclineFrom } from '../incline.js'",
  "import { clampIncline, inclineFrom } from '../incline.js'\nimport { " + needs.join(', ') + " } from './import-dialect.js'"
)
text = text.replace(/\n*$/, '\n') + '\n' + PUBLIC.map(n => `export { ${n} } from './import-dialect.js'`).join('\n') + '\n'
fs.writeFileSync(file, text, 'utf8')
console.log('moved:', MOVE.length, '| entry needs:', needs.join(', '), '| entry lines:', text.split('\n').length)
