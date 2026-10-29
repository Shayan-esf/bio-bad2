// Split one cluster of top-level declarations out of a monolith, verbatim.
//
// The host keeps the declarations it still needs, imports the moved ones back by name, and
// re-exports the public ones so every existing importer keeps working during the transition.
// The new module carries only the imports its own code uses; anything it referenced from the
// host (the shared primitives) comes back through the host path in the config.
//
//   node scripts/refactor/split-sheets.mjs --config=scripts/refactor/maps/p4a-weight.json [--dry-run]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import path from 'node:path'
import { parse } from '@babel/parser'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
const args = process.argv.slice(2)
const cfgArg = args.find(a => a.startsWith('--config='))
const DRY = args.includes('--dry-run')
if (!cfgArg) { console.error('usage: --config=<json> [--dry-run]'); process.exit(2) }
const cfg = JSON.parse(readFileSync(path.join(ROOT, cfgArg.slice('--config='.length)), 'utf8'))
const HOST = cfg.host
const MEMBERS = new Set(cfg.members)
const HOST_IMPORT = cfg.hostImport

const read = rel => readFileSync(path.join(ROOT, rel), 'utf8')
const src = read(HOST)
const ast = parse(src, { sourceType: 'module', plugins: ['jsx'] })

// Identifier names referenced by a node, read off the AST. A text scan is not usable here:
// JSX prose carries apostrophes and quotes that pair up, and a regex that strips them eats the
// code in between (it silently dropped `isWarmupRow` and `glyphOf`).
const SKIP = new Set(['loc', 'start', 'end', 'leadingComments', 'trailingComments', 'innerComments', 'extra'])
const isStaticMember = (node, key) =>
  key === 'property' && !node.computed && (node.type === 'MemberExpression' || node.type === 'OptionalMemberExpression')
const isStaticKey = (node, key) =>
  key === 'key' && !node.computed && !node.shorthand && /^(?:Object|Class)(?:Property|Method)$/.test(node.type)
function idsIn(node, out = new Set()) {
  if (!node || typeof node !== 'object') return out
  if (Array.isArray(node)) { for (const n of node) idsIn(n, out); return out }
  if (typeof node.type !== 'string') return out
  if (node.type === 'Identifier') { out.add(node.name); return out }
  // `<WeightInput … />` names a component through a JSXIdentifier, never an Identifier.
  if (node.type === 'JSXOpeningElement') {
    let root = node.name
    while (root && root.type === 'JSXMemberExpression') root = root.object
    if (root?.type === 'JSXIdentifier') out.add(root.name)
  }
  for (const key of Object.keys(node)) {
    if (SKIP.has(key) || isStaticMember(node, key) || isStaticKey(node, key)) continue
    const value = node[key]
    if (value && typeof value === 'object') idsIn(value, out)
  }
  return out
}

const body = ast.program.body
const nodes = []   // { node, declared: [names], exported, text }
for (const node of body) {
  if (node.type === 'ImportDeclaration') continue
  let target = node
  let exported = false
  if (node.type === 'ExportNamedDeclaration' && node.declaration) { target = node.declaration; exported = true }
  else if (node.type === 'ExportDefaultDeclaration') { target = node.declaration; exported = true }
  else if (node.type === 'ExportNamedDeclaration') continue
  let declared = []
  if (target.type === 'FunctionDeclaration' && target.id) declared = [target.id.name]
  else if (target.type === 'VariableDeclaration') {
    for (const d of target.declarations) if (d.id.type === 'Identifier') declared = [...declared, d.id.name]
  }
  if (!declared.length) continue
  nodes.push({ node, target, declared, exported })
}

const isMember = n => n.declared.every(x => MEMBERS.has(x))
const unmovable = nodes.filter(n => n.declared.some(x => MEMBERS.has(x)) && !isMember(n)).map(n => n.declared.join(', '))
if (unmovable.length) { console.error('mixed declaration, refusing to split: ' + unmovable.join('; ')); process.exit(1) }

