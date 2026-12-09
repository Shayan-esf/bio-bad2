import { deleteActiveSet, removeActiveWarmups } from '../lib/workout-set-ops.js'
import { modeOf, removeLastSet, pairAdjacent, unpairSuperset } from '../lib/history/history.js'
import { canMoveActiveWorkoutUnit, moveActiveWorkoutUnit, canMoveActiveWorkoutEntry, moveActiveWorkoutEntry } from '../lib/active-workout-order.js'
import { sessionNoProg, setSessionNoProg, setEntryNoProg } from '../lib/session-noprog.js'
import { swapActiveWorkoutExercise } from '@app/sheets.jsx'
import { applySetField, applyAddSet, applyAddWarmup } from '../lib/workout-set-field.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'

/**
 * Every mutation the session screen makes to a set, an exercise or the order of units, plus the
 * "don't count for progression" switches. Handlers only — the screen keeps the subscriptions and
 * the store-write rules; `mutEntry` is the single path into the store for row edits.
 */
export function useWorkoutSetOps({ A, S, update, editing, focusMode, cur, isSuperset, focusPointerEpoch, lastCur, progressHighWater }) {
  const mutEntry = (idx, fn) => update(s => { fn(s.active.entries[idx], s) }, true)
  const setField = (idx, i, field, v) => mutEntry(idx, (e, s) => applySetField(e, s, i, field, v))
  const modeAt = idx => modeOf({ ...(A.entries[idx].target || {}), id: A.entries[idx].id })
  const addSet = idx => mutEntry(idx, e => applyAddSet(e))
  const removeSet = idx => mutEntry(idx, e => { e.sets = removeLastSet(e.sets) })
  const addWarmup = idx => mutEntry(idx, e => applyAddWarmup(e, S))
  const removeWarmup = idx => removeActiveWarmups(idx, { editing })
  // The set-number menu's Remove and the swipe both go through deleteActiveSet, Undo and all.
  const removeSetAt = (idx, i) => deleteActiveSet(idx, i, { editing })
  const pairAt = (first, second) => update(s => {
    if (focusMode) focusPointerEpoch.current++
    s.active.entries = pairAdjacent(s.active.entries, first, second)
  })
  const unpairAt = idx => update(s => {
    if (focusMode) focusPointerEpoch.current++
    s.active.entries = unpairSuperset(s.active.entries, idx)
  })
  const onPairPrev = !isSuperset && cur > 0 ? () => pairAt(cur - 1, cur) : null
  const onPairNext = !isSuperset && cur < A.entries.length - 1 ? () => pairAt(cur, cur + 1) : null
  // `member`: the exercise ⋯ menu's move, which reorders a superset member inside its superset
  // (lib/workout/active-workout-order.js moveActiveWorkoutEntry). The buttons below the exercise move the
  // whole unit. Both return the same index permutation, so everything below remaps the same way.
  const moveUnitAt = (at, direction, member = false) => {
    const ui = useUI.getState()
    const active = useStore.getState().S.active
    const canMove = member ? canMoveActiveWorkoutEntry : canMoveActiveWorkoutUnit
    if (ui.work || !canMove(active, at, direction)) return
    // Invalidate an old timed callback before indexes shift. A running rest is not cancelled:
    // it belongs to an exercise (timer.forIdx), and that exercise only changes position.
    ui.stopWork()
    focusPointerEpoch.current++
    update(s => {
      const moved = (member ? moveActiveWorkoutEntry : moveActiveWorkoutUnit)(s.active, at, direction)
      if (!moved) return
      // The marker follows its unit: the superset card's scroll must not read that as a move.
      lastCur.current = s.active.cur
      progressHighWater.current = moved.indices.map(index => progressHighWater.current[index])
      const rest = useUI.getState().timer
      if (rest && rest.forIdx != null) {
        const forIdx = moved.indices.indexOf(rest.forIdx)
        if (forIdx >= 0) useUI.setState({ timer: { ...rest, forIdx } })
      }
    }, true)
  }

  const moveCurrentUnit = direction => moveUnitAt(cur, direction)

  // "Don't count for progression" from an exercise's ⋯ menu (Discord, asierlama: an injury day).
  // It stamps the entry's `noProg`, the flag a deload routine freezes onto its entries: the saved
  // workout keeps it (finish-workout.js), and the next prescription and "last time" read past
  // this entry (history.js entryExcluded). This exercise, this session; the routine is untouched.
  // Unlike a deload's, its rows keep the prescription through any rebuild (builtOutOfProgression),
  // so switching it off again leaves the numbers this session should count at. Counting one
  // exercise again also ends "the whole workout" from the header ⋮ (lib/workout/session-noprog.js).
  const setNoProg = (idx, on) => update(s => setEntryNoProg(s.active, idx, on))
  // A deload or rehab routine keeps its own exercises out (RoutineEdit). That is the routine's
  // setting, so its entries get the marker but no switch.
  const routineKeepsOut = e => !!e?.rid && S.routines.some(r => r.id === e.rid && r.excludeFromProgression === true)
  // The same for the whole session from the header ⋮ (Discord, asierlama: "exclude the current
  // workout" on an injury day): every exercise gets the marker, and one added later joins them.
  // Absent when a deload or rehab routine already keeps every exercise out, since nothing is left
  // for the switch to change. Off counts them all again, apart from those.
  const noProgSwitchable = !A.entries.length || A.entries.some(e => !routineKeepsOut(e))
  const toggleSessionNoProg = () => update(s => setSessionNoProg(s.active, !sessionNoProg(s.active), routineKeepsOut))

  const swapExercise = idx => {
    if (focusMode) focusPointerEpoch.current++
    swapActiveWorkoutExercise(idx)
  }

  return {
    mutEntry, setField, modeAt, addSet, removeSet, addWarmup, removeWarmup, removeSetAt,
    pairAt, unpairAt, onPairPrev, onPairNext, moveUnitAt, moveCurrentUnit,
    setNoProg, routineKeepsOut, noProgSwitchable, toggleSessionNoProg, swapExercise,
  }
}
