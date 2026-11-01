// Splits one big module-level data array into sibling data modules, cut at element indices.
// Usage: node scripts/refactor/split-data-array.cjs <spec.json>
// spec: { file, array, groups: [{ name, constName, banner, from, to }], compose? }
// The array literal is replaced by a spread of the new modules IN THE SAME ORDER, so a list the
// UI renders in sequence (food pickers, the add-on market) keeps rendering the same list. The
// script re-parses everything it wrote and refuses to finish unless the elements are identical
// to the originals in the original order.
const fs = require('fs')
const path = require('path')
const espree = require('espree')

const OPTIONS = { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true } }
const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const root = process.cwd()
const file = path.join(root, spec.file)
const src = fs.readFileSync(file, 'utf8')

const parse = text => espree.parse(text, OPTIONS)
const findArray = (ast, name) => {
  for (const st of ast.body) {
    let s = st
    if (s.type === 'ExportNamedDeclaration' && s.declaration) s = s.declaration
    if (s.type === 'VariableDeclaration') {
      for (const d of s.declarations) if (d.id.name === name && d.init && d.init.type === 'ArrayExpression') return d.init
    }
  }
  throw new Error('no array literal named ' + name)
}

const before = parse(src)
const array = findArray(before, spec.array)
const els = array.elements
const norm = el => src.slice(el.start, el.end).replace(/\s+/g, ' ')
const lineStart = (s, pos) => s.lastIndexOf('\n', pos - 1) + 1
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
  const comment = src.slice(leadComment(src, els[i].start), lineStart(src, els[i].start)).replace(/\r?\n$/, '')
  // Slice from the start of the element's line, not from the element itself: the first line of a
  // moved entry would otherwise lose the indentation the rest of its body still carries.
  const from = lineStart(src, els[i].start)
  const body = src.slice(/^\s*$/.test(src.slice(from, els[i].start)) ? from : els[i].start, els[i].end)
  return (comment ? comment + '\n' : '') + body
}

const dir = spec.dir ? path.join(root, spec.dir) : path.dirname(file)
fs.mkdirSync(dir, { recursive: true })
const importLines = []

// every removal or replacement is an edit on pristine offsets, applied back-to-front so an
// earlier cut never shifts the positions a later one still reads.
const edits = []
// module-level consts an entry's data refers to (price tables the elements spread) move with the
// group that uses them; they are lifted from the entry text the same way the elements are.
const moduleDecls = new Map()
for (const st of before.body) {
  let s = st
  const fullStart = s.start
  if (s.type === 'ExportNamedDeclaration' && s.declaration) s = s.declaration
  if (s.type !== 'VariableDeclaration') continue
  for (const d of s.declarations) if (d.id.type === 'Identifier') moduleDecls.set(d.id.name, { node: s, fullStart })
}
const lifted = new Map()
const pre0 = src.slice(array.start + 1, leadComment(src, els[0].start))
const post = src.slice(els[els.length - 1].end, array.end - 1).replace(/^,/, '')
for (const g of spec.groups) {
  for (const name of g.lift || []) {
    const e = moduleDecls.get(name)
    if (!e) throw new Error('no module-level const named ' + name)
    const from = leadComment(src, e.fullStart)
    const comment = src.slice(from, lineStart(src, e.fullStart)).replace(/\r?\n$/, '')
    const body = src.slice(e.node.start, e.node.end)
    lifted.set(name, (comment ? comment + '\n' : '') + 'export const ' + body.replace(/^const\s+/, ''))
    let to = e.node.end
    while (src[to] === '\n' || src[to] === '\r') to++
    edits.push([from, to, ''])
  }
}

for (const g of spec.groups) {
  if (!(g.from >= 0 && g.to <= els.length && g.from < g.to)) throw new Error('bad range for ' + g.name)
  const body = []
  for (let i = g.from; i < g.to; i++) body.push(item(i))
  // Comments that sit inside the literal but outside any element (a disabled entry) belong to the
  // entry after them: glued to its text so the comma the join adds still lands on the object.
  if (g.from === 0 && pre0.trim()) body[0] = pre0.trim().split('\n').map(l => '  ' + l).join('\n') + '\n' + body[0]
  const head = [g.banner, (g.imports || []).join('\n'), ...(g.lift || []).map(n => lifted.get(n))].filter(s => s && s.trim()).join('\n\n')
  const tail = g.to === els.length && post.trim() ? post.trim() + '\n' : ''
  const out = head + '\n\nexport const ' + g.constName + ' = [\n' + body.join(',\n') + ',\n' + tail + ']\n'
  const target = path.join(dir, g.name)
  fs.writeFileSync(target, out, 'utf8')
  const rel = g.relative || './' + g.name
  importLines.push(`import { ${g.constName} } from '${rel}'`)
  console.log(g.name, '->', g.to - g.from, 'entries')
}

const composed = '[\n' + spec.groups.map(g => '  ...' + g.constName + ',\n').join('') + ']'
edits.push([array.start, array.end, composed])

// imports go straight after the file's own import block
const lastImport = before.body.filter(s => s.type === 'ImportDeclaration').pop()
if (lastImport) edits.push([lastImport.end, lastImport.end, '\n' + importLines.join('\n')])
else edits.push([before.body[0].start, before.body[0].start, importLines.join('\n') + '\n\n'])
edits.sort((a, b) => b[0] - a[0])
let text = src
for (const [from, to, replacement] of edits) text = text.slice(0, from) + replacement + text.slice(to)
fs.writeFileSync(file, text, 'utf8')

// ---- proof: the composed array must hold exactly the original elements, in order
const after = parse(fs.readFileSync(file, 'utf8'))
let written = []
for (const g of spec.groups) {
  const sub = findArray(parse(fs.readFileSync(path.join(dir, g.name), 'utf8')), g.constName)
  written = written.concat(sub.elements.map(e => fs.readFileSync(path.join(dir, g.name), 'utf8').slice(e.start, e.end).replace(/\s+/g, ' ')))
}
const composedAfter = findArray(after, spec.array).elements.map(e => text.slice(e.start, e.end))
if (composedAfter.join(',') !== spec.groups.map(g => '...' + g.constName).join(',')) {
  console.error('entry did not compose to the expected spread:', composedAfter.join(','))
  process.exit(1)
}
const expected = els.map(norm)
if (expected.length !== written.length || expected.some((x, i) => x !== written[i])) {
  const i = expected.findIndex((x, k) => x !== written[k])
  console.error('MISMATCH at element', i, '\n expected', expected[i], '\n written ', written[i])
  process.exit(1)
}
console.log('verified:', written.length, 'entries identical and in order | entry lines:', text.split('\n').length)
