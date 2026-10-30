// Lift one top-level declaration out of a file into its own module, verbatim.
//
// The new module gets exactly the imports the moved code uses (copied from the host header, so
// relative paths stay relative to the same folder). The host keeps a single import of it. Names
// the moved code took from the host itself are reported, not guessed at: a module-level `let`
// shared by both halves has to be decided by hand.
//
//   node scripts/refactor/extract-decl.mjs --file=src/a/Big.jsx --name=Widget --out=src/a/Widget.jsx [--dry-run]
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from '@babel/parser'

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
const args = process.argv.slice(2)
const arg = k => args.find(a => a.startsWith(`--${k}=`))?.slice(k.length + 3)
const DRY = args.includes('--dry-run')
const FILE = arg('file'), NAME = arg('name'), OUT = arg('out')
if (!FILE || !NAME || !OUT) { console.error('usage: --file= --name= --out= [--dry-run]'); process.exit(2) }

const read = rel => readFileSync(path.join(ROOT, rel), 'utf8')
const src = read(FILE)
const ast = parse(src, { sourceType: 'module', plugins: ['jsx'] })
const body = ast.program.body

const SKIP = new Set(['loc', 'start', 'end', 'leadingComments', 'trailingComments', 'innerComments', 'extra'])
function idsIn(node, out = new Set()) {
  if (!node || typeof node !== 'object') return out
  if (Array.isArray(node)) { for (const n of node) idsIn(n, out); return out }
  if (typeof node.type !== 'string') return out
  if (node.type === 'Identifier') { out.add(node.name); return out }
  if (node.type === 'JSXOpeningElement') {
    let root = node.name
    while (root && root.type === 'JSXMemberExpression') root = root.object
    if (root?.type === 'JSXIdentifier') out.add(root.name)
  }
  for (const key of Object.keys(node)) {
    if (SKIP.has(key)) continue
    if (key === 'property' && !node.computed && /^(?:Optional)?MemberExpression$/.test(node.type)) continue
    if (key === 'key' && !node.computed && !node.shorthand && /^(?:Object|Class)(?:Property|Method)$/.test(node.type)) continue
    if (node[key] && typeof node[key] === 'object') idsIn(node[key], out)
  }
  return out
}

const declOf = n => {
  if (n.type === 'ExportNamedDeclaration' && n.declaration) return n.declaration
  if (n.type === 'ExportDefaultDeclaration') return n.declaration
  return n
}
const nameOf = n => {
  const d = declOf(n)
  if (d.type === 'FunctionDeclaration' || d.type === 'ClassDeclaration') return d.id?.name
  if (d.type === 'VariableDeclaration' && d.declarations.length === 1 && d.declarations[0].id.type === 'Identifier') return d.declarations[0].id.name
  return null
}

const target = body.find(n => n.type !== 'ImportDeclaration' && nameOf(n) === NAME)
if (!target) { console.error(`no top-level declaration named ${NAME} in ${FILE}`); process.exit(1) }
const isDefault = target.type === 'ExportDefaultDeclaration'

const used = idsIn(target)
const bySource = new Map()
for (const n of body) {
  if (n.type !== 'ImportDeclaration') continue
  if (!n.specifiers.some(s => used.has(s.local.name))) continue
  bySource.set(n.source.value, n)
}

// Declarations the moved code still needs from its old home: report, never invent.
const declaredHere = new Map()
for (const n of body) {
  if (n.type === 'ImportDeclaration') continue
  const nm = nameOf(n)
  if (nm && nm !== NAME) declaredHere.set(nm, n)
}
const fromHost = [...used].filter(n => declaredHere.has(n)).sort()

let imports = []
for (const [spec, n] of bySource) {
  const def = n.specifiers.find(s => s.type === 'ImportDefaultSpecifier')
  const ns = n.specifiers.find(s => s.type === 'ImportNamespaceSpecifier')
  const named = n.specifiers.filter(s => s.type === 'ImportSpecifier' && used.has(s.local.name))
  const namedText = named.length ? '{ ' + named.map(s => (s.imported.name === s.local.name ? s.imported.name : `${s.imported.name} as ${s.local.name}`)).join(', ') + ' }' : ''
  const binding = ns ? `* as ${ns.local.name}` : [def?.local.name, namedText].filter(Boolean).join(', ')
  imports.push(`import ${binding} from '${spec}'`)
}
imports = imports.sort()

const text = src.slice(target.start, target.end)
const exportText = isDefault
  ? text.replace(/^export\s+default\s+/, 'export default ')
  : /^export\b/.test(text) ? text : 'export ' + text

const moduleText = imports.join('\n') + '\n\n' + exportText + '\n'
const hostImport = isDefault
  ? `import ${NAME} from './${path.posix.basename(OUT)}'`
  : `import { ${NAME} } from './${path.posix.basename(OUT)}'`

if (DRY) {
  console.log('--- module', OUT, '---')
  console.log(moduleText.slice(0, 2000))
  console.log('--- imports:', imports.length, ' host import:', hostImport)
  console.log('--- needs from host:', fromHost.join(', ') || '(none)')
  process.exit(0)
}

writeFileSync(path.join(ROOT, OUT), moduleText)
const before = src.slice(0, target.start)
const after = src.slice(target.end)
const lastImport = body.filter(n => n.type === 'ImportDeclaration').at(-1)
writeFileSync(path.join(ROOT, FILE), before + after.replace(/^\n+/, '\n'))
// Append the host import right after the last existing import line.
const host = read(FILE)
const anchor = src.slice(0, lastImport.end)
writeFileSync(path.join(ROOT, FILE), host.replace(anchor, anchor + '\n' + hostImport))
console.log(`moved ${NAME} (${text.split('\n').length} lines) to ${OUT}; ${imports.length} imports copied`)
if (fromHost.length) console.log('still needed from the old file (wire by hand):', fromHost.join(', '))
