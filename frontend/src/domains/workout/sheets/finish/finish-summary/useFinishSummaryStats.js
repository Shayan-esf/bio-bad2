import { useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { setsDone } from '@domains/workout/lib/history/history.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { loadOfWorkouts, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'

/* Shared context and muscle load for the finished session. */
export function useFinishSummaryStats({ w, prs, e1prs }) {
  const st = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'
  const doneSets = setsDone(w)
  const prCount = (prs || []).length + (e1prs || []).length

  // Top trained muscles from loadOfWorkouts
  const loadMap = useMemo(() => loadOfWorkouts([w]), [w])
  const topMuscles = useMemo(() => {
    return Object.entries(loadMap || {})
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .filter(([, s]) => s > 0)
      .map(([slug]) => t(MUSCLE_NAME[slug] || slug))
  }, [loadMap])

  return {
    st,
    isFa,
    doneSets,
    prCount,
    loadMap,
    topMuscles,
  }
}
