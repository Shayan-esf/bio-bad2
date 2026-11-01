const fs = require('fs')
const path = require('path')
const { parse } = require('@babel/parser')

const ROOT = 'D:/code/new-sport 2/frontend'
const SRC = path.join(ROOT, 'src/domains/coaching/features/program-bank/CoachProgramBankSection.jsx')
const src = fs.readFileSync(SRC, 'utf8')
const lines = src.split('\n')

const TARGETS = [
  { name: 'BundlesTab', file: 'components/BundlesTab.jsx', marker: "activeSubTab === 'bundles' && (" },
  { name: 'WorkoutRoutinesTab', file: 'components/WorkoutRoutinesTab.jsx', marker: "activeSubTab === 'workouts' && (" },
  { name: 'NutritionPresetsTab', file: 'components/NutritionPresetsTab.jsx', marker: "activeSubTab === 'nutrition' && (" },
  { name: 'SupplementStacksTab', file: 'components/SupplementStacksTab.jsx', marker: "activeSubTab === 'supplements' && (" },
]

const ast = parse(src, { sourceType: 'module', plugins: ['jsx'] })

const importMap = {}
for (const n of ast.program.body) {
  if (n.type !== 'ImportDeclaration') continue
  const text = src.slice(n.start, n.end)
  for (const s of n.specifiers) importMap[s.local.name] = text
}

function idNamesInPattern(node, out) {
  if (!node) return
  if (node.type === 'Identifier') out.add(node.name)
  else if (node.type === 'ObjectPattern') node.properties.forEach(p => {
    if (p.type === 'RestElement') idNamesInPattern(p.argument, out)
    else idNamesInPattern(p.value, out)
  })
  else if (node.type === 'ArrayPattern') node.elements.forEach(e => idNamesInPattern(e, out))
  else if (node.type === 'AssignmentPattern') idNamesInPattern(node.left, out)
  else if (node.type === 'RestElement') idNamesInPattern(node.argument, out)
}

function walk(node, cb, parent = null, key = null) {
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node)) { node.forEach(n => walk(n, cb, parent, key)); return }
  if (typeof node.type !== 'string') return
  cb(node, parent, key)
  for (const k of Object.keys(node)) {
    if (['loc', 'start', 'end', 'extra', 'leadingComments', 'trailingComments', 'innerComments'].includes(k)) continue
    walk(node[k], cb, node, k)
  }
}

let comp = null
walk(ast, n => {
  if (!comp && n.type === 'FunctionDeclaration' && n.id && n.id.name === 'CoachProgramBankSection') comp = n
})
if (!comp) throw new Error('component not found')

const parentBindings = new Set(comp.params.map(p => p.left ? p.left.name : p.name).filter(Boolean))
;(function rec(n) {
  if (!n || typeof n !== 'object') return
  if (Array.isArray(n)) { n.forEach(rec); return }
  if (typeof n.type !== 'string') return
  if (n !== comp.body && /Function/.test(n.type)) {
    if (n.id && n.type === 'FunctionDeclaration') parentBindings.add(n.id.name)
    return
  }
  if (n.type === 'VariableDeclarator') idNamesInPattern(n.id, parentBindings)
  for (const k of Object.keys(n)) {
    if (['loc', 'start', 'end', 'extra', 'leadingComments', 'trailingComments', 'innerComments'].includes(k)) continue
    rec(n[k])
  }
})(comp.body)

function findJsxAtLine(startLine) {
  let best = null
  walk(comp.body, n => {
    if (n.type !== 'JSXElement') return
    const l0 = src.slice(0, n.start).split('\n').length
    if (l0 === startLine + 1) best = n
  })
  return best
}

const report = []
for (const t of TARGETS) {
  const idx = lines.findIndex(l => l.includes(t.marker))
  if (idx < 0) throw new Error('line missing ' + t.marker)
  const startLine = idx + 1
  const indent = lines[idx].match(/^\s*/)[0]
  let endLine = -1
  for (let i = idx + 1; i < lines.length; i++) {
    if (lines[i] === indent + ')}') { endLine = i + 1; break }
  }
  if (endLine < 0) throw new Error('end not found for ' + t.name)
  const jsxEl = findJsxAtLine(startLine)
  if (!jsxEl) throw new Error('jsx not found for ' + t.name + ' line ' + startLine)

  const locals = new Set()
  const refs = new Set()
  walk(jsxEl, (n, parent, key) => {
    if (n.type === 'VariableDeclarator') idNamesInPattern(n.id, locals)
    else if (n.type === 'FunctionDeclaration' && n.id) locals.add(n.id.name)
    else if (n.type === 'FunctionExpression' && n.id) locals.add(n.id.name)
    else if (n.type === 'ArrowFunctionExpression' || n.type === 'FunctionExpression' || n.type === 'FunctionDeclaration') {
      n.params.forEach(p => idNamesInPattern(p, locals))
    } else if (n.type === 'CatchClause') idNamesInPattern(n.param, locals)
    else if (n.type === 'Identifier') {
      if (parent && parent.type === 'MemberExpression' && key === 'property' && !parent.computed) return
      if (parent && (parent.type === 'ObjectProperty' || parent.type === 'ObjectMethod') && key === 'key' && !parent.computed) return
      if (parent && parent.type === 'JSXAttribute' && key === 'name') return
      refs.add(n.name)
    } else if (n.type === 'JSXIdentifier') {
      if (parent && parent.type === 'JSXAttribute' && key === 'name') return
      if (parent && parent.type === 'JSXMemberExpression' && key === 'property') return
      refs.add(n.name)
    }
  })

  const free = [...refs].filter(n => !locals.has(n) && (parentBindings.has(n) || importMap[n])).sort()
  report.push({ ...t, startLine, endLine, free, imports: free.filter(n => importMap[n]) })
}

fs.writeFileSync(
  'C:/Users/Shaya/AppData/Local/Temp/program-bank-plan.json',
  JSON.stringify(report.map(r => ({
    name: r.name, file: r.file, startLine: r.startLine, endLine: r.endLine, free: r.free, imports: r.imports,
  })), null, 2)
)
report.forEach(r => console.log(r.name, r.startLine, r.endLine, 'lines:', r.endLine - r.startLine + 1, '\n  ', r.free.join(', ')))
