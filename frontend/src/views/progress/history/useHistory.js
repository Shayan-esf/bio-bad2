import { useState, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { exerciseHistory } from '@domains/exercises/lib/exercise-history.js'
import {
  historyRows, exerciseRecordsOf, progressionCounts, filterExerciseRecords,
  muscleChipsFor, chartPointsFor,
} from '@domains/stats/lib/history-records.js'
import { evaluateWorkoutPrBadges } from '@domains/badges/lib/badges-model.js'

export function useHistory({}) {
  const nav = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const S = useStore(s => s.S)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'
  const unit = S?.unit || 'kg'
  const displayUnit = isFa ? (unit === 'kg' ? 'ک‌گ' : unit) : unit
  const workouts = S?.workouts || []
  const count = workouts.length

  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  const paramTab = searchParams.get('tab')
  const activeTab = paramTab === 'records' || paramTab === 'calculator' ? paramTab : 'sessions'
  const [q, setQ] = useState('')
  const [selectedMuscle, setSelectedMuscle] = useState('all')
  const [selectedExId, setSelectedExId] = useState(null)
  const [preferredMetric, setChartMetric] = useState('e1rm')
  const [progressionType, setProgressionType] = useState('all') // 'all' | 'weight' | 'volume' | 'maintained'

  const switchTab = tab => {
    if (tab === activeTab) return
    setSearchParams(params => {
      const next = new URLSearchParams(params)
      if (tab === 'sessions') next.delete('tab')
      else next.set('tab', tab)
      return next
    }, { replace: true })
  }

  const rows = useMemo(() => historyRows(S), [S])

  const exerciseRecords = useMemo(() => exerciseRecordsOf(S, workouts), [workouts, S])

  // Distinct progression metrics
  const { weightGainsCount, volumeGainsCount, maintainedCount, totalSetsSum, top1RM } = progressionCounts(exerciseRecords)
  const topLiftRecord = exerciseRecords[0]

  // Filtered exercises by search, muscle & overload type
  const filteredExercises = useMemo(
    () => filterExerciseRecords(exerciseRecords, { q, selectedMuscle, progressionType }),
    [exerciseRecords, q, selectedMuscle, progressionType]
  )

  // Muscle chips
  const muscleChips = useMemo(() => muscleChipsFor(exerciseRecords, isFa), [exerciseRecords, isFa])

  const workoutPrBadgeScopes = useMemo(
    () => evaluateWorkoutPrBadges(S),
    [S]
  )

  // Active chart exercise calculation
  const currentChartEx = exerciseRecords.find(r => r.id === selectedExId)
    || exerciseRecords.find(r => r.best1rm > 0)
    || exerciseRecords[0]
  const currentChartExId = currentChartEx?.id
  const historyData = useMemo(() => {
    return currentChartExId ? exerciseHistory(S, currentChartExId, { limit: Infinity }) : null
  }, [S, currentChartExId])
  const chartMetric = (preferredMetric === 'e1rm' && !historyData?.e1rmPoints.length)
    || (preferredMetric === 'volume' && historyData?.mode !== 'reps') ? 'weight' : preferredMetric

  const chartPoints = useMemo(
    () => chartPointsFor(historyData, chartMetric, { isFa, unit, displayUnit }),
    [historyData, chartMetric, isFa, unit, displayUnit]
  )

  const num = v => (isFa ? toPersianDigits(v) : v)
  const weight = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))

  return {
    nav,
    toast,
    isFa,
    unit,
    displayUnit,
    count,
    showShareDialog,
    setShowShareDialog,
    showInfoDialog,
    setShowInfoDialog,
    activeTab,
    switchTab,
    q,
    setQ,
    selectedMuscle,
    setSelectedMuscle,
    setSelectedExId,
    chartMetric,
    setChartMetric,
    progressionType,
    setProgressionType,
    rows,
    exerciseRecords,
    weightGainsCount,
    volumeGainsCount,
    maintainedCount,
    totalSetsSum,
    top1RM,
    topLiftRecord,
    filteredExercises,
    muscleChips,
    workoutPrBadgeScopes,
    currentChartExId,
    currentChartEx,
    historyData,
    chartPoints,
    num,
    weight,
  }
}
