const fs = require('fs')
const path = require('path')

const BASE = 'src/domains/coaching/features/workout-builder'
const SRC = path.join(BASE, 'WorkoutBuilderSection.jsx')
const lines = fs.readFileSync(SRC, 'utf8').split('\n')

// sanity markers
if (!lines[10].includes('PERIODIZATION_PHASES')) throw new Error('phases start shifted')
if (!lines[59].trim().startsWith('}')) throw new Error('phases end shifted')
if (!lines[193].includes('Periodization Header Card')) throw new Error('header marker shifted')

fs.mkdirSync(path.join(BASE, 'components'), { recursive: true })
fs.mkdirSync(path.join(BASE, 'constants'), { recursive: true })
fs.mkdirSync(path.join(BASE, 'lib'), { recursive: true })

// 1. constants/periodization.js (lines 11..60)
const phases = lines.slice(10, 60).join('\n')
fs.writeFileSync(
  path.join(BASE, 'constants/periodization.js'),
  '// ── Periodization Phases Master Spec ─────────────────────────────────────────\n' +
    phases.replace('export const PERIODIZATION_PHASES = {', 'export const PERIODIZATION_PHASES = {') +
    '\n'
)

// 2. lib/workout-builder-helpers.js (lines 62..134)
const helpers = lines.slice(61, 134).join('\n')
fs.writeFileSync(
  path.join(BASE, 'lib/workout-builder-helpers.js'),
  helpers.replace('function detectContraindication', 'export function detectContraindication').replace('function estimateOneRmBase', 'export function estimateOneRmBase') + '\n'
)

// 3. components/PeriodizationHeaderCard.jsx (lines 195..397, dedent 6)
const body = lines
  .slice(194, 397)
  .map(l => (l.startsWith('      ') ? l.slice(6) : l))
  .join('\n')
fs.writeFileSync(
  path.join(BASE, 'components/PeriodizationHeaderCard.jsx'),
  `import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { PERIODIZATION_PHASES } from '../constants/periodization.js'

export default function PeriodizationHeaderCard({
  selectedTrainee,
  selectedPhaseKey,
  setSelectedPhaseKey,
  currentWeek,
  totalWeeks,
  isDeloadRecommended,
  showMuscleReport,
  setShowMuscleReport,
  onOpenTemplateModal,
  onSaveTemplate,
  onSendPlan,
}) {
  const activePhase = PERIODIZATION_PHASES[selectedPhaseKey] || PERIODIZATION_PHASES.hypertrophy

  return (
${body}
  )
}
`
)

// 4. rewrite parent
let out = lines.slice()
const replaceRange = (a, b, text) => out.splice(a - 1, b - a + 1, ...text.split('\n'))

// header card 194..397
replaceRange(
  194,
  397,
  `      {/* 1. Periodization Header Card */}
      <PeriodizationHeaderCard
        selectedTrainee={selectedTrainee}
        selectedPhaseKey={selectedPhaseKey}
        setSelectedPhaseKey={setSelectedPhaseKey}
        currentWeek={currentWeek}
        totalWeeks={totalWeeks}
        isDeloadRecommended={isDeloadRecommended}
        showMuscleReport={showMuscleReport}
        setShowMuscleReport={setShowMuscleReport}
        onOpenTemplateModal={onOpenTemplateModal}
        onSaveTemplate={onSaveTemplate}
        onSendPlan={onSendPlan}
      />`
)

// helpers 62..134 (includes the two block comments above each)
replaceRange(
  62,
  134,
  `import {
  detectContraindication,
  estimateOneRmBase,
} from './lib/workout-builder-helpers.js'`
)

// phases 10..60 -> re-export
replaceRange(10, 60, `export { PERIODIZATION_PHASES } from './constants/periodization.js'`)

// activePhase line -> gone (locate after earlier splices)
const activeIdx = out.findIndex(l => l.includes('const activePhase'))
if (activeIdx < 0) throw new Error('activePhase line missing')
out.splice(activeIdx, 1)

let text = out.join('\n')
const anchor = "import { WorkoutSetSchemePicker } from '../../../workout/index.js'\n"
if (!text.includes(anchor)) throw new Error('import anchor missing')
text = text.replace(anchor, anchor + "import PeriodizationHeaderCard from './components/PeriodizationHeaderCard.jsx'\n")
fs.writeFileSync(SRC, text)
console.log('parent lines:', text.split('\n').length)
