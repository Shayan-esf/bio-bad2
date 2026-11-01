// Splits src/views/coaching/hooks/useCoachTrainees.js: the ~35 handler closures move into
// two sibling hook modules that take one shared scope object; the wiring (state, effects,
// loaders, memo selectors and the returned object) stays in the hook.
// Re-runnable: expects the original file, fails loudly otherwise.
const fs = require('fs')
const path = require('path')
const espree = require('espree')
const { collect } = require('./scan-refs.cjs')

const root = process.cwd()
const dir = path.join(root, 'src/views/coaching/hooks')
const file = path.join(dir, 'useCoachTrainees.js')
const src = fs.readFileSync(file, 'utf8')
if (!/export function useCoachTrainees\(\) \{/.test(src)) {
  console.error('useCoachTrainees.js is not the original; restore it first')
  process.exit(1)
}

const ast = espree.parse(src, { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true }, loc: true })
const fn = ast.body.find(n => n.type === 'ExportNamedDeclaration' && n.declaration.id?.name === 'useCoachTrainees').declaration

const addPattern = (p, out) => {
  if (!p) return
  if (p.type === 'Identifier') out.add(p.name)
  else if (p.type === 'AssignmentPattern') addPattern(p.left, out)
  else if (p.type === 'RestElement') addPattern(p.argument, out)
  else if (p.type === 'ArrayPattern') for (const e of p.elements) addPattern(e, out)
  else if (p.type === 'ObjectPattern') for (const prop of p.properties) addPattern(prop.type === 'RestElement' ? prop : prop.value, out)
}
const parentBindings = new Set()
for (const st of fn.body.body) if (st.type === 'VariableDeclaration') for (const d of st.declarations) addPattern(d.id, parentBindings)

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

const dedent = text => {
  const rows = text.split('\n')
  const widths = rows.filter(l => l.trim()).map(l => l.match(/^ */)[0].length)
  const cut = widths.length ? Math.min(...widths) : 0
  return rows.map(l => l.slice(cut)).join('\n')
}
const indent = text => text.split('\n').map(l => (l.trim() ? '  ' + l : l)).join('\n')

// ---- the handler statements, split on the line where plan composition starts
const STAY = new Set(['fetchPendingCount', 'loadApprovedTrainees'])
const handlers = fn.body.body.filter(st => {
  if (st.type !== 'VariableDeclaration') return false
  const d = st.declarations[0]
  return d.init?.type === 'ArrowFunctionExpression' && !STAY.has(d.id.name)
})
if (handlers.length !== 33) throw new Error('expected 33 handler statements, found ' + handlers.length)
const line = st => src.slice(0, st.start).split('\n').length
const splitAt = handlers.findIndex(st => st.declarations[0].id.name === 'handleOpenAddExercise')
if (splitAt < 0) throw new Error('handleOpenAddExercise not found')
const groups = [
  { name: 'trainee-actions.js', fnName: 'useTraineeActionHandlers', members: handlers.slice(0, splitAt) },
  { name: 'plan-actions.js', fnName: 'usePlanCompositionHandlers', members: handlers.slice(splitAt) },
]

const scopeKeys = new Set()
for (const g of groups) {
  const own = new Set(g.members.map(st => st.declarations[0].id.name))
  const refs = new Set()
  for (const st of g.members) for (const r of collect(src.slice(st.start, st.end))) refs.add(r)
  const scope = [...refs].filter(r => parentBindings.has(r) && !own.has(r)).sort()
  scope.forEach(k => scopeKeys.add(k))
  const imports = [...refs].filter(r => importSource.has(r) && !own.has(r)).sort().map(n => [n, importSource.get(n)])
  const body = g.members.map(st => src.slice(st.start, st.end)).join('\n\n')
  const out =
    emitImports(imports) + '\n\n' +
    `export function ${g.fnName}(scope) {\n` +
    `  const { ${scope.join(', ')} } = scope\n\n` +
    indent(dedent(body)) + '\n\n' +
    `  return { ${[...own].sort().join(', ')} }\n}\n`
  fs.writeFileSync(path.join(dir, g.name), out, 'utf8')
  g.own = [...own].sort()
}

// ---- rewrite the hook: one scope object + two calls in place of the handler block
let text = src
const first = handlers[0]
const last = handlers[handlers.length - 1]
let from = first.start
while (text[from - 1] === ' ') from--
let to = last.end
while (text[to] === '\n' || text[to] === '\r') to++
const calls =
  '  const handlerScope = { ' + [...scopeKeys].sort().join(', ') + ' }\n\n' +
  groups.map(g => `  const { ${g.own.join(', ')} } = ${g.fnName}(handlerScope)`).join('\n')
text = text.slice(0, from) + calls + '\n\n' + text.slice(to)

const firstImport = src.split('\n')[0]
const newImports = groups.map(g => `import { ${g.fnName} } from './${g.name.replace('.js', '')}.js'`)
text = text.replace(firstImport, [firstImport, ...newImports].join('\n'))

fs.writeFileSync(file, text, 'utf8')
console.log('scope keys:', scopeKeys.size, '| groups:', groups.map(g => g.members.length + ' -> ' + g.name).join(', '), '| hook lines:', text.split('\n').length)
