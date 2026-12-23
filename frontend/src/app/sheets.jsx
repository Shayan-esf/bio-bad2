// The sheet host: the two primitives every sheet is built on, and the single entry point the rest
// of the app imports sheets through. The sheets themselves live next to their domain
// (`domains/<x>/sheets/`); the re-exports below keep one stable path for callers and for the tests
// that mock this module.
import { lazy, Suspense } from 'react'
import { useUI } from '@store/ui/useUI.js'
export { confirmSheet, menuSheet } from './lib/base-sheets.jsx'
const ChallengesView = lazy(() => import('@domains/challenges/components/ChallengesView.jsx'))
const TodayGoalDetailSheet = lazy(() => import('@domains/today/features/daily-goals/TodayGoalDetailSheet.jsx'))

export { bwSheet, weighInsSheet, bwDeltaColor, goalSheet, goalHubSheet, legacyGoalSheet } from '@domains/weight/sheets/index.js'
export { barWeightSheet, plateInventorySheet, dumbbellInventorySheet, detailTags, exerciseDetailSheet, exerciseHistorySheet, addToRoutineSheet, customExSheet, deleteCustomEx, exercisePicker, swapActiveWorkoutExercise, equipmentProfileSheet, exConfigSheet, glyphPicker, effortPickerSheet } from '@domains/exercises/sheets/index.js'
export { loadStarterPlan, starterPlanSheet, planToolsSheet, planHasRoutines, exportPlanFile, printWholePlan, importPlanFile, planImportSheet } from '@domains/plan/sheets/index.js'
export { importFromApp, importSportsWatchFile, importFromHevy, dayOverrideSheet, dayNoteSheet, dayAssignSheet, workoutDateSheet, workoutDurationSheet, workoutDetailSheet, calendarSheet, WorkoutRow, DayNoteRow, startFlow, beginWorkout, repeatWorkout, logPastWorkoutSheet, completePastWorkoutDirectly, addRoutineToSessionSheet, exerciseNoteSheet, setNoteSheet, sessionNoteSheet, sessionMediaSheet, renameWorkoutSheet, supersetSheet, workoutCompleteSheet, saveWorkoutEdits, exitWorkoutEdit, setsLine, finishWorkout, finishWorkoutSheet, oneRepMaxSheet } from '@domains/workout/sheets/index.js'
export { addDeviceDataMessage, addDeviceSetupMessage, askAddDeviceData } from '@domains/auth/sheets/index.js'

const ui = () => useUI.getState()

export const challengesSheet = () => ui().openSheet(close => (
  <Suspense fallback={null}>
    <ChallengesView isSheet={true} onClose={close} />
  </Suspense>
))

export const todayGoalDetailSheet = () => ui().openSheet(close => (
  <Suspense fallback={null}>
    <TodayGoalDetailSheet close={close} />
  </Suspense>
), { cls: 'today-goal-sheet-full' })