const moved = nodes.filter(isMember)
const kept = nodes.filter(n => !isMember(n))
if (!moved.length) { console.error('no declaration named ' + [...MEMBERS].join(', ')); process.exit(1) }

// A leading comment that sits directly above the declaration travels with it.
const startOf = n => {
  const c = n.node.leadingComments?.[0]
  if (!c) return n.node.start
  const between = src.slice(c.end, n.node.start)
  return between.trim() === '' && between.split('\n').length <= 3 ? c.start : n.node.start
}

const exportedNames = moved.filter(n => n.exported).flatMap(n => n.declared)
const allMoved = moved.flatMap(n => n.declared)
const movedText = moved.map(n => {
  const text = src.slice(startOf(n), n.node.end)
  if (n.exported) return text
  const head = n.node.type === 'ExportNamedDeclaration' ? n.target : n.node
  const prefix = src.slice(n.node.start, head.start)
  return `export ${prefix}${src.slice(head.start, n.node.end)}`
}).join('\n\n')

// Imports the moved code needs, copied from the host header (relative paths become aliases).
const movedIds = new Set()
for (const n of moved) idsIn(n.node, movedIds)
const importLines = []
for (const node of body) {
  if (node.type !== 'ImportDeclaration') continue
  const used = node.specifiers.filter(s => movedIds.has(s.local.name))
  if (!used.length) continue
  let spec = node.source.value
  if (spec.startsWith('./lib/')) spec = '@app/lib/' + spec.slice('./lib/'.length)
  else if (spec.startsWith('.')) { console.error(`relative import ${spec} needs a manual alias`); process.exit(1) }
  const def = used.find(s => s.type === 'ImportDefaultSpecifier')
  const ns = used.find(s => s.type === 'ImportNamespaceSpecifier')
  const named = used.filter(s => s.type === 'ImportSpecifier')
  const namedText = named.length
    ? '{ ' + named.map(s => (s.imported.name === s.local.name ? s.imported.name : `${s.imported.name} as ${s.local.name}`)).join(', ') + ' }'
    : ''
  const binding = ns ? `* as ${ns.local.name}` : [def?.local.name, namedText].filter(Boolean).join(', ')
  importLines.push(`import ${binding} from '${spec}'`)
}

// Top-level declarations the moved code still uses from the host (the shared primitives).
// The store accessors are re-declared here rather than imported: they are one-liners on the
// store, and going back through the host for them would close a module cycle for no gain.
const ACCESSORS = {
  S: 'const S = () => useStore.getState().S',
  update: 'const update = (...a) => useStore.getState().update(...a)',
  ui: 'const ui = () => useUI.getState()',
  toast: 'const toast = m => ui().toast(m)',
  snd: 'const snd = () => S().sound',
}
const movedSet = new Set(allMoved)
const hostRefs = [...movedIds].filter(n => !movedSet.has(n) && kept.some(k => k.declared.includes(n)))
const accessors = hostRefs.filter(n => ACCESSORS[n]).sort((a, b) => 'S update ui toast snd'.split(' ').indexOf(a) - 'S update ui toast snd'.split(' ').indexOf(b))
const fromHost = hostRefs.filter(n => !ACCESSORS[n]).sort()
if (fromHost.length) importLines.push(`import { ${fromHost.join(', ')} } from '${HOST_IMPORT}'`)
if (accessors.includes('toast') || accessors.includes('snd')) {
  if (!importLines.some(l => l.includes('useStore'))) importLines.push(`import { useStore } from '@store/core/useStore.js'`)
  if (!importLines.some(l => l.includes('useUI'))) importLines.push(`import { useUI } from '@store/ui/useUI.js'`)
}

const accessorText = accessors.map(n => ACCESSORS[n]).join('\n')

const moduleText = `// Moved verbatim out of src/app/sheets.jsx (P4). ${cfg.note || ''}
${importLines.join('\n')}
${accessorText ? '\n' + accessorText + '\n' : ''}
${movedText}
`

