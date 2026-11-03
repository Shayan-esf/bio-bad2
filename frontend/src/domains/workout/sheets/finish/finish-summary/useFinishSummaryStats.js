import { useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { fmtDur, fmtVol } from '@shared/lib/i18n/format.js'
import { setsDone, workSetsDone } from '@domains/workout/lib/history/history.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { loadOfWorkouts, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'

/* What the finished session amounted to: the four hero numbers, the workout context that decides
   which of them carry a real value, and the muscle load that feeds the body map. */
export function useFinishSummaryStats({ w, prs, e1prs }) {
  const st = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'
  const durationStr = w.end && w.start && w.end > w.start ? fmtDur(w.end - w.start) : '—'
  const doneSets = setsDone(w)
  const workSets = workSetsDone(w)
  const warmupSets = Math.max(0, doneSets - workSets)
  const volStr = fmtVol(w.vol, st.unit)
  const prCount = (prs || []).length + (e1prs || []).length

  // Categorize workout context to adapt empty/zero states
  const hasCardioOnly = w.entries?.length > 0 && w.entries.every(e => EXIDX[e.id]?.cat === 'cardio' || EXIDX[e.id]?.subcat === 'cardio')
  const hasBodyweightOnly = w.entries?.length > 0 && !hasCardioOnly && w.entries.every(e => {
    const ex = EXIDX[e.id]
    return ex?.eq === 'bodyweight' || !e.sets?.some(s => s.w > 0)
  })
  const isMobility = w.name?.includes('موبیلیتی') || w.name?.includes('گرم کردن') || w.entries?.some(e => EXIDX[e.id]?.subcat === 'mobility' || EXIDX[e.id]?.subcat === 'stretch')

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
    durationStr,
    doneSets,
    workSets,
    warmupSets,
    volStr,
    prCount,
    hasCardioOnly,
    hasBodyweightOnly,
    isMobility,
    loadMap,
    topMuscles,
  }
}
