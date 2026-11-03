import { useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { sameWorkout } from '@domains/workout/lib/workout-date.js'

/* The one question the finish sheet asks back: how the session felt. It lands on the stored record
   the moment a chip is pressed, and pressing the active chip clears it again. */
export function useFinishFeel({ w, isFa }) {
  const update = useStore(s => s.update)
  const [feel, setFeel] = useState(w.feel || null)
  const selectFeel = (fId) => {
    const next = feel === fId ? null : fId
    setFeel(next)
    update(s => {
      const item = s.workouts.find(x => x.id === w.id || sameWorkout(x, w))
      if (item) item.feel = next
    })
    useStore.getState().autoBackupNow?.()
  }

  const FEEL_ITEMS = [
    { id: 'peak', label: isFa ? 'فراتر از انتظار' : 'Peak', icon: 'bolt', tone: 'emerald' },
    { id: 'good', label: isFa ? 'خوب و با تمرکز' : 'Focused', icon: 'check', tone: 'blue' },
    { id: 'normal', label: isFa ? 'معمولی و روتین' : 'Standard', icon: 'sparkles', tone: 'indigo' },
    { id: 'tough', label: isFa ? 'سنگین و پرفشار' : 'Heavy', icon: 'flame', tone: 'peach' },
  ]

  return { feel, selectFeel, FEEL_ITEMS }
}
