// Splits the BASE_FOOD_DATABASE literal out of src/shared/lib/nutrition/calorie-dataset.js into
// two data modules. The split point is a category run boundary and the composition keeps the
// elements in their original order, because FOOD_DATABASE's order is the order the food pickers
// list them in. Re-runnable: expects the original file, fails loudly otherwise.
const fs = require('fs')
const path = require('path')
const espree = require('espree')

const root = process.cwd()
const rel = 'src/shared/lib/nutrition/calorie-dataset.js'
const file = path.join(root, rel)
const dir = path.dirname(file)
const src = fs.readFileSync(file, 'utf8')
if (!src.includes('const BASE_FOOD_DATABASE = [')) {
  console.error('calorie-dataset.js is not the original; restore it first')
  process.exit(1)
}

const ast = espree.parse(src, { ecmaVersion: 2024, sourceType: 'module' })
const decl = ast.body
  .filter(s => s.type === 'VariableDeclaration')
  .find(s => s.declarations[0].id.name === 'BASE_FOOD_DATABASE')
const array = decl.declarations[0].init
const els = array.elements
const categoryOf = el => el.properties.find(p => p.key.name === 'category')?.value.value

// where a new category run starts — the only places the array may be cut without reordering
const runs = []
els.forEach((el, i) => { if (i === 0 || categoryOf(el) !== categoryOf(els[i - 1]) || i === 0) runs.push(i) })
const cut = runs.find(i => i > 0 && categoryOf(els[i]) === 'fruits_salads' && i > 20)
if (cut == null) throw new Error('no clean split point found')

const lineStart = (s, pos) => s.lastIndexOf('\n', pos - 1) + 1
// an element carries the comment lines directly above it (the section headers of the original)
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
const chunk = i => {
  const el = els[i]
  const comment = src.slice(leadComment(src, el.start), lineStart(src, el.start)).replace(/\r?\n$/, '')
  // Slice from the line start so the moved object keeps the indentation its body still carries.
  const from = lineStart(src, el.start)
  const body = src.slice(/^\s*$/.test(src.slice(from, el.start)) ? from : el.start, el.end)
  return (comment ? comment + '\n' : '') + body
}

const groups = [
  {
    name: 'calorie-foods-dishes.js',
    constName: 'PERSIAN_DISH_FOODS',
    banner: '// The Persian table: salads and appetisers, the stews and rice plates, the traditional\n' +
      '// pots, breads, dairy and breakfast. Values per 100 g, straight from the Delband calorie\n' +
      "// counter. This is the head of the old BASE_FOOD_DATABASE literal — the food pickers list\n" +
      '// entries in this order, so it is appended to, never reordered.',
    from: 0, to: cut,
  },
  {
    name: 'calorie-foods-lean.js',
    constName: 'LEAN_AND_QUICK_FOODS',
    banner: '// The lighter and faster rows: fruit and salad, fitness protein, fast food. Values per\n' +
      '// 100 g. Tail of the old BASE_FOOD_DATABASE literal; its order is the order the pickers\n' +
      '// show, so new entries go at the end of the group they belong to.',
    from: cut, to: els.length,
  },
]

for (const g of groups) {
  const items = []
  for (let i = g.from; i < g.to; i++) items.push(chunk(i))
  const out = g.banner + '\n\nexport const ' + g.constName + ' = [\n' + items.join(',\n') + ',\n]\n'
  fs.writeFileSync(path.join(dir, g.name), out, 'utf8')
  console.log(g.name, '->', g.to - g.from, 'foods')
}

const composition = '[\n' + groups.map(g => '  ...' + g.constName + ',\n').join('') + ']'
const importLines = groups.map(g => `import { ${g.constName} } from './${g.name}'`).join('\n')
const anchor = "import highProteinFoods from '@domains/nutrition/features/calories/high_protein_foods.json'"
let text = src.slice(0, array.start) + composition + src.slice(array.end)
if (!text.includes(anchor)) throw new Error('json import anchor not found')
text = text.replace(anchor, anchor + '\n' + importLines)
fs.writeFileSync(file, text, 'utf8')
console.log('entry lines:', text.split('\n').length, '| split at element', cut)
