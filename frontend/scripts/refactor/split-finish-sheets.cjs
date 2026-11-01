const fs = require('fs')
const path = require('path')

const root = process.cwd()
const file = path.join(root, 'src/domains/workout/sheets/finish-sheets.jsx')
const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
const L = (a, b) => lines.slice(a - 1, b).join('\n')

const dir = path.join(root, 'src/domains/workout/sheets/finish')
fs.mkdirSync(dir, { recursive: true })

const progression = `import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, exerciseNameFor, exerciseNameClass, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { setLabel } from '@domains/workout/lib/history/history.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'
import { finishCompare, finishCardio } from '@domains/workout/lib/finish-compare.js'

${L(37, 151)}
`

const celebration = `import { useEffect, useMemo, useRef, useState } from 'react'
import { api } from '@shared/api/api.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

${L(153, 340)}
`

const summary = `import { useMemo, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { fmtDate, fmtNum, fmtVol, fmtDur } from '@shared/lib/i18n/format.js'
import { setsDone, workSetsDone } from '@domains/workout/lib/history/history.js'
import { t, exerciseNameFor, exerciseNameClass, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { closeThenNav } from '@app/lib/nav.js'
import { WorkoutMediaSection } from '@domains/media/index.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import BodyMap from '@shared/ui/charts/BodyMap.jsx'
import { loadOfWorkouts, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { sameWorkout } from '@domains/workout/lib/workout-date.js'
import { ShareWorkoutImage } from '@domains/workout/sheets/detail-sheets.jsx'
import { ConfettiCanvas, WorkoutVisionSummaryCard } from './celebration.jsx'
import { LastAndNext, CardioDone } from './progression-cards.jsx'

const ui = () => useUI.getState()

${L(342, 723)}
`

const flow = `import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { EXIDX, betterWeight, beatsWeight, isCustomEx } from '@domains/exercises/lib/exercises.js'
import { bestWeightFor, bestWeightForEntry, workoutVolume, setsDoneActive, setUnitsTotal } from '@domains/workout/lib/history/history.js'
import { beep } from '@app/lib/sound.js'
import { t, exerciseNameFor, exerciseNameClass, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { exerciseMuscleSnapshot } from '@domains/exercises/lib/muscles.js'
import { is1RMRecord } from '@domains/workout/lib/progression/onerm.js'
import { entryDbLoad } from '@domains/exercises/lib/dumbbells.js'
import { buildCompletedWorkout, sessionEnd } from '@domains/workout/lib/finish-workout.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { refillAfter } from '@domains/workout/lib/rotation.js'
import { isWarmupRow } from '@domains/workout/lib/workout-model.js'
import { backfillEnd, completeBackfill } from '@domains/workout/lib/history/backfill.js'
import { rebuildPrHistory } from '@domains/workout/lib/workout-date.js'
import { stampWorkout } from '@domains/sync/lib/sync-merge.js'
import { saveWorkoutEdits } from '@domains/workout/sheets/index.js'
import { FinishSummary } from './FinishSummary.jsx'

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const snd = () => S().sound

${L(725, 982)}
`

fs.writeFileSync(path.join(dir, 'progression-cards.jsx'), progression, 'utf8')
fs.writeFileSync(path.join(dir, 'celebration.jsx'), celebration, 'utf8')
fs.writeFileSync(path.join(dir, 'FinishSummary.jsx'), summary, 'utf8')
fs.writeFileSync(path.join(dir, 'finish-flow.jsx'), flow, 'utf8')

const barrel = `// Moved verbatim out of src/app/sheets.jsx (P4). Finishing a session: the summary sheet, its share card and the commit of the edits.
export { setsLine, TREND, LastAndNext, CardioDone } from './finish/progression-cards.jsx'
export { ConfettiCanvas, WorkoutVisionSummaryCard } from './finish/celebration.jsx'
export { FinishSummary } from './finish/FinishSummary.jsx'
export { finishWorkout, finishWorkoutSheet, doFinishWorkout } from './finish/finish-flow.jsx'
`
fs.writeFileSync(file, barrel, 'utf8')

for (const f of ['progression-cards.jsx', 'celebration.jsx', 'FinishSummary.jsx', 'finish-flow.jsx']) {
  console.log(f, fs.readFileSync(path.join(dir, f), 'utf8').split('\n').length)
}
