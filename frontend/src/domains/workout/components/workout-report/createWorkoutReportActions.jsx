import { NOTE_MAX } from '@domains/workout/lib/history/history.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { sameWorkout } from '@domains/workout/lib/workout-date.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'
import { editCompletedSession } from '@domains/workout/lib/session-edit.js'
import { saveSessionAsRoutine } from '@domains/workout/lib/session-routines.js'
import { workoutFit, fitFileName } from '@domains/workout/lib/history/fit-export.js'
import { workoutText } from '@domains/workout/lib/workout-text.js'
import { copyText } from '@app/lib/clipboard.js'
import { workoutDateSheet, workoutDurationSheet } from '@domains/workout/sheets/index.js'
import { confirmSheet, repeatWorkout } from '@app/sheets.jsx'
import { ShareWorkoutImage, saveFitFile, mediaGoesToo } from '../../sheets/detail/share-image.jsx'

/* The report's handlers, built after the "workout not found" early return, so this is a plain
   factory rather than a hook. Each of the "leaves this page" actions first flushes the note
   (saveNote) and then re-bases the unmount flush on the saved text (initial.current), so
   closing through the back gesture does not stamp the workout a second time. */
export function createWorkoutReportActions({ w, st, note, nameOf, update, toast, ui, navigate, saveNote, latest, initial, onShare }) {
  // Copied with the note as it stands in the box, which may not be saved yet.
  const copyAsText = async () => {
    const rec = { ...(st.workouts.find(x => sameWorkout(x, w)) || w), note: note.trim() }
    toast(await copyText(workoutText(rec, { unit: st.unit, nameOf, speedUnit: speedUnitOf(st) })) ? t('Copied') : t('Could not copy'))
  }

  const exportFit = () => {
    const rec = st.workouts.find(x => sameWorkout(x, w)) || w
    let bytes
    try { bytes = workoutFit(rec, { unit: st.unit, version: __APP_VERSION__ }) }
    catch { toast(t('Could not create the file')); return }
    saveFitFile(new Blob([bytes], { type: 'application/vnd.ant.fit' }), fitFileName(rec))
  }

  const shareAsImage = () => {
    if (onShare) {
      onShare()
      return
    }
    const rec = st.workouts.find(x => sameWorkout(x, w)) || w
    ui.openSheet(c2 => <ShareWorkoutImage w={rec} nameOf={nameOf} close={c2} />)
  }

  const editWorkout = () => {
    saveNote()
    initial.current = latest.current.trim().slice(0, NOTE_MAX)
    try {
      update(state => { editCompletedSession(state, w) })
      navigate('/workout')
    } catch (error) {
      toast(t(error.message))
    }
  }

  const repeatToday = () => {
    saveNote()
    initial.current = latest.current.trim().slice(0, NOTE_MAX)
    repeatWorkout(w, () => navigate('/workout'))
  }

  const changeDate = () => {
    saveNote()
    initial.current = latest.current.trim().slice(0, NOTE_MAX)
    workoutDateSheet(w, () => {})
  }

  const changeDuration = () => {
    saveNote()
    initial.current = latest.current.trim().slice(0, NOTE_MAX)
    workoutDurationSheet(w, () => {})
  }

  const saveAsRoutine = () => confirmSheet({
    title: t('Save as routine?'),
    message: t('Creates a new routine with these exercises and sets.'),
    confirmText: t('Save'),
    onConfirm: () => {
      let routineId
      try {
        update(s => { routineId = saveSessionAsRoutine(s, w, w.name) })
      } catch (e) {
        toast(t(e.message))
        return
      }
      navigate('/plan/r/' + routineId)
    }
  })

  const deleteWorkout = () => confirmSheet({
    title: t('Delete workout?'),
    message: t('This removes it from your history for good.') + mediaGoesToo(st.workouts.find(x => sameWorkout(x, w))),
    confirmText: t('Delete'),
    danger: true,
    onConfirm: () => {
      update(s => { s.workouts = s.workouts.filter(x => !sameWorkout(x, w)) })
      toast(t('Workout deleted'))
      navigate(-1)
    }
  })

  return { copyAsText, exportFit, shareAsImage, editWorkout, repeatToday, changeDate, changeDuration, saveAsRoutine, deleteWorkout }
}
