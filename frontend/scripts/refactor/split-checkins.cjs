const fs = require('fs')
const path = require('path')

const root = process.cwd()
const src = path.join(root, 'src/domains/coaching/features/checkins/TraineeCheckinsSection.jsx')
const lines = fs.readFileSync(src, 'utf8').split(/\r?\n/)

const L = (a, b) => lines.slice(a - 1, b) // 1-based inclusive

const dedent = (arr, n) =>
  arr.map(l => {
    let i = 0
    while (i < n && l[i] === ' ') i++
    return l.slice(i)
  })

// --- constants -------------------------------------------------------------
const constsBlock = L(6, 27)
  .map(l => (l.startsWith('const ') ? 'export ' + l : l))
  .join('\n')

const sleepBlock = dedent(L(230, 235), 2)
  .map(l => l.replace('const sleepQualityMap', 'export const SLEEP_QUALITY_LABELS'))
  .join('\n')

const feedbackPresets = `export const PLAN_ADJUSTMENT_OPTIONS = [
  { id: 'continue_current', label: 'روند عالی است؛ برنامه فعلی بدون تغییر ادامه یابد', icon: '✅' },
  { id: 'adjust_workout', label: 'حرکات یا بار تمرین اصلاح شود (Workout Builder)', icon: '🏋️' },
  { id: 'adjust_diet', label: 'کالری یا ماکروهای رژیم غذایی نیازمند بازنگری است', icon: '🥗' },
  { id: 'adjust_both', label: 'هر دو برنامه تمرین و تغذیه نیازمند ارتقا هستند', icon: '⚡' },
]`

const constantsDir = path.join(root, 'src/domains/coaching/features/checkins/constants')
fs.mkdirSync(constantsDir, { recursive: true })
fs.writeFileSync(
  path.join(constantsDir, 'checkin-presets.js'),
  constsBlock + '\n\n' + sleepBlock + '\n\n' + feedbackPresets + '\n',
  'utf8'
)

// --- directive editor panel ------------------------------------------------
const directiveBody = dedent(L(284, 365), 6).join('\n')
  .replace(/selectedTrainee\?\.name/g, 'traineeName')
  .replace(/toggleTask\(task\.id\)/g, 'onToggleTask(task.id)')
  .replace(/onClick=\{handleSaveDirective\}/g, 'onClick={onSave}')

const directivePanel = `import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { COACH_AVAILABLE_TASKS, DIRECTIVE_PRESETS } from '../constants/checkin-presets.js'

export default function DirectiveEditorPanel({
  traineeName,
  directiveMessage,
  setDirectiveMessage,
  requiredTasks,
  onToggleTask,
  onSave,
  isSavingDirective,
  directiveNotice,
}) {
  return (
${directiveBody}
  )
}
`

// --- coach feedback panel --------------------------------------------------
const feedbackBody = dedent(L(678, 817), 6).join('\n')
  .replace(/onClick=\{handleReviewSubmit\}/g, 'onClick={onSubmit}')
  .replace(
    /\{\[\n\s*\{ id: 'continue_current'[\s\S]*?\n\s*\]\.map\(opt => \(/,
    '{PLAN_ADJUSTMENT_OPTIONS.map(opt => ('
  )
const feedbackBodyFixed = feedbackBody
  .replace(/onClick=\{\(\) => setCoachComment\(txt\)\}/g, 'onClick={() => setCoachComment(txt)}')

const feedbackPanel = `import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { COACH_COMMENT_PRESETS, PLAN_ADJUSTMENT_OPTIONS } from '../constants/checkin-presets.js'

export default function CoachFeedbackPanel({
  planAdjustment,
  setPlanAdjustment,
  coachComment,
  setCoachComment,
  onSubmit,
  isSubmittingReview,
  reviewSuccessNotice,
  onOpenWorkoutBuilder,
  onOpenNutritionRx,
}) {
  return (
${feedbackBodyFixed}
  )
}
`

const compDir = path.join(root, 'src/domains/coaching/features/checkins/components')
fs.mkdirSync(compDir, { recursive: true })
fs.writeFileSync(path.join(compDir, 'DirectiveEditorPanel.jsx'), directivePanel, 'utf8')
fs.writeFileSync(path.join(compDir, 'CoachFeedbackPanel.jsx'), feedbackPanel, 'utf8')

// --- rewrite parent --------------------------------------------------------
const out = []
for (let i = 0; i < lines.length; i++) {
  const n = i + 1
  if (n >= 6 && n <= 27) continue
  if (n >= 230 && n <= 235) continue
  if (n >= 283 && n <= 366) {
    if (n === 283) {
      out.push('        <DirectiveEditorPanel')
      out.push('          traineeName={selectedTrainee?.name}')
      out.push('          directiveMessage={directiveMessage}')
      out.push('          setDirectiveMessage={setDirectiveMessage}')
      out.push('          requiredTasks={requiredTasks}')
      out.push('          onToggleTask={toggleTask}')
      out.push('          onSave={handleSaveDirective}')
      out.push('          isSavingDirective={isSavingDirective}')
      out.push('          directiveNotice={directiveNotice}')
      out.push('        />')
    }
    continue
  }
  if (n >= 678 && n <= 817) {
    if (n === 678) {
      out.push('          <CoachFeedbackPanel')
      out.push('            planAdjustment={planAdjustment}')
      out.push('            setPlanAdjustment={setPlanAdjustment}')
      out.push('            coachComment={coachComment}')
      out.push('            setCoachComment={setCoachComment}')
      out.push('            onSubmit={handleReviewSubmit}')
      out.push('            isSubmittingReview={isSubmittingReview}')
      out.push('            reviewSuccessNotice={reviewSuccessNotice}')
      out.push('            onOpenWorkoutBuilder={onOpenWorkoutBuilder}')
      out.push('            onOpenNutritionRx={onOpenNutritionRx}')
      out.push('          />')
    }
    continue
  }
  out.push(lines[i])
}

let text = out.join('\n')
text = text.replace(
  "import { fetchCheckins, reviewCheckin, saveCoachDirective } from '../../../today/lib/checkin-api.js'",
  "import { fetchCheckins, reviewCheckin, saveCoachDirective } from '../../../today/lib/checkin-api.js'\n" +
    "import { SLEEP_QUALITY_LABELS } from './constants/checkin-presets.js'\n" +
    "import DirectiveEditorPanel from './components/DirectiveEditorPanel.jsx'\n" +
    "import CoachFeedbackPanel from './components/CoachFeedbackPanel.jsx'"
)
text = text.replace(/sleepQualityMap\[/g, 'SLEEP_QUALITY_LABELS[')

fs.writeFileSync(src, text, 'utf8')
console.log('parent lines:', text.split('\n').length)
