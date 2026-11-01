const fs = require('fs')
const path = require('path')

const ROOT = 'D:/code/new-sport 2/frontend'
const BASE = path.join(ROOT, 'src/domains/coaching/features/program-bank')
const SRC = path.join(BASE, 'CoachProgramBankSection.jsx')
const plan = JSON.parse(fs.readFileSync('C:/Users/Shaya/AppData/Local/Temp/program-bank-plan.json', 'utf8'))
const src = fs.readFileSync(SRC, 'utf8')
const lines = src.split('\n')

const importTexts = new Map()
for (const l of lines) {
  if (l.startsWith('import ')) importTexts.set(l, true)
}

fs.mkdirSync(path.join(BASE, 'components'), { recursive: true })
fs.mkdirSync(path.join(BASE, 'lib'), { recursive: true })

// 1. bundle builder module (lines 71..191 body)
const bundleBody = lines.slice(70, 191).map(l => (l.startsWith('  ') ? l.slice(2) : l)).join('\n')
fs.writeFileSync(
  path.join(BASE, 'lib/program-bank-bundles.js'),
  `import { SUPPLEMENT_STACKS } from '@domains/nutrition/lib/supplements/supplement-catalog.js'

export function buildAllInOneBundles(effectiveSplits) {
  return [
${bundleBody}
  ]
}
`
)

// 2. tab components
const results = []
for (const tab of plan) {
  const jsxLines = lines.slice(tab.startLine, tab.endLine - 1).map(l => (l.startsWith('        ') ? l.slice(8) : l))
  const jsxText = jsxLines.join('\n')
  const imports = [...new Set(tab.imports.map(n => importTexts.get(n) || null).filter(Boolean))]
  const props = tab.free.filter(n => !importTexts.has(n))

  const compSrc = `${imports.join('\n')}${imports.length ? '\n' : ''}
export default function ${tab.name}({
${props.map(p => '  ' + p + ',').join('\n')}
}) {
  return (
${jsxText}
  )
}
`
  fs.writeFileSync(path.join(BASE, tab.file), compSrc)
  results.push({ ...tab, props, imports })
}

// 3. rewrite parent bottom-up (tabs first, then bundle memo)
let out = lines.slice()
const replaceRange = (a, b, text) => out.splice(a - 1, b - a + 1, ...text.split('\n'))

for (let i = results.length - 1; i >= 0; i--) {
  const tab = results[i]
  const subtab = { BundlesTab: 'bundles', WorkoutRoutinesTab: 'workouts', NutritionPresetsTab: 'nutrition', SupplementStacksTab: 'supplements' }[tab.name]
  const call = [
    `      {activeSubTab === '${subtab}' && (`,
    `        <${tab.name}`,
    ...tab.props.map(p => `          ${p}={${p}}`),
    `        />`,
    `      )}`,
  ]
  replaceRange(tab.startLine, tab.endLine, call.join('\n'))
}

replaceRange(
  68,
  192,
  `  // Comprehensive 360-Degree Bundles
  const ALL_IN_ONE_BUNDLES = useMemo(() => buildAllInOneBundles(effectiveSplits), [effectiveSplits])`
)

let text = out.join('\n')
const anchor = "import { STARTER_SPLITS as DEFAULT_STARTER_SPLITS } from './data/starter-splits.js'\n"
if (!text.includes(anchor)) throw new Error('import anchor missing')
text = text.replace(
  anchor,
  anchor +
    `import { buildAllInOneBundles } from './lib/program-bank-bundles.js'\n` +
    results.map(t => `import ${t.name} from './${t.file.replace(/\\\\/g, '/')}'\n`).join('')
)
fs.writeFileSync(SRC, text)
console.log('parent lines:', text.split('\n').length)
results.forEach(t => console.log(t.name, 'props:', t.props.length, '| imports:', t.imports.length))
