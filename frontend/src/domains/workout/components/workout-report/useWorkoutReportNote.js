import { useEffect, useRef, useState } from 'react'
import { NOTE_MAX } from '@domains/workout/lib/history/history.js'
import { sameWorkout } from '@domains/workout/lib/workout-date.js'
import { stampWorkout } from '@domains/sync/lib/sync-merge.js'
import { useSheetKeyboard } from '@shared/hooks/use-sheet-keyboard.js'

/* The report page's session note: it follows the stored record when that changes, writes back
   on blur, and still flushes on unmount for the cases that never blur (back gesture, route
   change). Same rules as the sheet's copy, hence the identical bodies. */
export function useWorkoutReportNote({ w, update }) {
  const [note, setNote] = useState(w?.note || '')
  const noteRef = useRef(null)
  const onNoteFocus = useSheetKeyboard(noteRef)

  // Sync note
  useEffect(() => {
    if (w?.note != null) setNote(w.note)
  }, [w?.note])

  const saveNote = () => {
    if (!w) return
    update(s => {
      const rec = s.workouts.find(x => sameWorkout(x, w))
      if (!rec) return
      const text = note.trim().slice(0, NOTE_MAX)
      if (text === (rec.note || '')) return
      if (text) rec.note = text
      else delete rec.note
      stampWorkout(rec)
    })
  }

  const latest = useRef(note)
  latest.current = note
  const initial = useRef(w?.note || '')
  useEffect(() => () => {
    if (!w) return
    const text = latest.current.trim().slice(0, NOTE_MAX)
    if (text === initial.current) return
    update(s => {
      const rec = s.workouts.find(x => sameWorkout(x, w))
      if (!rec || text === (rec.note || '')) return
      if (text) rec.note = text
      else delete rec.note
      stampWorkout(rec)
    })
  }, [w, update])

  return { note, setNote, noteRef, onNoteFocus, saveNote, latest, initial }
}
