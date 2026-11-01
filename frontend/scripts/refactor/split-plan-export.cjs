// Splits src/domains/plan/components/PlanExportModal.jsx into components/plan-export/*
// (constants + control bar + config panel + document section renderers).
// Re-runnable: expects the original modal file (fails loudly otherwise).
const fs = require('fs')
const path = require('path')
const espree = require('espree')
const { collect } = require('./scan-refs.cjs')

const root = process.cwd()
const file = path.join(root, 'src/domains/plan/components/PlanExportModal.jsx')
const src = fs.readFileSync(file, 'utf8')
if (!/export default function PlanExportModal\(/.test(src) || !src.includes('const THEME_PALETTES = {')) {
  console.error('PlanExportModal.jsx is not the original; restore it first')
  process.exit(1)
}
const lines = src.split(/\r?\n/)
const EOL = src.includes('\r\n') ? '\r\n' : '\n'
const toLF = t => t.replace(/\r\n/g, '\n')
const L = (a, b) => lines.slice(a - 1, b).join('\n')
const findLine = needle => {
  const i = lines.findIndex(l => l.includes(needle))
  if (i < 0) throw new Error('missing ' + needle)
  return i + 1
}

const outDir = path.join(root, 'src/domains/plan/components/plan-export')
fs.mkdirSync(outDir, { recursive: true })

const ast = espree.parse(src, { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true }, loc: true })

// ---- module-level imports of the original (local name -> source)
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

// ---- 1. constants module (lines from resolveExerciseMedia through WEEKDAY_NAMES)
const constsStart = findLine('function resolveExerciseMedia(ex) {')
const constsEnd = findLine("const WEEKDAY_NAMES = [")
const constsBody = L(constsStart, constsEnd)
  .replace('function resolveExerciseMedia(', 'export function resolveExerciseMedia(')
  .replace('const THEME_PALETTES = {', 'export const THEME_PALETTES = {')
  .replace('const MEAL_LABELS = {', 'export const MEAL_LABELS = {')
  .replace('const MEAL_TIME_HINTS = {', 'export const MEAL_TIME_HINTS = {')
  .replace('const WEEKDAY_NAMES = [', 'export const WEEKDAY_NAMES = [')

const moved = new Map()
;['resolveExerciseMedia', 'THEME_PALETTES', 'MEAL_LABELS', 'MEAL_TIME_HINTS', 'WEEKDAY_NAMES'].forEach(n => moved.set(n, './constants.js'))
function refsOf(code) {
  return collect(code)
}

const constRefs = [...refsOf(constsBody)].filter(n => importSource.has(n))
fs.writeFileSync(path.join(outDir, 'constants.js'), toLF(emitImports(constRefs.map(n => [n, importSource.get(n)])) + '\n\n' + constsBody + '\n'), 'utf8')

// ---- component bindings (params + body-level declarations)
const comp = ast.body.find(n => n.type === 'ExportDefaultDeclaration' && n.declaration?.id?.name === 'PlanExportModal')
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

// ---- index parent nodes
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

// nodes by their starting line, only JSX elements / expression containers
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

const findBlock = comment => {
  const cl = findLine(comment)
  for (let ln = cl + 1; ln <= cl + 3; ln++) {
    const cands = (byLine.get(ln) || []).filter(n => n.type === 'JSXElement' || n.type === 'JSXExpressionContainer')
    if (cands.length) {
      const node = cands.sort((a, b) => b.end - b.start - (a.end - a.start))[0]
      return { commentLine: cl, node }
    }
  }
  throw new Error('no JSX block after ' + comment)
}

// ---- sections
const spec = [
  ['Modal Top Control Bar (Non-printable)', 'control-bar.jsx', 'renderControlBar', 'ui'],
  ['Customization & Settings Panel (Expandable, Non-printable)', 'config-panel.jsx', 'renderConfigPanel', 'ui'],
  ['1. Official Club & Coach Letterhead', 'letterhead.jsx', 'renderLetterhead', 'doc'],
  ['2. Trainee Demographics & Biometrics Strip', 'letterhead.jsx', 'renderDemographics', 'doc'],
  ['3. Workout Routines & Muscle Volume Section', 'workouts.jsx', 'renderWorkouts', 'doc'],
  ['4. Nutrition & Meal Breakdown Section', 'nutrition.jsx', 'renderNutrition', 'doc'],
  ['5. Supplements Prescription Table', 'nutrition.jsx', 'renderSupplements', 'doc'],
  ['6. Medical Safety Advice & Coach Signature / Official Stamp', 'signature.jsx', 'renderSignature', 'doc'],
  ['Document Footer', 'signature.jsx', 'renderFooter', 'doc'],
]

