const fs = require('fs')
const path = require('path')
const { parse } = require('@babel/parser')

const ROOT = 'D:/code/new-sport 2/frontend'
const SRC = path.join(ROOT, 'src/domains/coaching/features/profile/CoachProfileSettingsModal.jsx')
const src = fs.readFileSync(SRC, 'utf8')
const lines = src.split('\n')

const TARGETS = [
  { name: 'CoachPackagesTab', file: 'components/CoachPackagesTab.jsx', marker: "activeTab === 'packages' && (", line: 651 },
  { name: 'CoachHonorsTab', file: 'components/CoachHonorsTab.jsx', marker: "activeTab === 'honors' && (", line: 970 },
  { name: 'CoachCaseStudiesTab', file: 'components/CoachCaseStudiesTab.jsx', marker: "activeTab === 'case-studies' && (", line: 1160 },
  { name: 'CoachSubscriptionsTab', file: 'components/CoachSubscriptionsTab.jsx', marker: "activeTab === 'history' && (", line: 1458 },
  { name: 'CoachProfileInfoTab', file: 'components/CoachProfileInfoTab.jsx', marker: "activeTab === 'profile' && (", line: 1593 },
  { name: 'CoachSocialTab', file: 'components/CoachSocialTab.jsx', marker: "activeTab === 'socials' && (", line: 1830 },
]

const ast = parse(src, { sourceType: 'module', plugins: ['jsx'] })

// import map: local name -> import declaration text
const importMap = {}
const extraImports = new Map()
for (const n of ast.program.body) {
  if (n.type !== 'ImportDeclaration') continue
  const text = src.slice(n.start, n.end)
  for (const s of n.specifiers) {
    importMap[s.local.name] = text
    extraImports.set(text, true)
  }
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

// find component function
let comp = null
walk(ast, n => {
  if (!comp && n.type === 'FunctionDeclaration' && n.id && n.id.name === 'CoachProfileSettingsModal') comp = n
})
if (!comp) throw new Error('component not found')

// component-scope declarations (do not descend into nested functions)
const parentBindings = new Set(comp.params.map(p => p.left ? p.left.name : p.name).filter(Boolean))
function collectScope(node) {
  walk(node, (n, parent, key) => {
    if (n === node) return
    if (n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression') {
      return 'skip'
    }
    if (n.type === 'VariableDeclarator') idNamesInPattern(n.id, parentBindings)
  })
  // manual traversal to honor skip
  ;(function rec(n) {
    if (!n || typeof n !== 'object') return
    if (Array.isArray(n)) { n.forEach(rec); return }
    if (typeof n.type !== 'string') return
    if (n !== node && /Function/.test(n.type)) {
      if (n.id && n.type === 'FunctionDeclaration') parentBindings.add(n.id.name)
      return
    }
    if (n.type === 'VariableDeclarator') idNamesInPattern(n.id, parentBindings)
    for (const k of Object.keys(n)) {
      if (['loc', 'start', 'end', 'extra', 'leadingComments', 'trailingComments', 'innerComments'].includes(k)) continue
      rec(n[k])
    }
  })(node)
}
collectScope(comp.body)

// locate the JSX element starting on target line
function findJsxAtLine(startLine, endLine) {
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
  if (!src.includes(t.marker)) throw new Error('marker missing: ' + t.marker)
  const idx = lines.findIndex(l => l.includes(t.marker))
  if (idx < 0) throw new Error('line missing ' + t.marker)
  const startLine = idx + 1 // 1-based
  // find closing ')}' line at same indent
  const indent = lines[idx].match(/^\s*/)[0]
  let endLine = -1
  for (let i = idx + 1; i < lines.length; i++) {
    if (lines[i] === indent + ')}') { endLine = i + 1; break }
  }
  if (endLine < 0) throw new Error('end not found for ' + t.name)
  const jsxEl = findJsxAtLine(startLine, endLine)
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

  const imported = new Set(Object.keys(importMap)); imported.add('PRODUCT_CATEGORIES');
  const free = [...refs].filter(n => !locals.has(n) && (parentBindings.has(n) || imported.has(n))).sort()
  const jsxText = lines.slice(startLine, endLine - 1).join('\n')
  report.push({ ...t, startLine, endLine, jsxText, free })
}

fs.writeFileSync('C:/Users/Shaya/AppData/Local/Temp/coach-profile-plan.json', JSON.stringify(report.map(r => ({
  name: r.name, file: r.file, startLine: r.startLine, endLine: r.endLine, free: r.free, imports: r.free.filter(n=>importMap[n]||n==='PRODUCT_CATEGORIES')
})), null, 2))
report.forEach(r => console.log(r.name, r.startLine, r.endLine, 'lines:', r.endLine - r.startLine + 1, '\n  ', r.free.join(', ')))
