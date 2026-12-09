import { copyActiveSet } from './workout-set-ops.js'
import { canMoveActiveWorkoutEntry } from './active-workout-order.js'
import { openExerciseRest, openProgressionSettings, routineUpdateFor } from './exercise-sheets.js'

// One prop object per entry so the card and list layouts share the exact same wiring. The
// exercise-level actions (swap, move, remove) address the entry itself, so the "more" menu of
// a superset member acts on that member, not on whatever the marker happens to point at.
// `ctx` is the screen's own handler bundle (useWorkoutSetOps, useWorkoutToggle, useWorkoutMenus).
export function blockPropsFor(idx, ctx) {
  const { editing, A, S, work, update, toggle, startTimed, routineKeepsOut, confirmRemoveExercise,
    setField, mutEntry, addSet, removeSet, addWarmup, removeWarmup, removeSetAt, moveUnitAt, swapExercise, setNoProg } = ctx
  return {
    editing,
    onSwap: () => swapExercise(idx),
    onMoveUp: () => moveUnitAt(idx, -1, true),
    onMoveDown: () => moveUnitAt(idx, 1, true),
    canMoveUp: canMoveActiveWorkoutEntry(A, idx, -1),
    canMoveDown: canMoveActiveWorkoutEntry(A, idx, 1),
    onRemoveExercise: () => confirmRemoveExercise(idx),
    busy: !!work,
    onToggle: (i, onFocusProgress, options) => toggle(idx, i, undefined, { ...options, onFocusProgress }),
    onToggleSide: (i, side, onFocusProgress) => toggle(idx, i, side, { onFocusProgress }),
    onField: (i, f, v) => setField(idx, i, f, v),
    onMutateSet: (i, fn) => mutEntry(idx, entry => { entry.sets[i] = fn(entry.sets[i]) }),
    onAddSet: () => addSet(idx),
    onRemoveSet: () => removeSet(idx),
    onAddWarmup: () => addWarmup(idx),
    onRemoveWarmup: () => removeWarmup(idx),
    onRemoveSetAt: i => removeSetAt(idx, i),
    onCopySetAt: i => copyActiveSet(idx, i),
    onStartTimed: (i, onFocusProgress) => startTimed(idx, i, onFocusProgress),
    onProgressionSettings: editing ? null : () => openProgressionSettings(update, idx),
    onRest: editing ? null : () => openExerciseRest(update, idx),
    onNoProg: routineKeepsOut(A.entries[idx]) ? null : on => setNoProg(idx, on),
    routineUpdate: routineUpdateFor(update, A, S, editing, idx),
  }
}
