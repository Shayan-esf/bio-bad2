const fs = require('fs')
const path = require('path')

const root = process.cwd()
const dir = 'src/domains/workout/sheets/detail'

const progHeader = `import { useMemo, useState } from 'react'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import { Thumb } from '@domains/media/index.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import BodyMap from '@shared/ui/charts/BodyMap.jsx'
import { loadOfWorkouts, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { finishCompare } from '@domains/workout/lib/finish-compare.js'
import { setsLine } from '@app/sheets.jsx'
`

const shareHeader = `import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { workoutDay } from '@domains/workout/lib/history/history.js'
import { t, tn } from '@shared/lib/i18n/i18n.js'
import { workoutMediaOf } from '@domains/media/lib/media-refs.js'
import { Button, Switch, Row } from '@shared/ui/controls.jsx'
import { MOBILE, shareExportBlob } from '@app/lib/mobile.js'
import { workoutCardModel, layoutWorkoutCard, drawWorkoutCard, viewAspect, CARD_FONT } from '@domains/workout/lib/workout-card.js'

const ui = () => useUI.getState()
const toast = m => ui().toast(m)
`

const detailHeader = `import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { fmtDate, fmtNum, fmtVol, durPart } from '@shared/lib/i18n/format.js'
import { workoutVolume, setsDone, sessionSections, setLabel, NOTE_MAX } from '@domains/workout/lib/history/history.js'
import { t, exerciseNameFor, exerciseNameClass, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { nav, closeThenNav } from '@app/lib/nav.js'
import { Thumb, WorkoutMediaSection } from '@domains/media/index.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button, Segmented } from '@shared/ui/controls.jsx'
import { glyphOf } from '@app/lib/glyphs.js'
import { loadOfWorkouts, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { isWarmupRow, hasCompletedWork } from '@domains/workout/lib/workout-model.js'
import { saveSessionAsRoutine } from '@domains/workout/lib/session-routines.js'
import { useSheetKeyboard, tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { finishCompare } from '@domains/workout/lib/finish-compare.js'
import { workoutFit, fitFileName } from '@domains/workout/lib/history/fit-export.js'
import { sameWorkout } from '@domains/workout/lib/workout-date.js'
import { editCompletedSession } from '@domains/workout/lib/session-edit.js'
import { stampWorkout } from '@domains/sync/lib/sync-merge.js'
import { workoutText } from '@domains/workout/lib/workout-text.js'
import { copyText } from '@app/lib/clipboard.js'
import { exerciseHistorySheet } from '@domains/exercises/sheets/index.js'
import { workoutDateSheet, workoutDurationSheet } from '@domains/workout/sheets/index.js'
import { confirmSheet, repeatWorkout } from '@app/sheets.jsx'
import { WorkoutProgressionView, WorkoutMusclesView } from './detail/progression-views.jsx'
import { ShareWorkoutImage, saveFitFile, mediaGoesToo } from './detail/share-image.jsx'

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

export { ShareWorkoutImage, mediaGoesToo } from './detail/share-image.jsx'
export { WorkoutProgressionView, WorkoutMusclesView } from './detail/progression-views.jsx'
`

function rewrite(file, marker, header) {
  const p = path.join(root, file)
  const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/)
  const i = lines.findIndex(l => l.startsWith(marker))
  if (i < 0) throw new Error(marker + ' not found in ' + file)
  fs.writeFileSync(p, header + '\n' + lines.slice(i).join('\n'), 'utf8')
  console.log(file, fs.readFileSync(p, 'utf8').split('\n').length)
}

rewrite(`${dir}/progression-views.jsx`, 'export function WorkoutProgressionView', progHeader)
rewrite(`${dir}/share-image.jsx`, 'export function ShareWorkoutImage', shareHeader)

const p = path.join(root, 'src/domains/workout/sheets/detail-sheets.jsx')
const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/)
const i = lines.findIndex(l => l.startsWith('export function WorkoutDetail'))
if (i < 0) throw new Error('WorkoutDetail not found')
fs.writeFileSync(
  p,
  '// Moved verbatim out of src/app/sheets.jsx (P4). A logged workout\'s detail sheet: progression, muscles, share card and FIT export.\n' +
    detailHeader +
    '\n' +
    lines.slice(i).join('\n'),
  'utf8'
)
console.log('detail-sheets.jsx', fs.readFileSync(p, 'utf8').split('\n').length)
