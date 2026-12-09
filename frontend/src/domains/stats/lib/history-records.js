import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { EXIDX, exOr } from '@domains/exercises/lib/exercises.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { MUSCLE_NAME, MUSCLES, canonicalMuscle } from '@domains/exercises/lib/muscles.js'
import { bestWeightFor, bestWeightForEntry, completedRepsOf } from '@domains/workout/lib/history/history.js'
import { best1RM } from '@domains/workout/lib/progression/onerm.js'
import { hasCompletedWork, isWarmupRow } from '@domains/workout/lib/workout-model.js'
import { dayNoteOf } from '@domains/workout/lib/day-notes.js'

// Newest first: every workout, and in between them the days off you left a note on (#261). A
// note on a day that has a workout too stays in the day sheet; the workout speaks for that day.
export function historyRows(S) {
  const trained = new Set((S.workouts || []).map(w => w?.d))
  const notes = Object.keys(S.dayNotes || {}).filter(d => !trained.has(d)).map(d => ({ d, note: dayNoteOf(S, d) })).filter(x => x.note)
  const rows = [...(S.workouts || []).map(w => ({ d: w.d, w })), ...notes]
  // Stable, so workouts keep the order they are stored in (by day, then start) within a day.
  return rows.map((r, i) => [r, i]).sort((a, b) => (a[0].d < b[0].d ? 1 : a[0].d > b[0].d ? -1 : b[1] - a[1])).map(([r]) => r)
}

// Extract all unique exercises with their best records, 1RM, session-over-session history.
// `targetMuscle` is canonicalised here so the muscle filter compares against body map slugs.
export function exerciseRecordsOf(S, workouts) {
  if (!workouts.length) return []

  const chronological = [...workouts].sort((a, b) => (a.d > b.d ? 1 : a.d < b.d ? -1 : 0))
  const exMap = new Map()

  for (const w of chronological) {
    const completedExercises = new Set()
    for (const entry of w.entries || []) {
      if (!entry.id) continue
      const exId = entry.id
      if (!exMap.has(exId)) {
        const snap = entry.muscleSnapshot || {}
        exMap.set(exId, {
          id: exId,
          name: EXIDX[exId] ? exerciseNameFor(exOr(exId)) : (snap.n || entry.n || exId),
          targetMuscle: canonicalMuscle(EXIDX[exId]?.tg) || canonicalMuscle(EXIDX[exId]?.bp)
            || canonicalMuscle(snap.tg) || '',
          eq: EXIDX[exId]?.eq || snap.eq || '',
          bestWeight: 0,
          bestReps: 0,
          best1rm: 0,
          sessions: 0,
          completedSessions: 0,
          totalSets: 0,
          totalVolume: 0,
          lastDate: w.d,
          sessionHistory: [],
        })
      }

      const record = exMap.get(exId)
      record.sessions += 1
      record.lastDate = w.d

      let sessionMaxW = 0
      let sessionMaxR = 0
      let sessionDoneSets = 0
      let sessionVolume = 0

      for (const set of entry.sets || []) {
        if (set && set.done) {
          const wVal = Number(set.w || 0)
          const rVal = Number(completedRepsOf(set) || 0)
          sessionDoneSets += 1
          sessionVolume += (wVal * rVal)
          record.totalSets += 1
          record.totalVolume += (wVal * rVal)

          if (wVal > sessionMaxW || (wVal === sessionMaxW && rVal > sessionMaxR)) {
            sessionMaxW = wVal
            sessionMaxR = rVal
          }
          if (wVal > record.bestWeight || (wVal === record.bestWeight && rVal > record.bestReps)) {
            record.bestWeight = wVal
            record.bestReps = rVal
          }
        }
      }

      if (!completedExercises.has(exId) && (
        (entry.sets || []).some(set => hasCompletedWork(set) && !isWarmupRow(set))
        || bestWeightForEntry(entry) > 0
      )) {
        record.completedSessions += 1
        completedExercises.add(exId)
      }
      if (sessionDoneSets > 0 || sessionMaxW > 0) {
        record.sessionHistory.push({
          date: w.d,
          maxW: sessionMaxW,
          maxR: sessionMaxR,
          sets: sessionDoneSets,
          volume: sessionVolume,
        })
      }
    }
  }

  for (const [id, rec] of exMap.entries()) {
    const e1 = best1RM(S, id)
    if (e1 && e1.est > 0) {
      rec.best1rm = Math.round(e1.est * 10) / 10
    }
    if (!rec.bestWeight) {
      const bwBest = bestWeightFor(S, id)
      if (bwBest > 0) rec.bestWeight = bwBest
    }

    const h = rec.sessionHistory
    if (h.length >= 2) {
      const curr = h[h.length - 1]
      const prev = h[h.length - 2]
      rec.diffWeight = Math.round((curr.maxW - prev.maxW) * 10) / 10
      rec.diffSets = curr.sets - prev.sets
      rec.diffReps = curr.maxR - prev.maxR
    } else {
      rec.diffWeight = null
      rec.diffSets = null
      rec.diffReps = null
    }
  }

  return [...exMap.values()].sort((a, b) => {
    const aVal = a.best1rm || a.bestWeight || 0
    const bVal = b.best1rm || b.bestWeight || 0
    if (bVal !== aVal) return bVal - aVal
    return b.sessions - a.sessions
  })
}

