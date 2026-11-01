// Splits src/domains/plan/features/weekly-schedule/WeeklyScheduleSection.jsx:
// the dayRow renderer and the rotation-mode JSX blocks move to weekly-schedule/*.
// Re-runnable: expects the original file (fails loudly otherwise).
const fs = require('fs')
const path = require('path')
const espree = require('espree')
const { collect } = require('./scan-refs.cjs')

const root = process.cwd()
const file = path.join(root, 'src/domains/plan/features/weekly-schedule/WeeklyScheduleSection.jsx')
const src = fs.readFileSync(file, 'utf8')
if (!/export default function WeeklyScheduleSection\(/.test(src) || !src.includes('const dayRow = (d, rs) =>')) {
  console.error('WeeklyScheduleSection.jsx is not the original; restore it first')
  process.exit(1)
}
const EOL = src.includes('\r\n') ? '\r\n' : '\n'
const toLF = t => t.replace(/\r\n/g, '\n')

const ast = espree.parse(src, { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true }, loc: true })
const importSource = new Map()
for (const st of ast.body) {
  if (st.type !== 'ImportDeclaration') continue
  for (const sp of st.specifiers) importSource.set(sp.local.name, { source: st.source.value, kind: sp.type === 'ImportDefaultSpecifier' ? 'default' : 'named' })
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

// ---- component bindings
const comp = ast.body.find(n => n.type === 'ExportDefaultDeclaration' && n.declaration?.id?.name === 'WeeklyScheduleSection')
const fn = comp.declaration
const parentBindings = new Set()
const addPattern = (p, out) => {
  if (!p) return
  if (p.type === 'Identifier') out.add(p.name)
  else if (p.type === 'AssignmentPattern') addPattern(p.left, out)
  else if (p.type === 'RestElement') addPattern(p.argument, out)
  else if (p.type === 'ArrayPattern') for (const e of p.elements) addPattern(e, out)
  else if (p.type === 'ObjectPattern') for (const prop of p.properties) addPattern(prop.type === 'RestElement' ? prop : prop.value, out)
}
for (const p of fn.params) addPattern(p, parentBindings)
for (const st of fn.body.body) {
  if (st.type === 'VariableDeclaration') for (const d of st.declarations) addPattern(d.id, parentBindings)
  if (st.type === 'FunctionDeclaration' && st.id) parentBindings.add(st.id.name)
}

// ---- parent index by line
const parents = new Map()
const index = (node, par) => {
  if (!node || typeof node.type !== 'string') return
  parents.set(node, par)
  for (const k of Object.keys(node)) {
    if (k === 'parent') continue
    const v = node[k]
    if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') index(c, node) }
    else if (v && typeof v.type === 'string') index(v, node)
  }
}
index(ast, null)

const byLine = new Map()
const lineIndex = node => {
  if (!node || typeof node.type !== 'string') return
  if (node.type === 'JSXElement' || node.type === 'JSXExpressionContainer') {
    const ln = node.loc.start.line
    if (!byLine.has(ln)) byLine.set(ln, [])
    byLine.get(ln).push(node)
  }
  for (const k of Object.keys(node)) {
    if (k === 'parent') continue
    const v = node[k]
    if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') lineIndex(c) }
    else if (v && typeof v.type === 'string') lineIndex(v)
  }
}
lineIndex(ast)

const lines = src.split(/\r?\n/)
const findLine = needle => {
  const i = lines.findIndex(l => l.includes(needle))
  if (i < 0) throw new Error('missing ' + needle)
  return i + 1
}
const findBlock = comment => {
  const cl = findLine(comment)
  for (let ln = cl + 1; ln <= cl + 3; ln++) {
    const cands = byLine.get(ln) || []
    if (cands.length) return { commentLine: cl, node: cands.sort((a, b) => b.end - b.start - (a.end - a.start))[0] }
  }
  throw new Error('no JSX block after ' + comment)
}

const dedent = text => {
  const rows = text.split('\n')
  const widths = rows.filter(l => l.trim()).map(l => l.match(/^ */)[0].length)
  const cut = widths.length ? Math.min(...widths) : 0
  return rows.map(l => l.slice(cut)).join('\n')
}
const indent = text => text.split('\n').map(l => (l.trim() ? '    ' + l : l)).join('\n')

// ---- 1. dayRow -> day-row.jsx
const dayRowSt = fn.body.body.find(st => st.type === 'VariableDeclaration' && st.declarations[0].id.name === 'dayRow')
const dayRowText = src.slice(dayRowSt.start, dayRowSt.end)
const dayRowRefs = [...collect(dayRowText)].filter(r => parentBindings.has(r) && r !== 'dayRow').sort()
const dayRowBody = dayRowText.replace('const dayRow = (d, rs) =>', `export const dayRow = (d, rs, { ${dayRowRefs.join(', ')} }) =>`)
const dayRowImportNames = [...collect(dayRowText)].filter(r => importSource.has(r)).map(n => [n, importSource.get(n)])
fs.writeFileSync(path.join(root, 'src/domains/plan/features/weekly-schedule/day-row.jsx'), toLF(emitImports(dayRowImportNames) + '\n\n' + dayRowBody + '\n'), 'utf8')

// call sites: dayRow(a, b) -> dayRow(a, b, dayRowScope)
const callSites = []
const findCalls = node => {
  if (!node || typeof node.type !== 'string') return
  if (node.type === 'CallExpression' && node.callee?.type === 'Identifier' && node.callee.name === 'dayRow') callSites.push(node)
  for (const k of Object.keys(node)) {
    if (k === 'parent') continue
    const v = node[k]
    if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') findCalls(c) }
    else if (v && typeof v.type === 'string') findCalls(v)
  }
}
findCalls(fn.body)
if (!callSites.length) throw new Error('no dayRow call sites')

// ---- 2. rotation view blocks
const spec = [
  ['Next Up Spotlight Compact Card', 'rotation-view.jsx', 'renderNextUp'],
  ['Loop Rows List with .rotation-row, .plan-order, .tt, and .ss', 'rotation-view.jsx', 'renderLoopRows'],
  ['Rotation Control Buttons', 'rotation-view.jsx', 'renderRotationButtons'],
  ['Hint / Footer for test contract and user guidance (.sect-f)', 'rotation-view.jsx', 'renderLoopHint'],
  ['Additional Fixed Days if any', 'rotation-view.jsx', 'renderFixedDays'],
]

const sections = spec.map(([comment, fileName, fnName]) => {
  const { node } = findBlock(comment)
  let cond = null
  let jsxNode = node
  if (node.type === 'JSXExpressionContainer' && node.expression.type === 'LogicalExpression' && node.expression.right.type === 'JSXElement') {
    cond = src.slice(node.expression.left.start, node.expression.left.end)
    jsxNode = node.expression.right
  } else if (node.type === 'JSXExpressionContainer' && node.expression.type === 'JSXElement') {
    jsxNode = node.expression
  } else if (node.type === 'JSXExpressionContainer' && node.expression.type !== 'JSXFragment') {
    // condition travels with the block: emit the raw expression (no braces) inside the renderer
    jsxNode = node.expression
  } else if (node.type === 'JSXExpressionContainer') {
    jsxNode = node.expression
  }
  return { comment, fileName, fnName, container: node, cond, jsxNode, jsxText: src.slice(jsxNode.start, jsxNode.end) }
})

// dayRow calls that live inside an extracted block move with it: they get the scope argument there
const insideSection = c => sections.find(s => c.start >= s.container.start && c.end <= s.container.end)
const outerCalls = []
for (const c of callSites) {
  const s = insideSection(c)
  if (!s) { outerCalls.push(c); continue }
  s.innerCalls = s.innerCalls || []
  s.innerCalls.push(c)
}
for (const s of sections) {
  if (!s.innerCalls) continue
  const rows = s.innerCalls.map(c => ({ start: c.end - 1 - s.jsxNode.start, end: c.end - 1 - s.jsxNode.start, text: ', dayRowScope' })).sort((a, b) => b.start - a.start)
  let t = s.jsxText
  for (const r of rows) t = t.slice(0, r.start) + r.text + t.slice(r.end)
  s.jsxText = t
  s.usesDayRowScope = true
}

const byFile = new Map()
const rotScope = new Set()
for (const s of sections) {
  const refs = [...collect(s.jsxText)]
  const props = refs.filter(r => parentBindings.has(r)).sort()
  if (s.usesDayRowScope) props.push('dayRowScope')
  props.forEach(r => rotScope.add(r))
  if (!byFile.has(s.fileName)) byFile.set(s.fileName, { allRefs: new Set(), parts: [] })
  const agg = byFile.get(s.fileName)
  refs.forEach(r => agg.allRefs.add(r))
  agg.parts.push(`export function ${s.fnName}({ ${props.join(', ')} }) {\n  return (\n${indent(dedent(s.jsxText))}\n  )\n}`)
}
for (const [name, agg] of byFile) {
  const imports = []
  for (const n of [...agg.allRefs].sort()) {
    if (importSource.has(n)) imports.push([n, importSource.get(n)])
    else if (n === 'dayRow') imports.push([n, { source: './day-row.jsx', kind: 'named' }])
  }
  fs.writeFileSync(path.join(root, 'src/domains/plan/features/weekly-schedule', name), toLF(emitImports(imports) + '\n\n' + agg.parts.join('\n\n') + '\n'), 'utf8')
}

// ---- rewrite the section
let text = src
const edits = []
for (const s of sections) edits.push({ start: s.container.start, end: s.container.end, text: s.cond ? `{${s.cond} && ${s.fnName}(rotScope)}` : `{${s.fnName}(rotScope)}` })
for (const c of outerCalls) edits.push({ start: c.end - 1, end: c.end - 1, text: ', dayRowScope' })
edits.sort((a, b) => b.start - a.start || b.end - a.end)
for (const r of edits) text = text.slice(0, r.start) + r.text + text.slice(r.end)

// drop the dayRow declaration
let dFrom = dayRowSt.start
while (text[dFrom - 1] === ' ') dFrom--
let dTo = dayRowSt.end
while (text[dTo] === '\n' || text[dTo] === '\r') dTo++
text = text.slice(0, dFrom) + text.slice(dTo)

// imports
const firstImport = lines[0]
if (!text.includes(firstImport)) throw new Error('first import missing')
const newImports = [...byFile.keys()].sort().map(name => `import { ${sections.filter(s => s.fileName === name).map(s => s.fnName).join(', ')} } from './${name}'`)
text = text.replace(firstImport, [firstImport, `import { dayRow } from './day-row.jsx'`, ...newImports].join(EOL))

// scope objects before the component return
const compAt = text.indexOf('export default function WeeklyScheduleSection(')
const m = /\r?\n  return \(\r?\n/.exec(text.slice(compAt))
if (compAt < 0 || !m) throw new Error('component return not found')
const scopes =
  `${EOL}${EOL}  const dayRowScope = { ${dayRowRefs.join(', ')} }` +
  `${EOL}  const rotScope = { ${[...rotScope].sort().join(', ')} }`
text = text.slice(0, compAt + m.index) + scopes + text.slice(compAt + m.index)

fs.writeFileSync(file, text, 'utf8')
console.log('dayRow props:', dayRowRefs.length, 'sections:', sections.length, 'rot scope:', rotScope.size, 'main lines:', text.split(/\r?\n/).length)
