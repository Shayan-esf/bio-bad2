const fs = require('fs')
const path = require('path')
const { parse } = require('@babel/parser')

const ROOT = 'D:/code/new-sport 2/frontend'
const BASE = path.join(ROOT, 'src/domains/coaching/features/profile')
const SRC = path.join(BASE, 'CoachProfileSections.jsx')
const src = fs.readFileSync(SRC, 'utf8')

const GROUPS = [
  { name: 'Section', file: 'sections/Section.jsx', decls: ['Section'] },
  { name: 'CoachProcessTimeline', file: 'sections/CoachProcessTimeline.jsx', decls: ['CoachProcessTimeline', 'PROCESS_STEPS'] },
  { name: 'CoachFaq', file: 'sections/CoachFaq.jsx', decls: ['CoachFaq', 'FAQS'] },
  { name: 'CoachHonorsShowcase', file: 'sections/CoachHonorsShowcase.jsx', decls: ['CoachHonorsShowcase'] },
  { name: 'getCoachSocialsList', file: 'sections/coach-socials.js', decls: ['getCoachSocialsList'] },
  { name: 'CoachSocialShowcase', file: 'sections/CoachSocialShowcase.jsx', decls: ['CoachSocialShowcase'] },
  { name: 'CoachTuitionMatrix', file: 'sections/CoachTuitionMatrix.jsx', decls: ['CoachTuitionMatrix'] },
  { name: 'CoachBioPadAdvantages', file: 'sections/CoachBioPadAdvantages.jsx', decls: ['CoachBioPadAdvantages'] },
  { name: 'BeforeAfterImageCompare', file: 'sections/BeforeAfterImageCompare.jsx', decls: ['BeforeAfterImageCompare'] },
  { name: 'CoachCaseStudiesModal', file: 'sections/CoachCaseStudiesModal.jsx', decls: ['CoachCaseStudiesModal'] },
  { name: 'CoachCaseStudiesCarousel', file: 'sections/CoachCaseStudiesCarousel.jsx', decls: ['CoachCaseStudiesCarousel'] },
]

const ast = parse(src, { sourceType: 'module', plugins: ['jsx'] })

const importStmtFor = {}
const topDecls = new Map() // name -> node
const declNodes = []
for (const n of ast.program.body) {
  if (n.type === 'ImportDeclaration') {
    const text = src.slice(n.start, n.end)
    for (const s of n.specifiers) importStmtFor[s.local.name] = text
    continue
  }
  if (n.type === 'ExportNamedDeclaration' && n.declaration) {
    const d = n.declaration
    if (d.type === 'FunctionDeclaration' && d.id) {
      topDecls.set(d.id.name, { node: d, span: [n.start, n.end] })
    } else if (d.type === 'VariableDeclaration') {
      for (const v of d.declarations) {
        if (v.id.type === 'Identifier') topDecls.set(v.id.name, { node: d, span: [n.start, n.end] })
      }
    }
    declNodes.push(n)
  } else if (n.type === 'VariableDeclaration') {
    for (const v of n.declarations) {
      if (v.id.type === 'Identifier') topDecls.set(v.id.name, { node: n, span: [n.start, n.end] })
    }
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

function freeRefs(nodes) {
  const locals = new Set()
  const refs = new Set()
  for (const n of nodes) {
    walk(n, (node, parent, key) => {
      if (node.type === 'VariableDeclarator') idNamesInPattern(node.id, locals)
      else if (node.type === 'FunctionDeclaration' && node.id) locals.add(node.id.name)
      else if (node.type === 'FunctionExpression' && node.id) locals.add(node.id.name)
      else if (node.type === 'ArrowFunctionExpression' || node.type === 'FunctionExpression' || node.type === 'FunctionDeclaration') {
        node.params.forEach(p => idNamesInPattern(p, locals))
      } else if (node.type === 'CatchClause') idNamesInPattern(node.param, locals)
      else if (node.type === 'Identifier') {
        if (parent && parent.type === 'MemberExpression' && key === 'property' && !parent.computed) return
        if (parent && (parent.type === 'ObjectProperty' || parent.type === 'ObjectMethod') && key === 'key' && !parent.computed) return
        if (parent && parent.type === 'JSXAttribute' && key === 'name') return
        refs.add(node.name)
      } else if (node.type === 'JSXIdentifier') {
        if (parent && parent.type === 'JSXAttribute' && key === 'name') return
        if (parent && parent.type === 'JSXMemberExpression' && key === 'property') return
        refs.add(node.name)
      }
    })
  }
  return { locals, refs }
}

const groupFile = {}
for (const g of GROUPS) for (const d of g.decls) groupFile[d] = g

fs.mkdirSync(path.join(BASE, 'sections'), { recursive: true })

const written = []
for (const g of GROUPS) {
  const span = g.decls
    .map(d => ({ name: d, ...topDecls.get(d) }))
    .sort((a, b) => a.span[0] - b.span[0])
  const nodes = span.map(s => s.node)

  // expand dependencies on unassigned top-level decls
  let changed = true
  const wanted = new Set(span.map(s => s.name))
  while (changed) {
    changed = false
    const cur = [...wanted].map(n => topDecls.get(n)?.node).filter(Boolean)
    const { refs } = freeRefs(cur)
    for (const r of refs) {
      if (wanted.has(r)) continue
      if (topDecls.has(r) && !groupFile[r]) { wanted.add(r); changed = true }
    }
  }

  const finalDecls = [...wanted].map(n => ({ name: n, ...topDecls.get(n) })).sort((a, b) => a.span[0] - b.span[0])
  const body = finalDecls.map(d => src.slice(d.span[0], d.span[1])).join('\n\n')

  const { refs } = freeRefs(finalDecls.map(d => d.node))
  const own = new Set(wanted)
  const importLines = new Set()
  const siblingLines = new Set()
  const missing = []
  for (const r of refs) {
    if (own.has(r)) continue
    if (importStmtFor[r]) { importLines.add(importStmtFor[r]); continue }
    const sibling = groupFile[r]
    if (sibling) {
      const p = './' + path.basename(sibling.file)
      siblingLines.add(`import { ${r} } from '${p}'`)
      continue
    }
    if (['Math', 'Number', 'String', 'Boolean', 'Object', 'Array', 'JSON', 'Date', 'parseInt', 'parseFloat', 'isNaN', 'Intl', 'console', 'window', 'document', 'setTimeout', 'clearTimeout', 'undefined', 'NaN', 'Infinity'].includes(r)) continue
    missing.push(r)
  }
  if (missing.length) console.log('WARN', g.name, 'unresolved:', missing.join(', '))

  const content = [...importLines, ...siblingLines]
  const out = (content.length ? content.join('\n') + '\n\n' : '') + body + '\n'
  fs.writeFileSync(path.join(BASE, g.file), out)
  written.push(g)
}

// rewrite entry as re-export barrel
const barrel = written.map(g => `export { ${g.name} } from './${g.file.replace(/\\\\/g, '/')}'`).join('\n') + '\n'
fs.writeFileSync(SRC, barrel)
console.log('barrel lines:', barrel.split('\n').length)
written.forEach(g => console.log(g.name, '->', g.file))
