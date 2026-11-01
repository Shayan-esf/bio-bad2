import { useEffect, useRef } from 'react'
import { getHoldAt, setHoldAt } from '../lib/workout-set-ops.js'
import { unlock } from '@app/lib/sound.js'
import { exOr, isMachineExercise } from '../../exercises/lib/exercises.js'
import { exerciseNameText } from '@shared/lib/i18n/format.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'

// A timed set is held, not typed. The work timer records what was actually held — an early
// finish logs 0:38 of a 0:45 target rather than crediting the full prescription — and then checks
// the set off through the normal path, so rest, supersets and the finish prompt all behave
// exactly as they do for a reps set. A hold restored after a reload is bound to this screen here.
export function useWorkoutHold({ A, S, editing, mutEntry, toggle }) {
  const startTimed = (idx, i, onFocusProgress) => {
    if (editing) return
    const e = A.entries[idx]
    // This tap may be the only one before the hold's countdown beeps (a timed first exercise):
    // get the audio context running while it still counts as a gesture (iOS, #152).
    unlock(S.sound)
    // How long to hold: the row's own seconds, unless it is carrying a plan from a hold that was
    // displaced before it finished. `sec` on a timed row is both the plan and the log, so writing
    // what a part-held set managed would otherwise become the next hold's target — 3 seconds of a
    // 30 second plank, and every hold after it is 3 seconds. planSec keeps the plan aside until
    // the row is held to the end, ticked, or given a duration you typed yourself, and it never
    // reaches S.workouts (lib/workout/finish-workout.js).
    const plan = (!e.sets[i].done && e.sets[i].planSec) || (e.sets[i].min ? e.sets[i].min * 60 : e.sets[i].sec) || 45
    const owner = { idx, i }
    useUI.getState().startWork(plan, exerciseNameText(exOr(e.id)), holdDone(owner, plan, onFocusProgress), { idx, i, id: e.id })
    // After startWork: a hold it displaced has already written its seconds to its own row.
    setHoldAt({ owner, idx, i })
  }
  // What a hold hands back to its row: on its end, its Done, or a rest displacing it. Also bound
  // again to a hold restored after a reload (useUI.bindWork, below).
  const holdDone = (owner, plan, onFocusProgress) => (elapsed, { abandoned = false, chimed = false } = {}) => {
    const { idx } = owner
    // The row may have moved while the hold ran (a set copied or removed above it): write to
    // where it is now. holdAt is that place (deleteActiveSet, copyActiveSet).
    const at = getHoldAt()
    const mine = at?.owner === owner
    const i = mine ? at.i : owner.i
    if (mine) setHoldAt(null)
    // A hold a rest displaced (useUI.abandonWork: a set ticked on another row, or another
    // exercise) keeps its seconds and nothing else. It is not a finish: the row stays unticked
    // and starts no rest, because the rest that displaced the hold is already counting down —
    // and the plan it was held against is put aside so the row still knows what it is asking for.
    if (abandoned) {
      // A row ticked by hand while its hold ran comes through here too — toggle starts the rest
      // that displaces the hold, so the hand-back lands on a row that is already ticked. It
      // still wants the seconds (that is what was held, not the target), but a finished row has
      // no use for a plan set aside.
      mutEntry(idx, en => {
        if (en.sets[i].planSec == null && !en.sets[i].done) en.sets[i].planSec = plan
        en.sets[i].sec = elapsed
        if (en.sets[i].min != null || isMachineExercise(exOr(en.id), en.target)) {
          en.sets[i].min = Math.round(elapsed / 60) || (elapsed > 0 ? 1 : 0)
        }
      })
      return
    }
    mutEntry(idx, en => {
      en.sets[i].sec = elapsed
      if (en.sets[i].min != null || isMachineExercise(exOr(en.id), en.target)) {
        en.sets[i].min = Math.round(elapsed / 60) || (elapsed > 0 ? 1 : 0)
      }
      delete en.sets[i].planSec
    })
    if (!useStore.getState().S.active.entries[idx].sets[i].done) toggle(idx, i, undefined, { quiet: chimed, onFocusProgress })
  }
  // A hold that came back from a reload has no handler yet: this screen gives it its own.
  const holdDoneRef = useRef(holdDone)
  holdDoneRef.current = holdDone
  useEffect(() => {
    useUI.getState().bindWork?.(wk => {
      // From here on it is tracked like a hold started on this screen (holdAt), so a set copied or
      // removed above it moves it along.
      const owner = { idx: wk.owner.idx, i: wk.owner.i }
      setHoldAt({ owner, idx: owner.idx, i: owner.i })
      return (...a) => holdDoneRef.current(owner, wk.total)(...a)
    })
  }, [])
  return { startTimed }
}
