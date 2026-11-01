// Removing a routine exercise with undo. Store-coupled, so it lives with the view rather than
// in the store-free domain lib (domains/workout/lib/routine-edit.js holds the pure reorder).

import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { exerciseNameText } from '@shared/lib/i18n/format.js'
import { exOr } from '@domains/exercises/lib/exercises.js'
import { cleanupSg } from '@domains/workout/lib/history/history.js'
import { markEntryUndone } from '@domains/sync/lib/sync-merge.js'

/**
 * Takes exercise `i` out of routine `routineId` with an Undo (the row's swipe and the exercise
 * sheet's Remove). While the routine's exercises are still what the removal left, Undo puts the
 * list back as it was, superset links included (a partner left alone loses its link, cleanupSg).
 * Once something else changed them, the exercise goes back in at its old place.
 */
export function removeRoutineExercise(routineId, i) {
  const st = useStore.getState()
  const routine = st.S.routines.find(x => x.id === routineId)
  const slot = routine?.ex?.[i]
  if (!slot) return false
  const before = structuredClone(routine.ex)
  const base = Number(routine._f?.ex) || 0
  st.update(s => {
    const ex = s.routines.find(x => x.id === routineId)?.ex
    if (!ex) return
    ex.splice(i, 1); cleanupSg(ex)
  })
  const now = useStore.getState().S.routines.find(x => x.id === routineId)
  const after = JSON.stringify(now?.ex)
  const del = Number(now?._f?.ex) || 0
  useUI.getState().toast(t('“{0}” left the routine.', exerciseNameText(exOr(slot.id))),
    { action: t('Undo'), onAction: () => undoRemoveRoutineExercise({ routineId, i, before, after, base, del }) })
  return true
}

export function undoRemoveRoutineExercise({ routineId, i, before, after, base, del }) {
  if (!useStore.getState().S.routines.some(x => x.id === routineId)) {
    useUI.getState().toast(t('Too late, that one’s gone'))
    return false
  }
  useStore.getState().update(s => {
    const routine = s.routines.find(x => x.id === routineId)
    // Put back exactly, so a change another device made to these exercises before it saw the
    // removal still wins (lib/sync/sync-merge.js, "Undo").
    if (JSON.stringify(routine.ex) === after) { routine.ex = structuredClone(before); if (del) markEntryUndone(routine, 'ex', base, del); return }
    routine.ex.splice(Math.min(i, routine.ex.length), 0, structuredClone(before[i]))
    cleanupSg(routine.ex)
  })
  return true
}
