// Splits src/domains/exercises/sheets/exercise-sheets.jsx into exercise/* modules.
// Re-runnable: always reads the original 1984-line file (restored from git), never the barrel.
const fs = require('fs')
const path = require('path')
const espree = require('espree')

const root = process.cwd()
const file = path.join(root, 'src/domains/exercises/sheets/exercise-sheets.jsx')
const src = fs.readFileSync(file, 'utf8')
if (!src.includes('export function SmartSwapPanel')) {
  console.error('exercise-sheets.jsx is not the original file; restore it first')
  process.exit(1)
}
const lines = src.split(/\r?\n/)
const L = (a, b) => lines.slice(a - 1, b).join('\n')
const dir = path.join(root, 'src/domains/exercises/sheets/exercise')
fs.mkdirSync(dir, { recursive: true })

const header = L(2, 48)
const comment = L(1, 1)

const sections = [
  ['bar-loads.jsx', 50, 204],
  ['exercise-detail.jsx', 205, 232],
  ['exercise-detail.jsx+', 234, 711],
  ['custom-exercise.jsx', 713, 861],
  ['exercise-picker.jsx', 863, 1251],
  ['equipment.jsx', 1252, 1393],
  ['ex-config.jsx', 1394, 1896],
  ['effort-picker.jsx', 1898, 1984],
  ['trained-by.js', 233, 233],
]
const fileOf = name => (name.startsWith('exercise-detail') ? 'exercise-detail.jsx' : name)

// --- parse the original to map every top-level declaration to its section file
const ast = espree.parse(src, { ecmaVersion: 2024, sourceType: 'module', ecmaFeatures: { jsx: true }, loc: true })
const declaredBy = new Map()
const declName = st => {
  if (st.type === 'ExportNamedDeclaration' || st.type === 'ExportDefaultDeclaration') st = st.declaration
  if (!st) return null
  if (st.type === 'FunctionDeclaration' && st.id) return st.id.name
  if (st.type === 'VariableDeclaration' && st.declarations.length === 1 && st.declarations[0].id.type === 'Identifier') return st.declarations[0].id.name
  return null
}
for (const st of ast.body) {
  const line = st.loc.start.line
  const sec = sections.find(([, a, b]) => line >= a && line <= b)
  if (!sec) continue
  const n = declName(st)
  if (n) declaredBy.set(n, fileOf(sec[0]))
}
// prettier-ignore
const REF_SCANNER = require('./scan-refs.cjs')

const sectionText = {}
for (const [name, a, b] of sections) {
  const f = fileOf(name)
  sectionText[f] = (sectionText[f] || '') + (sectionText[f] ? '\n' : '') + L(a, b) + '\n'
}

const written = []
for (const [name, a, b] of sections) {
  const f = fileOf(name)
  if (written.includes(f)) continue
  written.push(f)
  const body = sectionText[f]
  const refs = REF_SCANNER.collect(body)
  const cross = new Map()
  for (const r of refs) {
    const owner = declaredBy.get(r)
    if (owner && owner !== f) {
      if (!cross.has(owner)) cross.set(owner, new Set())
      cross.get(owner).add(r)
    }
  }
  const extra = [...cross.entries()].map(([owner, names]) => `import { ${[...names].sort().join(', ')} } from './${owner}'`).join('\n')
  let text
  if (f === 'trained-by.js') {
    text = "import { muscleWeightsOf } from '@domains/exercises/lib/muscles.js'\n\n" + body
      .replace('export const trainedBy', 'export const trainedBy')
  } else {
    text = header + '\n\n' + (extra ? extra + '\n\n' : '') + body
  }
  fs.writeFileSync(path.join(dir, f), text, 'utf8')
  console.log(f, refs.size, 'refs; cross:', extra || 'none')
}

const barrel = `${comment}
export { BarWeightEditor, DbLoadPicker, BarWeightSheet, barWeightSheet, PlateInventorySheet, plateInventorySheet, DumbbellInventorySheet, dumbbellInventorySheet } from './exercise/bar-loads.jsx'
export { OneRM, detailTags, ExerciseDetail, exerciseDetailSheet, ExerciseHistory, exerciseHistorySheet, AddToRoutine, addToRoutineSheet } from './exercise/exercise-detail.jsx'
export { CustomExForm, customExSheet, deleteCustomEx } from './exercise/custom-exercise.jsx'
export { trainedBy } from './exercise/trained-by.js'
export { SmartSwapPanel, usageMap, SAME, ExercisePicker, exercisePicker, swapActiveWorkoutExercise } from './exercise/exercise-picker.jsx'
export { EquipmentProfileSheet, equipmentProfileSheet } from './exercise/equipment.jsx'
export { progressionStepOf, progressionStepIsValid, backoffOffered, climbsRange, setsMaxOf, ProgressionFields, intensifierToSave, ExConfig, exConfigSheet } from './exercise/ex-config.jsx'
export { glyphPicker, EffortPicker, effortPickerSheet } from './exercise/effort-picker.jsx'
`
fs.writeFileSync(file, barrel, 'utf8')
console.log('barrel', barrel.split('\n').length)