const ALIAS = { 'src/app': '@app', 'src/shared': '@shared', 'src/domains': '@domains', 'src/views': '@views', 'src/data': '@data', 'src/store': '@store' }
const asSpec = rel => {
  for (const [prefix, alias] of Object.entries(ALIAS)) if (rel === prefix || rel.startsWith(prefix + '/')) return alias + rel.slice(prefix.length)
  return rel
}
const MODULE = asSpec(cfg.module)
const BARREL = asSpec(cfg.barrel)

const barrelLine = `export { ${exportedNames.join(', ')} } from './${path.posix.basename(cfg.module)}'\n`
// Later sub-phases add to the same domain barrel; only a re-run of this one replaces its own line.
const barrelFile = path.join(ROOT, cfg.barrel)
const priorBarrel = existsSync(barrelFile)
  ? readFileSync(barrelFile, 'utf8').split('\n').filter(l => l.trim() && !l.includes(`'./${path.posix.basename(cfg.module)}'`))
  : []
const barrelText = [...priorBarrel, barrelLine.trim()].join('\n') + '\n'

// Host: drop the moved nodes, add the import/export lines.
const hostKeptText = kept.map(n => src.slice(n.node.start, n.node.end)).join('\n\n')
const keptIds = new Set()
for (const n of kept) idsIn(n.node, keptIds)
// The host keeps its whole import header: a name may be used by a declaration that later
// moves again, and an unused import costs nothing. Moving specifiers around by text match was
// wrong once (it dropped `isWarmupRow`), so it is not attempted.
const hostImports = body.filter(n => n.type === 'ImportDeclaration').map(n => src.slice(n.start, n.end))
// Pure re-exports from earlier sub-phases carry no declaration, so nothing else would keep them.
const hostReexports = body
  .filter(n => n.type === 'ExportAllDeclaration' || (n.type === 'ExportNamedDeclaration' && !n.declaration))
  .map(n => src.slice(n.start, n.end))
const hostRefsFromModule = [...keptIds].filter(n => movedSet.has(n)).sort()
const exportedHost = new Set(kept.filter(k => k.exported).flatMap(k => k.declared))
// A host-internal helper the new module now calls has to be nameable from outside the host.
const needHostExport = fromHost.filter(n => !exportedHost.has(n))
// The barrel carries only what was public before the move; a helper the host still calls comes
// straight from the module, so the domain's public surface does not grow by accident.
const hostFromBarrel = hostRefsFromModule.filter(n => exportedNames.includes(n))
const hostFromModule = hostRefsFromModule.filter(n => !exportedNames.includes(n))
const hostLines = []
if (needHostExport.length) hostLines.push(`export { ${needHostExport.join(', ')} }`)
if (hostFromBarrel.length) hostLines.push(`import { ${hostFromBarrel.join(', ')} } from '${BARREL}'`)
if (hostFromModule.length) hostLines.push(`import { ${hostFromModule.join(', ')} } from '${MODULE}'`)
if (exportedNames.length) hostLines.push(`export { ${exportedNames.join(', ')} } from '${BARREL}'`)
const hostText = `${hostImports.join('\n')}\n${hostReexports.join('\n')}\n\n${hostLines.join('\n')}\n\n${hostKeptText}\n`

if (DRY) {
  console.log('--- module', cfg.module, '---')
  console.log(moduleText)
  console.log('--- barrel', cfg.barrel, '---')
  console.log(barrelText)
  console.log(`--- host: ${hostImports.length} imports kept, ${moved.length} declarations moved, ${kept.length} kept`)
  process.exit(0)
}

mkdirSync(path.dirname(path.join(ROOT, cfg.module)), { recursive: true })
writeFileSync(path.join(ROOT, cfg.module), moduleText)
writeFileSync(path.join(ROOT, cfg.barrel), barrelText)
writeFileSync(path.join(ROOT, HOST), hostText)
console.log(`moved ${allMoved.length} declaration(s) to ${cfg.module}; host keeps ${kept.length}`)
