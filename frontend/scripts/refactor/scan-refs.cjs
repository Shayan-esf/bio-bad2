// Collects free identifier references in a JS/JSX snippet: imported-style names that
// the snippet reads but does not bind itself. Used by the sheet splitters.
const espree = require('espree')

const SKIP_PARENT = new Set(['MemberExpression', 'Property', 'MethodDefinition', 'PropertyDefinition', 'JSXAttribute', 'LabeledStatement', 'BreakStatement', 'ContinueStatement'])

function walk(node, fn, parent) {
  if (!node || typeof node.type !== 'string') return
  fn(node, parent)
  for (const k of Object.keys(node)) {
    if (k === 'parent') continue
    const v = node[k]
    if (Array.isArray(v)) {
      for (const c of v) if (c && typeof c.type === 'string') walk(c, fn, node)
    } else if (v && typeof v.type === 'string') {
      walk(v, fn, node)
    }
  }
}

function patternNames(p, out) {
  if (!p) return
  if (p.type === 'Identifier') out.add(p.name)
  else if (p.type === 'RestElement') patternNames(p.argument, out)
  else if (p.type === 'AssignmentPattern') patternNames(p.left, out)
  else if (p.type === 'ArrayPattern') for (const e of p.elements) patternNames(e, out)
  else if (p.type === 'ObjectPattern') for (const prop of p.properties) patternNames(prop.type === 'RestElement' ? prop : prop.value, out)
}

function isSkipped(node, parent) {
  if (!parent) return false
  if (parent.type === 'MemberExpression' && parent.property === node && !parent.computed) return true
  if (parent.type === 'Property' && parent.key === node && !parent.computed && !parent.shorthand) return true
  if ((parent.type === 'MethodDefinition' || parent.type === 'PropertyDefinition') && parent.key === node && !parent.computed) return true
  if (parent.type === 'JSXAttribute' && parent.name === node) return true
  if ((parent.type === 'LabeledStatement' || parent.type === 'BreakStatement' || parent.type === 'ContinueStatement') && parent.label === node) return true
  if (parent.type === 'ImportSpecifier' || parent.type === 'ImportDefaultSpecifier' || parent.type === 'ImportNamespaceSpecifier') return true
  return false
}

function collect(code) {
  const ast = espree.parse(code, { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true } })
  const bound = new Set()
  const refs = new Set()
  walk(ast, (node, parent) => {
    if (node.type === 'VariableDeclarator') patternNames(node.id, bound)
    else if (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression') {
      if (node.id) bound.add(node.id.name)
      for (const p of node.params) patternNames(p, bound)
    } else if (node.type === 'CatchClause') patternNames(node.param, bound)
    else if (node.type === 'ClassDeclaration' && node.id) bound.add(node.id.name)
    else if (node.type === 'JSXIdentifier') {
      const intrinsic = /^[a-z]/.test(node.name)
      if (!intrinsic && parent && (parent.type === 'JSXOpeningElement' || parent.type === 'JSXClosingElement')) refs.add(node.name)
      else if (parent && parent.type === 'JSXMemberExpression' && parent.object === node) refs.add(node.name)
    }
    else if (node.type === 'Identifier' && !isSkipped(node, parent)) refs.add(node.name)
  })
  for (const b of bound) refs.delete(b)
  for (const g of ['undefined', 'NaN', 'Infinity', 'arguments', 'console', 'Math', 'Number', 'String', 'Boolean', 'Array', 'Object', 'JSON', 'Date', 'Set', 'Map', 'Promise', 'window', 'document', 'navigator', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'URL', 'File', 'Blob', 'fetch', 'localStorage', 'Error', 'TypeError', 'RangeError', 'Symbol', 'BigInt', 'RegExp', 'structuredClone']) refs.delete(g)
  return refs
}

module.exports = { collect }