// Distinct progression metrics
export function progressionCounts(exerciseRecords) {
  return {
    weightGainsCount: exerciseRecords.filter(r => r.diffWeight > 0).length,
    volumeGainsCount: exerciseRecords.filter(r => r.diffSets > 0 || (r.diffWeight >= 0 && r.diffReps > 0)).length,
    maintainedCount: exerciseRecords.filter(r => r.sessionHistory.length >= 2 && r.diffWeight === 0 && r.diffSets === 0 && r.diffReps === 0).length,
    totalSetsSum: exerciseRecords.reduce((acc, r) => acc + r.totalSets, 0),
    top1RM: Math.max(0, ...exerciseRecords.map(r => r.best1rm || r.bestWeight || 0)),
  }
}

// Filtered exercises by search, muscle & overload type
export function filterExerciseRecords(exerciseRecords, { q, selectedMuscle, progressionType }) {
  return exerciseRecords.filter(rec => {
    const matchQ = !q.trim() || rec.name.toLowerCase().includes(q.toLowerCase().trim())
    const matchMuscle = selectedMuscle === 'all' || rec.targetMuscle === selectedMuscle

    let matchProgression = true
    if (progressionType === 'weight') {
      matchProgression = rec.diffWeight > 0
    } else if (progressionType === 'volume') {
      matchProgression = rec.diffSets > 0 || (rec.diffWeight >= 0 && rec.diffReps > 0)
    } else if (progressionType === 'maintained') {
      matchProgression = rec.sessionHistory.length >= 2 && rec.diffWeight === 0 && rec.diffSets === 0 && rec.diffReps === 0
    }

    return matchQ && matchMuscle && matchProgression
  })
}

// Muscle chips
export function muscleChipsFor(exerciseRecords, isFa) {
  const present = new Set(exerciseRecords.map(r => r.targetMuscle).filter(Boolean))
  return [
    { id: 'all', label: isFa ? 'همه عضلات' : t('All') },
    ...MUSCLES.filter(m => present.has(m)).map(m => ({ id: m, label: t(MUSCLE_NAME[m] || m) })),
  ]
}

export function chartPointsFor(historyData, chartMetric, { isFa, unit, displayUnit }) {
  if (!historyData) return []
  if (chartMetric === 'e1rm' && historyData.e1rmPoints?.length > 0) {
    return historyData.e1rmPoints.map(p => ({
      t: p.t,
      y: p.y,
      d: p.d,
      note: isFa ? `${toPersianDigits(fmtNum(p.y))} ${displayUnit} (۱RM)` : `${fmtNum(p.y)} ${unit} (1RM)`
    }))
  }
  if (chartMetric === 'volume') {
    return (historyData.sessions || [])
      .map(s => {
        let vol = Number(s.volume) || 0
        if (vol <= 0 && Array.isArray(s.sets)) {
          vol = s.sets.reduce((sum, set) => {
            const w = Number(set?.w) || 0
            const r = Number(completedRepsOf(set) || set?.r || 0)
            return sum + (w * r)
          }, 0)
        }
        return {
          t: s.t,
          y: Math.round(vol),
          d: s.d,
          note: isFa
            ? `${toPersianDigits(fmtNum(Math.round(vol)))} ${displayUnit} (حجم)`
            : `${fmtNum(Math.round(vol))} ${unit} (Vol)`
        }
      })
      .filter(p => p.y > 0)
      .sort((a, b) => (a.t || 0) - (b.t || 0))
  }
  const metricUnit = ({ reps: isFa ? 'تکرار' : 'reps', min: isFa ? 'دقیقه' : 'min', sec: isFa ? 'ثانیه' : 'sec' })[historyData.metric] || displayUnit
  return (historyData.points || []).map(p => ({
    t: p.t,
    y: p.y,
    d: p.d,
    note: `${isFa ? toPersianDigits(fmtNum(p.y)) : fmtNum(p.y)} ${metricUnit}`
  }))
}
