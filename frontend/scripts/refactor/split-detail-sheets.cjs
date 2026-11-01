const fs = require('fs')
const path = require('path')

const root = process.cwd()
const file = path.join(root, 'src/domains/workout/sheets/detail-sheets.jsx')
const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
const L = (a, b) => lines.slice(a - 1, b).join('\n')

const dir = path.join(root, 'src/domains/workout/sheets/detail')
fs.mkdirSync(dir, { recursive: true })

const header = L(2, 38)

fs.writeFileSync(
  path.join(dir, 'progression-views.jsx'),
  header + '\n\n' + L(40, 434) + '\n',
  'utf8'
)

fs.writeFileSync(
  path.join(dir, 'share-image.jsx'),
  header + '\n\n' + L(1024, 1110) + '\n',
  'utf8'
)

const detail = `// Moved verbatim out of src/app/sheets.jsx (P4). A logged workout's detail sheet: progression, muscles, share card and FIT export.
${header}
import { WorkoutProgressionView, WorkoutMusclesView } from './detail/progression-views.jsx'
import { ShareWorkoutImage, saveFitFile, mediaGoesToo } from './detail/share-image.jsx'

export { ShareWorkoutImage, mediaGoesToo } from './detail/share-image.jsx'
export { WorkoutProgressionView, WorkoutMusclesView } from './detail/progression-views.jsx'

${L(435, 1023)}

${L(1111, 1111)}
`

fs.writeFileSync(file, detail, 'utf8')

for (const f of ['progression-views.jsx', 'share-image.jsx']) {
  console.log(f, fs.readFileSync(path.join(dir, f), 'utf8').split('\n').length)
}
console.log('detail-sheets.jsx', fs.readFileSync(file, 'utf8').split('\n').length)