const dedent = text => {
  const rows = text.split('\n')
  const widths = rows.filter(l => l.trim()).map(l => l.match(/^ */)[0].length)
  const cut = widths.length ? Math.min(...widths) : 0
  return rows.map(l => l.slice(cut)).join('\n')
}
const indent = text => text.split('\n').map(l => (l.trim() ? '    ' + l : l)).join('\n')

const sections = spec.map(([comment, fileName, fnName, group]) => {
  const { commentLine, node } = findBlock(comment)
  let cond = null
  let jsxNode = node
  if (node.type === 'JSXExpressionContainer' && node.expression.type === 'LogicalExpression' && node.expression.right.type === 'JSXElement') {
    cond = src.slice(node.expression.left.start, node.expression.left.end)
    jsxNode = node.expression.right
  } else if (node.type === 'JSXExpressionContainer' && node.expression.type === 'JSXElement') {
    jsxNode = node.expression
  }
  const jsxText = src.slice(jsxNode.start, jsxNode.end)
  return { comment, commentLine, fileName, fnName, group, container: node, cond, jsxText }
})

const byFile = new Map()
const scopeUnion = { ui: new Set(), doc: new Set() }
for (const s of sections) {
  const refs = [...refsOf(s.jsxText)]
  const props = refs.filter(r => parentBindings.has(r)).sort()
  props.forEach(r => scopeUnion[s.group].add(r))
  if (!byFile.has(s.fileName)) byFile.set(s.fileName, { allRefs: new Set(), parts: [] })
  const agg = byFile.get(s.fileName)
  refs.forEach(r => agg.allRefs.add(r))
  agg.parts.push(`export function ${s.fnName}({ ${props.join(', ')} }) {\n  return (\n${indent(dedent(s.jsxText))}\n  )\n}`)
}
for (const [name, agg] of byFile) {
  const imports = []
  for (const n of [...agg.allRefs].sort()) {
    if (importSource.has(n)) imports.push([n, importSource.get(n)])
    else if (moved.has(n)) imports.push([n, { source: './constants.js', kind: 'named' }])
  }
  fs.writeFileSync(path.join(outDir, name), toLF(emitImports(imports) + '\n\n' + agg.parts.join('\n\n') + '\n'), 'utf8')
}

// ---- rewrite the modal
let text = src
const sites = sections.map(s => {
  let callSrc = `${s.fnName}(${s.group === 'ui' ? 'uiScope' : 'docScope'})`
  if (s.cond) callSrc = `${s.cond} && ${callSrc}`
  return { start: s.container.start, end: s.container.end, text: s.cond ? `{${callSrc}}` : `{${callSrc}}` }
}).sort((a, b) => b.start - a.start)
for (const r of sites) text = text.slice(0, r.start) + r.text + text.slice(r.end)

// drop the constants block (by AST offsets, so CRLF stays intact)
const constNodes = ast.body.filter(n => n.loc.start.line >= constsStart && n.loc.end.line <= constsEnd)
if (!constNodes.length) throw new Error('constants nodes not found')
const dropFrom = constNodes[0].start
const dropTo = constNodes[constNodes.length - 1].end
let cut = dropTo
while (text[cut] === '\n' || text[cut] === '\r') cut++
text = text.slice(0, dropFrom) + text.slice(cut)

// imports for the new modules
const firstImport = "import { useState, useRef, useMemo, useEffect } from 'react'"
if (!text.includes(firstImport)) throw new Error('react import missing')
const newImports = [...byFile.keys()].sort().map(name => {
  const fns = sections.filter(s => s.fileName === name).map(s => s.fnName)
  return `import { ${fns.join(', ')} } from './plan-export/${name}'`
}).join('\n')
text = text.replace(firstImport, [firstImport, "import { resolveExerciseMedia, THEME_PALETTES, MEAL_LABELS, MEAL_TIME_HINTS, WEEKDAY_NAMES } from './plan-export/constants.js'", newImports].join(EOL))

// scope objects before the component return
const compAt = text.indexOf('export default function PlanExportModal(')
const m = /\r?\n  return \(\r?\n/.exec(text.slice(compAt))
if (compAt < 0 || !m) throw new Error('component return not found')
const retAt = compAt + m.index
const scopes =
  `${EOL}${EOL}  const uiScope = { ${[...scopeUnion.ui].sort().join(', ')} }` +
  `${EOL}  const docScope = { ${[...scopeUnion.doc].sort().join(', ')} }`
text = text.slice(0, retAt) + scopes + text.slice(retAt)

fs.writeFileSync(file, text, 'utf8')
console.log('sections:', sections.length, 'ui scope:', scopeUnion.ui.size, 'doc scope:', scopeUnion.doc.size, 'main lines:', text.split('\n').length)
