import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'
import { NOTE_MAX } from '@domains/workout/lib/history/history.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { nav, closeThenNav } from '@app/lib/nav.js'
import { sameWorkout } from '@domains/workout/lib/workout-date.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'
import { editCompletedSession } from '@domains/workout/lib/session-edit.js'
import { saveSessionAsRoutine } from '@domains/workout/lib/session-routines.js'
import { workoutFit, fitFileName } from '@domains/workout/lib/history/fit-export.js'
import { workoutText } from '@domains/workout/lib/workout-text.js'
import { copyText } from '@app/lib/clipboard.js'
import { workoutDateSheet, workoutDurationSheet } from '@domains/workout/sheets/index.js'
import { confirmSheet, repeatWorkout } from '@app/sheets.jsx'
import { ShareWorkoutImage, saveFitFile, mediaGoesToo } from './share-image.jsx'

const S = () => useStore.getState().S
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

/* The buttons at the foot of a logged workout, plus the three export/share handlers. Each of
   the "leaves this sheet" actions first flushes the note (saveNote) and then re-bases the
   unmount flush on the saved text (initial.current), so closing through the back gesture does
   not stamp the workout a second time. */
export function useWorkoutDetailActions({ w, st, close, update, note, nameOf, saveNote, latest, initial }) {
  // Copied with the note as it stands in the box, which may not be saved yet.
  const copyAsText = async () => {
    const rec = { ...(st.workouts.find(x => sameWorkout(x, w)) || w), note: note.trim() }
    toast(await copyText(workoutText(rec, { unit: st.unit, nameOf, speedUnit: speedUnitOf(st) })) ? t('Copied') : t('Could not copy'))
  }
  // A Garmin .fit activity (#447) of the saved record, for Garmin Connect's Import Data.
  const exportFit = () => {
    const rec = st.workouts.find(x => sameWorkout(x, w)) || w
    let bytes
    try { bytes = workoutFit(rec, { unit: st.unit, version: __APP_VERSION__ }) }
    catch (e) { toast(t('Could not create the file')); return }
    saveFitFile(new Blob([bytes], { type: 'application/vnd.ant.fit' }), fitFileName(rec))
  }
  const shareAsImage = () => {
    const rec = st.workouts.find(x => sameWorkout(x, w)) || w
    ui().openSheet(c2 => <ShareWorkoutImage w={rec} nameOf={nameOf} close={c2} />)
  }

  const editWorkout = () => {
    saveNote()
    initial.current = latest.current.trim().slice(0, NOTE_MAX)
    try { update(state => { editCompletedSession(state, w) }); closeThenNav(close, '/workout') }
    catch (error) { toast(t(error.message)) }
  }
  const repeatToday = () => {
    saveNote()
    initial.current = latest.current.trim().slice(0, NOTE_MAX)
    repeatWorkout(w, close)
  }
  const changeDate = () => {
    saveNote()
    initial.current = latest.current.trim().slice(0, NOTE_MAX)
    workoutDateSheet(w, close)
  }
  const changeDuration = () => {
    saveNote()
    initial.current = latest.current.trim().slice(0, NOTE_MAX)
    workoutDurationSheet(w, close)
  }
  const saveAsRoutine = () => confirmSheet({
    title: t('Save as routine?'),
    message: t('Create an independent routine from these exercise targets. Your workout history is kept.'),
    confirmText: t('Save'),
    onConfirm: () => {
      let id
      try { update(s => { id = saveSessionAsRoutine(s, w, w.name) }) }
      catch (e) { toast(t(e.message)); return }
      close()
      nav('/plan/r/' + id)
    }
  })
  const deleteWorkout = () => confirmSheet({
    title: t('Delete workout?'),
    message: t('This removes it from your history for good.') + mediaGoesToo(S().workouts.find(x => sameWorkout(x, w))),
    confirmText: t('Delete'),
    danger: true,
    onConfirm: () => {
      update(s => { s.workouts = s.workouts.filter(x => !sameWorkout(x, w)) })
      close()
      toast(t('Workout deleted'))
    }
  })

  return { copyAsText, exportFit, shareAsImage, editWorkout, repeatToday, changeDate, changeDuration, saveAsRoutine, deleteWorkout }
}
