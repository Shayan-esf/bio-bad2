// Splits one big module-level data OBJECT into sibling data modules, cut at property indices.
// Usage: node scripts/refactor/split-data-object.cjs <spec.json>
// spec: { file, object, dir, groups: [{ name, constName, banner, from, to, relative? }] }
// The literal is replaced by an object spread of the new modules IN THE SAME ORDER. Keys are
// unique across the catalogue (they are exercise ids), so `{...A, ...B}` yields exactly the
// original object. The script re-parses everything it wrote and refuses to finish unless the
// properties are identical to the originals, in the original order.
const fs = require('fs')
const path = require('path')
const espree = require('espree')

const OPTIONS = { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true } }
const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const root = process.cwd()
const file = path.join(root, spec.file)
const src = fs.readFileSync(file, 'utf8')

const parse = text => espree.parse(text, OPTIONS)
const findObject = (ast, name) => {
  for (const st of ast.body) {
    let s = st
    if (s.type === 'ExportNamedDeclaration' && s.declaration) s = s.declaration
    if (s.type === 'VariableDeclaration') {
      for (const d of s.declarations) if (d.id.name === name && d.init && d.init.type === 'ObjectExpression') return d.init
    }
  }
  throw new Error('no object literal named ' + name)
}

const before = parse(src)
const object = findObject(before, spec.object)
const props = object.properties
if (!props.length) throw new Error('empty object')
const norm = p => src.slice(p.start, p.end).replace(/\s+/g, ' ')
const lineStart = (s, pos) => s.lastIndexOf('\n', pos - 1) + 1
// The first line of a property is its own indentation, so the comment above it has to be read
// from the line before, skipping the property's own newline.
const leadComment = (s, pos) => {
  let from = lineStart(s, pos)
  for (;;) {
    if (from < 2) return from
    const ls = s.lastIndexOf('\n', from - 2) + 1
    const t = s.slice(ls, from).trim()
    if (!t) return from
    if (!(t.startsWith('//') || t.startsWith('/*') || t.startsWith('*') || t.endsWith('*/'))) return from
    from = ls
  }
}
const item = i => {
  const comment = src.slice(leadComment(src, props[i].start), lineStart(src, props[i].start)).replace(/\r?\n$/, '')
  const body = src.slice(props[i].start, props[i].end)
  return (comment ? comment + '\n' : '') + body
}

const dir = spec.dir ? path.join(root, spec.dir) : path.dirname(file)
fs.mkdirSync(dir, { recursive: true })
const importLines = []

for (const g of spec.groups) {
  if (!(g.from >= 0 && g.to <= props.length && g.from < g.to)) throw new Error('bad range for ' + g.name)
  const body = []
  for (let i = g.from; i < g.to; i++) body.push(item(i))
  const head = [g.banner, (g.imports || []).join('\n')].filter(s => s && s.trim()).join('\n\n')
  const out = head + '\n\nexport const ' + g.constName + ' = {\n' + body.join(',\n') + ',\n}\n'
  const target = path.join(dir, g.name)
  fs.writeFileSync(target, out, 'utf8')
  importLines.push(`import { ${g.constName} } from '${g.relative || './' + g.name}'`)
  console.log(g.name, '->', g.to - g.from, 'keys')
}

const seen = new Map()
props.forEach((p, i) => {
  const k = p.key.type === 'Identifier' ? p.key.name : String(p.key.value)
  if (!seen.has(k)) seen.set(k, [])
  seen.get(k).push(i)
})
const dupes = [...seen].filter(([, idx]) => idx.length > 1)
if (dupes.length && !spec.allowDuplicateKeys) {
  console.error('duplicate keys (the last of each already wins in the original literal): ' + dupes.map(([k, idx]) => k + '@' + idx.join(',')).join(' '))
  console.error('a cut at property indices keeps that order, so the composition changes nothing — set "allowDuplicateKeys": true once you have read this')
  process.exit(1)
}
if (dupes.length) console.log('allowed ' + dupes.length + ' duplicate keys: ' + dupes.map(([k, idx]) => k + '@' + idx.join(',')).join(' ') + ' (last wins, as before)')

const composed = '{\n' + spec.groups.map(g => '  ...' + g.constName + ',\n').join('') + '}'
const lastImport = before.body.filter(s => s.type === 'ImportDeclaration').pop()
let text = src.slice(0, object.start) + composed + src.slice(object.end)
text = lastImport
  ? text.slice(0, lastImport.end) + '\n' + importLines.join('\n') + text.slice(lastImport.end)
  : importLines.join('\n') + '\n\n' + text
fs.writeFileSync(file, text, 'utf8')

// ---- proof: the composed object must hold exactly the original properties, in order
const after = parse(fs.readFileSync(file, 'utf8'))
let written = []
for (const g of spec.groups) {
  const gsrc = fs.readFileSync(path.join(dir, g.name), 'utf8')
  const sub = findObject(parse(gsrc), g.constName)
  written = written.concat(sub.properties.map(p => gsrc.slice(p.start, p.end).replace(/\s+/g, ' ')))
}
const composedAfter = findObject(after, spec.object).properties.map(p => text.slice(p.start, p.end))
if (composedAfter.join(',') !== spec.groups.map(g => '...' + g.constName).join(',')) {
  console.error('entry did not compose to the expected spread:', composedAfter.join(','))
  process.exit(1)
}
const expected = props.map(norm)
if (expected.length !== written.length || expected.some((x, i) => x !== written[i])) {
  const i = expected.findIndex((x, k) => x !== written[k])
  console.error('MISMATCH at property', i, '\n expected', (expected[i] || '').slice(0, 120), '\n written ', (written[i] || '').slice(0, 120))
  process.exit(1)
}
console.log('verified:', written.length, 'keys identical and in order | entry lines:', text.split('\n').length)
