import { removeActiveExercise } from '../lib/workout-set-ops.js'
import { markAllSetsDone } from '../lib/history/backfill.js'
import { sessionNoProg } from '../lib/session-noprog.js'
import { fmtRest } from '../lib/progression/duration.js'
import { openRemoveExerciseSheet } from '../components/active/RemoveExerciseSheet.jsx'
import { workoutSettingsSheet } from '../components/WorkoutSettingsSheet.jsx'
import { menuSheet, confirmSheet, sessionNoteSheet, renameWorkoutSheet, addRoutineToSessionSheet, workoutCompleteSheet } from '@app/sheets.jsx'
import { exerciseNameText } from '@shared/lib/i18n/format.js'
import { exOr } from '@domains/exercises/lib/exercises.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { useStore } from '@store/core/useStore.js'

/**
 * The header ⋮ and the exercise-level remove: what this session can be switched to, added to,
 * renamed, excluded from progression, discarded, or have an exercise taken out of it.
 */
export function useWorkoutMenus({ A, S, update, nav, editing, workoutView, LAYOUT_LABEL, openLayoutMenu, addExercise, noProgSwitchable, toggleSessionNoProg, unit, cur, focusPointerEpoch, progressHighWater, stopRest, stopWork }) {
  // Logging a past workout (#284): the sets were done days ago, so one tap ticks them all and
  // offers the finish, the same sheet the last set of a live session opens. What went
  // differently is still edited on the rows before finishing.
  const markAllDone = () => {
    update(s => { if (s.active) s.active.entries = markAllSetsDone(s.active.entries) }, true)
    const fresh = useStore.getState().S.active
    // Ticked here rather than row by row: without this, unticking and reticking one of them
    // would count as new progress and replay the flow a first tick runs.
    if (fresh) progressHighWater.current = fresh.entries.map(e => e.sets.filter(s => s.done).length)
    workoutCompleteSheet()
  }
  // Ending the session without saving it. The ⋯ menu's last item since the header's ✕ became the
  // ⌄ that only leaves the screen (v1.3.11).
  const discardWorkout = () => confirmSheet({
    title: t('Discard workout?'), message: t('The sets you logged in this session will be lost.'), confirmText: t('Discard'), danger: true,
    onConfirm: () => { update(s => { s.active = null }); stopRest(); stopWork(); nav('/home') },
  })
  // The header ⋮, in groups: the settings you change at the gym first (their own sheet, the same
  // values as Settings), then what to add, what to change about this workout, and Discard last.
  // Layout here stays this session's own (s.active.workoutView); the settings sheet's Layout is
  // the saved one.
  const openViewMenu = () => menuSheet({
    sections: [
      { items: [
        { icon: 'gear', accent: true, chevron: true, label: t('Workout settings'),
          sub: [S.restSec > 0 ? t('{0} rest', fmtRest(S.restSec)) : t('No rest timer'), S.sound ? t('Sound') : t('Silent')].join(' · '),
          onClick: workoutSettingsSheet },
      ] },
      { title: t('Add'), items: [
        { icon: 'plusCircle', label: t('Add exercise'), onClick: addExercise },
        !editing && { icon: 'clipboard', label: t('Add routine'), sub: t('Bring another routine into this session'), onClick: addRoutineToSessionSheet },
      ] },
      { title: t('This workout'), items: [
        A.backfill && A.entries.length > 0 && { icon: 'checkCircle', label: t('Mark all sets done'), onClick: markAllDone },
        { icon: 'pencil', label: t('Rename workout'), onClick: renameWorkoutSheet },
        { icon: 'layout', label: t('Layout'), sub: LAYOUT_LABEL[workoutView] || LAYOUT_LABEL.cards, onClick: openLayoutMenu },
        { icon: 'note', label: A.note ? t('Edit session note') : t('Add session note'), onClick: sessionNoteSheet },
        noProgSwitchable && { icon: 'chartLineSlash', label: t('Don’t count for progression'), sub: t('Every exercise in this workout'), on: sessionNoProg(A), onClick: toggleSessionNoProg },
      ] },
      { items: [
        !editing && { icon: 'trash', label: t('Discard workout'), danger: true, onClick: discardWorkout },
      ] },
    ],
  })

  // Remove a whole exercise from the session. The confirmation always asks first; in a
  // superset it asks WHICH exercise of the group to remove.
  const removeExercise = idx => { focusPointerEpoch.current++; removeActiveExercise(idx) }
  const confirmRemoveExercise = idx => {
    const e = A.entries[idx]
    if (!e) return
    const hasDone = (e.sets || []).some(s => s.done)
    confirmSheet({
      title: t('Remove {0}?', exerciseNameText(exOr(e.id))),
      message: hasDone
        ? t('The sets you logged for this exercise in this session will be lost.')
        : t('This removes the exercise from your current session.'),
      confirmText: t('Remove'), danger: true, onConfirm: () => removeExercise(idx)
    })
  }
  const removeExerciseSheet = () => openRemoveExerciseSheet({ unit, entries: A.entries, cur, onConfirm: confirmRemoveExercise })

  return { discardWorkout, openViewMenu, confirmRemoveExercise, removeExerciseSheet }
}
