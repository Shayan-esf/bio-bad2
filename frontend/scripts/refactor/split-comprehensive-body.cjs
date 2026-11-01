// Splits src/domains/weight/components/ComprehensiveBodyAnalysisSheet.jsx into
// components/comprehensive/* (maps, fields, presets, step renderers) and a leaner sheet.
// Re-runnable: expects the original sheet file (fails loudly otherwise).
const fs = require('fs')
const path = require('path')
const espree = require('espree')
const { collect } = require('./scan-refs.cjs')

const root = process.cwd()
const file = path.join(root, 'src/domains/weight/components/ComprehensiveBodyAnalysisSheet.jsx')
const src = fs.readFileSync(file, 'utf8')
if (!/export default function ComprehensiveBodyAnalysisSheet\(/.test(src) || !src.includes('export const DEFERRED_STEPS')) {
  console.error('ComprehensiveBodyAnalysisSheet.jsx is not the original; restore it first')
  process.exit(1)
}
const lines = src.split(/\r?\n/)
const L = (a, b) => lines.slice(a - 1, b).join('\n')
const findLine = needle => {
  const i = lines.findIndex(l => l.includes(needle))
  if (i < 0) throw new Error('missing ' + needle)
  return i + 1
}

const mapsStart = findLine('const BODYMAP_SLUG_TO_FOCUS = {') - 1
const fieldsStart = findLine('function TimePickerField({')
const presetsStart = findLine('export const DEFERRED_STEPS = {')
const componentLine = findLine('export default function ComprehensiveBodyAnalysisSheet({')
let docStart = componentLine
while (!lines[docStart - 1].trim().startsWith('/**')) docStart--
const fieldsDocStart = fieldsStart - 3
const mapsEnd = fieldsDocStart - 2
const fieldsEnd = presetsStart - 2
const presetsEnd = docStart - 2

const outDir = path.join(root, 'src/domains/weight/components/comprehensive')
fs.mkdirSync(outDir, { recursive: true })

// ---- module-level imports of the original (local name -> source)
const ast = espree.parse(src, { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true }, loc: true })
const importSource = new Map()
for (const st of ast.body) {
  if (st.type !== 'ImportDeclaration') continue
  for (const sp of st.specifiers) {
    const kind = sp.type === 'ImportDefaultSpecifier' ? 'default' : 'named'
    importSource.set(sp.local.name, { source: st.source.value, kind })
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

const moved = new Map()
const addMoved = (target, names) => names.split(',').forEach(n => moved.set(n.trim(), './' + target))
addMoved('maps.js', 'BODYMAP_SLUG_TO_FOCUS, FOCUS_TO_BODYMAP_SLUGS')
addMoved('step-presets.js', 'DEFERRED_STEPS, QUICK_STEP_INDICES, STEP_HEADERS, LIST_SELECTION_REACTIONS')
addMoved('fields.jsx', 'TimePickerField, PersianBirthDatePicker')

const resolveImports = refs => {
  const entries = []
  for (const name of [...refs].sort()) {
    if (importSource.has(name)) entries.push([name, importSource.get(name)])
    else if (moved.has(name)) entries.push([name, { source: moved.get(name), kind: 'named' }])
  }
  return emitImports(entries)
}
const refsOf = code => collect(code)

// ---- maps.js / step-presets.js / fields.jsx
const mapsBody = L(mapsStart, mapsEnd)
  .replace('const BODYMAP_SLUG_TO_FOCUS = {', 'export const BODYMAP_SLUG_TO_FOCUS = {')
  .replace('const FOCUS_TO_BODYMAP_SLUGS = {', 'export const FOCUS_TO_BODYMAP_SLUGS = {')
fs.writeFileSync(path.join(outDir, 'maps.js'), mapsBody + '\n', 'utf8')

fs.writeFileSync(path.join(outDir, 'step-presets.js'), L(presetsStart, presetsEnd) + '\n', 'utf8')

const fieldsBody = L(fieldsDocStart, fieldsEnd)
  .replace('function TimePickerField({', 'export function TimePickerField({')
  .replace('// Re-export for external consumers\nexport { getFirstIncompleteStep }\n\n', '')
fs.writeFileSync(path.join(outDir, 'fields.jsx'), resolveImports(refsOf(fieldsBody)) + '\n\n' + fieldsBody + '\n', 'utf8')

// ---- parent bindings of the sheet component
const comp = ast.body.find(n => n.type === 'ExportDefaultDeclaration' && n.declaration.id && n.declaration.id.name === 'ComprehensiveBodyAnalysisSheet')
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

// ---- locate the 17 step containers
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

const steps = []
const scan = node => {
  if (!node || typeof node.type !== 'string') return
  if (node.type === 'BinaryExpression' && node.left?.type === 'Identifier' && node.left.name === 'step' && node.operator === '===' && node.right.type === 'Literal') {
    let top = node
    while (parents.get(top)?.type === 'LogicalExpression') top = parents.get(top)
    const container = parents.get(top)
    if (container && container.type === 'JSXExpressionContainer' && top.right?.type === 'JSXElement') {
      steps.push({ n: node.right.value, container, jsxText: src.slice(top.right.start, top.right.end) })
    }
  }
  for (const k of Object.keys(node)) {
    if (k === 'parent') continue
    const v = node[k]
    if (Array.isArray(v)) { for (const c of v) if (c && typeof c.type === 'string') scan(c) }
    else if (v && typeof v.type === 'string') scan(v)
  }
}
scan(fn.body)
steps.sort((a, b) => a.n - b.n)
if (steps.length !== 17) throw new Error('expected 17 step blocks, found ' + steps.length)

const dedent = text => {
  const rows = text.split('\n')
  const widths = rows.filter(l => l.trim()).map(l => l.match(/^ */)[0].length)
  const cut = widths.length ? Math.min(...widths) : 0
  return rows.map(l => l.slice(cut)).join('\n')
}
const indent = text => text.split('\n').map(l => (l.trim() ? '    ' + l : l)).join('\n')
const groups = [[0, 5, 'steps-a.jsx'], [6, 11, 'steps-b.jsx'], [12, 16, 'steps-c.jsx']]
const scopeUnion = new Set()
const groupFiles = []
for (const [lo, hi, name] of groups) {
  const members = steps.filter(s => s.n >= lo && s.n <= hi)
  const allRefs = new Set()
  const parts = []
  for (const st of members) {
    const refs = [...refsOf(st.jsxText)]
    refs.forEach(r => allRefs.add(r))
    const props = refs.filter(r => parentBindings.has(r)).sort()
    props.forEach(r => scopeUnion.add(r))
    parts.push(`export function renderStep${st.n}({ ${props.join(', ')} }) {\n  return (\n${indent(dedent(st.jsxText))}\n  )\n}`)
  }
  fs.writeFileSync(path.join(outDir, name), resolveImports(allRefs) + '\n\n' + parts.join('\n\n') + '\n', 'utf8')
  groupFiles.push({ name, members })
}

// ---- rewrite the sheet
let text = src

// 1. replace step containers (descending offsets so earlier ones stay valid)
const containers = steps.map(st => ({
  start: st.container.start,
  end: st.container.end,
  text: `{!activeReaction && step === ${st.n} && renderStep${st.n}(stepScope)}`,
})).sort((a, b) => b.start - a.start)
for (const r of containers) text = text.slice(0, r.start) + r.text + text.slice(r.end)

// 2. drop the moved blocks by content
const dropBlock = (first, last) => {
  const block = L(first, last)
  const i = text.indexOf(block)
  if (i < 0) throw new Error('could not remove block at line ' + first)
  let end = i + block.length
  while (text[end] === '\n') end++
  text = text.slice(0, i) + text.slice(end)
}
dropBlock(mapsStart, mapsEnd)
dropBlock(presetsStart, presetsEnd)
dropBlock(fieldsDocStart, fieldsEnd)

// 3. imports for the new modules
const stepImports = groupFiles.map(g => `import { ${g.members.map(s => 'renderStep' + s.n).join(', ')} } from './comprehensive/${g.name}'`).join('\n')
const framer = "import { motion, AnimatePresence } from 'framer-motion'"
if (!text.includes(framer)) throw new Error('framer import missing')
text = text.replace(framer, framer + '\n' + stepImports)
const storeImport = "import { useStore } from '@store/core/useStore.js'"
if (!text.includes(storeImport)) throw new Error('store import missing')
text = text.replace(storeImport,
  "import { BODYMAP_SLUG_TO_FOCUS, FOCUS_TO_BODYMAP_SLUGS } from './comprehensive/maps.js'\n" +
  "import { DEFERRED_STEPS, QUICK_STEP_INDICES, STEP_HEADERS, LIST_SELECTION_REACTIONS } from './comprehensive/step-presets.js'\n" +
  "import { TimePickerField, PersianBirthDatePicker } from './comprehensive/fields.jsx'\n" +
  storeImport)

// 4. one shared scope object for the step renderers
const compAt = text.indexOf('export default function ComprehensiveBodyAnalysisSheet(')
const retAt = text.indexOf('\n  return (\n', compAt)
if (compAt < 0 || retAt < 0) throw new Error('component return not found')
text = text.slice(0, retAt) + `\n\n  const stepScope = { ${[...scopeUnion].sort().join(', ')} }` + text.slice(retAt)

// 5. keep the public surface of the sheet
text = text.replace(/\n*$/, '\n') +
  `\nexport { DEFERRED_STEPS, QUICK_STEP_INDICES, STEP_HEADERS, LIST_SELECTION_REACTIONS } from './comprehensive/step-presets.js'\n` +
  `export { PersianBirthDatePicker } from './comprehensive/fields.jsx'\n`

fs.writeFileSync(file, text, 'utf8')
console.log('steps:', steps.length, 'scope props:', scopeUnion.size, 'main lines:', text.split('\n').length)
