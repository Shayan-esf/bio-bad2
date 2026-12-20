import { t } from '@shared/lib/i18n/i18n-core.js'
import { stampWorkout } from '@domains/sync/lib/sync-merge.js'
import { useStore } from '@store/core/useStore.js'
import { sameWorkout } from '@domains/workout/lib/workout-date.js'

/* The one question the finish sheet asks back: how the session felt. It lands on the stored record
   the moment a chip is pressed, and pressing the active chip clears it again. */
export function useFinishFeel({ w, isFa }) {
  const update = useStore(s => s.update)
  const feel = useStore(s => s.S.workouts.find(item => sameWorkout(item, w))?.feel ?? null)
  const selectFeel = fId => {
    update(s => {
      const item = s.workouts.find(record => sameWorkout(record, w))
      if (!item) return
      item.feel = item.feel === fId ? null : fId
      stampWorkout(item)
    })
    useStore.getState().autoBackupNow?.()
  }

  const FEEL_ITEMS = [
    { id: 'peak', label: t("Peak"), icon: 'bolt', tone: 'emerald' },
    { id: 'good', label: t("Focused"), icon: 'check', tone: 'blue' },
    { id: 'normal', label: t("Standard"), icon: 'sparkles', tone: 'indigo' },
    { id: 'tough', label: t("Heavy"), icon: 'flame', tone: 'peach' },
  ]

  return { feel, selectFeel, FEEL_ITEMS }
}
