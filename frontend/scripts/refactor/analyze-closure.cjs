// Reads src/store/core/useStore.js and reports which closure-level function consts are
// self-contained (no reference to a sibling let/const defined in the same create() callback).
// Usage: node scripts/refactor/analyze-closure.cjs [entry-file]
const espree = require('espree')
const walk = require('estraverse')
const fs = require('fs')

const file = require('path').resolve(process.cwd(), process.argv[2] || 'src/store/core/useStore.js')
const src = fs.readFileSync(file, 'utf8')
const ast = espree.parse(src, { ecmaVersion: 2024, sourceType: 'module', loc: true })

let fn = null
for (const n of ast.body) {
  if (n.type === 'ExportNamedDeclaration' && n.declaration && n.declaration.type === 'VariableDeclaration') {
    fn = n.declaration.declarations[0].init.arguments[0]
  }
}
const body = fn.body.body
const lets = []
const cfns = []
const cvals = []
for (const s of body) {
  if (s.type !== 'VariableDeclaration') continue
  for (const d of s.declarations) {
    if (d.id.type !== 'Identifier') continue
    if (s.kind === 'let') lets.push(d.id.name)
    else if (d.init && (d.init.type === 'ArrowFunctionExpression' || d.init.type === 'FunctionExpression')) cfns.push(d.id.name)
    else cvals.push(d.id.name)
  }
}
const lines = n => n.loc.end.line - n.loc.start.line + 1
function locals(node) {
  const s = new Set()
  walk.traverse(node, {
    VisitorKeys: walk.VisitorKeys,
    enter(n) {
      if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier') s.add(n.id.name)
      if (n.type === 'CatchClause' && n.param && n.param.type === 'Identifier') s.add(n.param.name)
      if (n.type === 'ArrowFunctionExpression' || n.type === 'FunctionExpression' || n.type === 'FunctionDeclaration') {
        for (const p of n.params) if (p.type === 'Identifier') s.add(p.name)
        if (n.id) s.add(n.id.name)
      }
    },
  })
  return s
}
function free(node) {
  const l = locals(node)
  const out = new Set()
  walk.traverse(node, {
    VisitorKeys: walk.VisitorKeys,
    enter(n) {
      if (n.type === 'Identifier' && !l.has(n.name)) out.add(n.name)
    },
  })
  return [...out]
}
const decl = {}
for (const s of body) if (s.type === 'VariableDeclaration') for (const d of s.declarations) if (d.id.type === 'Identifier') decl[d.id.name] = d

const closureNames = new Set([...lets, ...cfns, ...cvals])
const pure = []
const coupled = []
for (const name of cfns) {
  const deps = free(decl[name].init).filter(i => closureNames.has(i) && i !== name)
  ;(deps.length ? coupled : pure).push({ name, lines: lines(decl[name]), deps })
}
const sum = a => a.reduce((t, p) => t + p.lines, 0)
console.log('closure function consts:', cfns.length)
console.log('  with NO closure deps (safely hoistable):', pure.length, 'lines', sum(pure))
console.log('  coupled to closure:', coupled.length, 'lines', sum(coupled))
console.log('\n--- hoistable, largest first ---')
for (const p of [...pure].sort((a, b) => b.lines - a.lines)) console.log(String(p.lines).padStart(4), p.name)
console.log('\n--- coupled, with their closure deps ---')
for (const p of [...coupled].sort((a, b) => b.lines - a.lines)) console.log(String(p.lines).padStart(4), p.name.padEnd(18), p.deps.join(', ').slice(0, 110))
