// The training session: the main workout screen and its fullscreen focus mode.
// The screen itself is WorkoutActive (rendering an ExerciseBlock per entry); the set operations
// (delete/undo/copy/remove, set numbering, row refs) live in WorkoutSetOps.js and are re-exported
// here so the views barrel and the tests keep importing them from this file.
import { useStore } from '@store/core/useStore.js'
import StartChooser from './StartChooser.jsx'
import { ActiveWorkout } from './WorkoutActive.jsx'

export { setNumberAt, deleteActiveSet, undoDeleteSet, copyActiveSet, removeActiveExercise } from '@domains/workout/lib/workout-set-ops.js'

export default function Workout() {
  const active = useStore(s => s.S.active)
  return active ? <ActiveWorkout /> : <StartChooser />
}
