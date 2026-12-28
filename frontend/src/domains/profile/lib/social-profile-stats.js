// Pure statistical engine for the Social Profile screen & Monthly Recap story.
// Mirrors GymMane's stats_state.dart + awards_state.dart calculations using BioPad's S state.
import { t } from '@shared/lib/i18n/i18n-core.js'
import {
  PERSIAN_MONTHS,
  PERSIAN_WEEKDAYS,
  getPersianDate,
  toPersianDigits,
} from '@shared/lib/i18n/persian-date.js'
import { AWARDS_CATALOG } from './social-profile-awards.js'
import { estimateWorkoutBurnLocal } from '@domains/workout/lib/mets-burn.js'

const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const EN_MONTH_INITIALS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
const FA_MONTH_INITIALS = ['ف', 'ار', 'خ', 'ت', 'م', 'ش', 'مه', 'آب', 'آذ', 'د', 'ب', 'اس']
const EN_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function workoutVolumeKg(w) {
  if (!w) return 0
  if (typeof w.vol === 'number' && Number.isFinite(w.vol) && w.vol > 0) return w.vol
  let total = 0
  for (const entry of w.entries || []) {
    for (const set of entry.sets || []) {
      if (!set || set.done === false) continue
      const weight = Number(set.w || set.weight || 0)
      const reps = Number(set.r || set.reps || 0)
      if (weight > 0 && reps > 0) total += weight * reps
    }
  }
  return total
}

function workoutSetCount(w) {
  if (!w) return 0
  let count = 0
  for (const entry of w.entries || []) {
    for (const set of entry.sets || []) {
      if (!set || set.done === false) continue
      count += 1
    }
  }
  return count
}

function workoutDurationSec(w) {
  if (!w) return 0
  if (typeof w.dur === 'number' && w.dur > 0) return w.dur > 86400 ? Math.round(w.dur / 1000) : Math.round(w.dur)
  if (typeof w.durationSec === 'number' && w.durationSec > 0) return w.durationSec > 86400 ? Math.round(w.durationSec / 1000) : Math.round(w.durationSec)
  if (typeof w.durationMin === 'number' && w.durationMin > 0) return Math.round(w.durationMin * 60)
  if (typeof w.start === 'number' && typeof w.end === 'number' && w.end > w.start) {
    const diff = w.end - w.start
    // Epoch millisecond timestamps (e.g. Date.now() > 1e11) must always divide by 1000,
    // even for short workouts under 100 seconds.
    if (w.start > 1e11) return Math.max(1, Math.round(diff / 1000))
    return diff > 100000 ? Math.round(diff / 1000) : Math.round(diff)
  }
  // Fallback estimate: ~3 minutes per completed set, min 20m if exercises exist
  const sets = workoutSetCount(w)
  return sets > 0 ? Math.max(1200, sets * 165) : 1800
}

function workoutDate(w) {
  if (w?.d && /^\d{4}-\d{2}-\d{2}/.test(w.d)) {
    return new Date(`${w.d.slice(0, 10)}T12:00:00`)
  }
  if (w?.start) return new Date(w.start)
  return null
}

function computeStreakDays(workouts) {
  const days = new Set()
  for (const w of workouts) {
    if (w?.d && /^\d{4}-\d{2}-\d{2}/.test(w.d)) days.add(w.d.slice(0, 10))
  }
  if (!days.size) return 0
  const sorted = [...days].sort()
  let best = 1
  let current = 1
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(`${sorted[i - 1]}T12:00:00`)
    const cur = new Date(`${sorted[i]}T12:00:00`)
    const diff = Math.round((cur - prev) / 86400000)
    if (diff === 1) {
      current += 1
      if (current > best) best = current
    } else if (diff > 1) {
      current = 1
    }
  }
  return best
}

function countPersonalRecords(workouts) {
  const bestByEx = new Map()
  let prs = 0
  const ordered = [...workouts].sort((a, b) => String(a?.d || '').localeCompare(String(b?.d || '')))
  for (const w of ordered) {
    for (const entry of w.entries || []) {
      const id = entry.id || entry.n
      if (!id) continue
      let maxW = 0
      for (const set of entry.sets || []) {
        if (!set || set.done === false) continue
        const val = Number(set.w || set.weight || 0)
        if (val > maxW) maxW = val
      }
      if (maxW <= 0) continue
      const prev = bestByEx.get(id)
      if (prev === undefined) {
        bestByEx.set(id, maxW)
      } else if (maxW > prev) {
        bestByEx.set(id, maxW)
        prs += 1
      }
    }
  }
  return prs > 0 ? prs : bestByEx.size > 0 ? 1 : 0
}

export function formatLiftedSpan(kg, unit = 'kg', isFa = true) {
  const val = unit === 'lb' ? kg * 2.20462 : kg
  const fmt = n => (isFa ? toPersianDigits(n) : String(n))
  if (val < 1000) {
    return {
      value: fmt(Math.round(val).toLocaleString('en-US')),
      unit: unit === 'lb' ? (t("lb")) : (t("kg")),
    }
  }
  const k = val / 1000
  const formatted = k >= 10 ? Math.round(k).toLocaleString('en-US') : k.toFixed(1)
  return {
    value: fmt(formatted),
    unit: unit === 'lb' ? (t("k lb")) : (t("t")),
  }
}

export function formatTrainedSpan(totalSeconds, isFa = true) {
  const mins = Math.round(totalSeconds / 60)
  const fmt = n => (isFa ? toPersianDigits(n) : String(n))
  if (mins < 60) {
    return { value: fmt(mins), unit: t("min") }
  }
  const hours = totalSeconds / 3600
  const text = hours >= 10 ? String(Math.round(hours)) : hours.toFixed(1)
  return { value: fmt(text), unit: t("h") }
}

export function deriveSocialHandle(profile, user) {
  const explicit = (profile?.handle || '').trim().replace(/^@+/, '')
  if (explicit) return explicit
  const base = (user?.name || profile?.fullName || 'biopad')
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '')
  return base.length >= 3 ? base : 'biopad_athlete'
}

export function computeSocialProfileStats(S, profile, isFa = true) {
  const workouts = Array.isArray(S?.workouts) ? S.workouts : []
  const routines = Array.isArray(S?.routines) ? S.routines : []
  const unit = S?.unit || 'kg'
  const now = new Date()
  const nowJalali = getPersianDate(now)
  const targetYear = isFa ? nowJalali.year : now.getFullYear()
  const currentMonth = isFa ? nowJalali.month : now.getMonth() + 1

  let totalBurnedKcal = 0
  let totalVolumeKg = 0
  let totalSets = 0
  let totalDurationSec = 0
  let volumeThisYearKg = 0
  const sessionsByMonth = Array(12).fill(0)

  for (const w of workouts) {
    const burn = estimateWorkoutBurnLocal(w, S)
    totalBurnedKcal += Math.max(0, Number(burn?.grossKcal) || 0)
    const vol = workoutVolumeKg(w)
    const sets = workoutSetCount(w)
    const dur = workoutDurationSec(w)
    totalVolumeKg += vol
    totalSets += sets
    totalDurationSec += dur

    const dt = workoutDate(w)
    if (dt) {
      const y = isFa ? getPersianDate(dt).year : dt.getFullYear()
      const m = isFa ? getPersianDate(dt).month : dt.getMonth() + 1
      if (y === targetYear && m >= 1 && m <= 12) {
        sessionsByMonth[m - 1] += 1
        volumeThisYearKg += vol
      }
    }
  }

  const totalSessions = workouts.length
  const sessionsThisYear = sessionsByMonth.reduce((a, b) => a + b, 0)
  const monthsTrainedThisYear = sessionsByMonth.filter(n => n > 0).length
  const peakMonthCount = Math.max(1, ...sessionsByMonth)

  let bestMonthIdx = -1
  let bestMonthVal = 0
  sessionsByMonth.forEach((cnt, idx) => {
    if (cnt > bestMonthVal) {
      bestMonthVal = cnt
      bestMonthIdx = idx
    }
  })

  const bestMonthName = bestMonthIdx >= 0
    ? (isFa ? PERSIAN_MONTHS[bestMonthIdx] : EN_MONTHS[bestMonthIdx])
    : null

  const athleteLevel = 1 + Math.floor(totalSessions / 10)
  const streak = computeStreakDays(workouts)
  const personalRecords = countPersonalRecords(workouts)
  const totalHours = Math.floor(totalDurationSec / 3600)
  const onboarded = Boolean(profile?.fullName || profile?.onboardingDone || totalSessions > 0)

  // BioPad feature metrics for expanded awards catalog
  const calorieLogs = S?.calories?.logs && typeof S.calories.logs === 'object' ? S.calories.logs : {}
  const calorieDays = Object.values(calorieLogs).filter(day => {
    if (Array.isArray(day)) return day.length > 0
    if (day && typeof day === 'object') {
      return (Array.isArray(day.items) && day.items.length > 0)
        || (Array.isArray(day.meals) && day.meals.length > 0)
        || Number(day.kcal || day.calories || 0) > 0
    }
    return false
  }).length

  const waterDaySet = new Set()
  const nutLogs = S?.nutrition?.logs && typeof S.nutrition.logs === 'object' ? S.nutrition.logs : {}
  for (const [k, v] of Object.entries(nutLogs)) {
    if (v && Number(v.waterMl || v.water || 0) > 0) waterDaySet.add(k)
  }
  const calWater = S?.calories?.water && typeof S.calories.water === 'object' ? S.calories.water : {}
  for (const [k, v] of Object.entries(calWater)) {
    const ml = typeof v === 'number' ? v : Number(v?.ml || v?.amount || v?.total || 0)
    if (ml > 0) waterDaySet.add(k)
  }
  const waterDays = waterDaySet.size

  const weighIns = Array.isArray(S?.bodyweight)
    ? S.bodyweight.filter(b => b && Number(b.w) > 0).length
    : 0
  const measurements = Array.isArray(S?.measurements) ? S.measurements.length : 0

  const sleepLogs = S?.sleep && typeof S.sleep === 'object' ? S.sleep : {}
  const sleepDays = Object.values(sleepLogs).filter(
    v => v && (Number(v.totalMinutes || v.mainMinutes || 0) > 0 || v.recorded)
  ).length

  const challengesCompleted = Array.isArray(S?.challengeRuns)
    ? S.challengeRuns.filter(r => r && r.completedAt).length
    : 0

  const fastHistory = Array.isArray(S?.fasting?.history) ? S.fasting.history : []
  const fastsCompleted = fastHistory.filter(f => f && (f.completed || f.end)).length

  const dayNotes = S?.dayNotes && typeof S.dayNotes === 'object' ? S.dayNotes : {}
  const journalDays = Object.values(dayNotes).filter(n => n && (n.text || n.tag)).length

  const temptationLogs = Array.isArray(S?.temptations?.logs) ? S.temptations.logs : []
  const temptationWins = temptationLogs.filter(
    l => l && l.resisted !== false && l.outcome !== 'ate'
  ).length

  const metricValues = {
    onboarded: onboarded ? 1 : 0,
    sessions: totalSessions,
    routines: routines.length,
    records: personalRecords,
    streak,
    volumeKg: Math.round(totalVolumeKg),
    sets: totalSets,
    hours: totalHours,
    burnedKcal: Math.round(totalBurnedKcal),
    calorieDays,
    waterDays,
    weighIns,
    measurements,
    sleepDays,
    challengesCompleted,
    fastsCompleted,
    journalDays,
    temptationWins,
  }

  const seenSet = new Set(Array.isArray(profile?.seenMedals) ? profile.seenMedals : [])
  const pinnedIds = Array.isArray(profile?.pinnedMedals) ? profile.pinnedMedals : []

  const awards = AWARDS_CATALOG.map(a => {
    const value = metricValues[a.metric] || 0
    const won = value >= a.goal
    const progress = Math.min(1, Math.max(0, value / a.goal))
    return {
      ...a,
      name: isFa ? a.nameFa : a.nameEn,
      line: isFa ? a.lineFa : a.lineEn,
      value,
      won,
      progress,
      unseen: won && !seenSet.has(a.id),
      pinned: won && pinnedIds.includes(a.id),
    }
  })

  const earnedAwards = awards.filter(a => a.won)
  const lockedAwards = awards.filter(a => !a.won)
  const chosenPinned = awards.filter(a => a.won && a.pinned)
  const shelfAwards = chosenPinned.length > 0 ? chosenPinned : [...earnedAwards, ...lockedAwards]

  // Monthly recap (current month, or previous month if current has 0 workouts)
  const recapTargetMonth = sessionsByMonth[currentMonth - 1] > 0
    ? currentMonth
    : (bestMonthIdx >= 0 ? bestMonthIdx + 1 : currentMonth)

  const recapWorkouts = workouts.filter(w => {
    const dt = workoutDate(w)
    if (!dt) return false
    const y = isFa ? getPersianDate(dt).year : dt.getFullYear()
    const m = isFa ? getPersianDate(dt).month : dt.getMonth() + 1
    return y === targetYear && m === recapTargetMonth
  })

  let recapVolumeKg = 0
  let recapDurationSec = 0
  let recapSets = 0
  const weekdayCounts = Array(7).fill(0)
  for (const w of recapWorkouts) {
    recapVolumeKg += workoutVolumeKg(w)
    recapDurationSec += workoutDurationSec(w)
    recapSets += workoutSetCount(w)
    const dt = workoutDate(w)
    if (dt) weekdayCounts[dt.getDay()] += 1
  }
  let favWeekdayIdx = -1
  let favWeekdayMax = 0
  weekdayCounts.forEach((c, i) => {
    if (c > favWeekdayMax) {
      favWeekdayMax = c
      favWeekdayIdx = i
    }
  })

  const monthInitials = isFa ? FA_MONTH_INITIALS : EN_MONTH_INITIALS
  const monthNames = isFa ? PERSIAN_MONTHS : EN_MONTHS

  // Weekly Goal & 7-day strip (Saturday..Friday in Persian, Monday..Sunday in English)
  const weeklyGoal = Math.max(1, Number(profile?.workoutDaysPerWeek) || 4)
  const trainedSet = new Set(
    workouts
      .map(w => (w?.d && /^\d{4}-\d{2}-\d{2}/.test(w.d) ? w.d.slice(0, 10) : null))
      .filter(Boolean)
  )
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  const dayOfWeek = now.getDay() // 0=Sun..6=Sat
  const offsetFromStart = isFa ? (dayOfWeek + 1) % 7 : (dayOfWeek + 6) % 7
  const weekStart = new Date(now)
  weekStart.setHours(12, 0, 0, 0)
  weekStart.setDate(now.getDate() - offsetFromStart)

  const FA_DAY_LABELS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
  const EN_DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(weekStart.getDate() + i)
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    return {
      label: isFa ? FA_DAY_LABELS[i] : EN_DAY_LABELS[i],
      iso,
      trained: trainedSet.has(iso),
      isToday: iso === todayIso,
    }
  })
  const weekDoneCount = weekDays.filter(d => d.trained).length

  // Weight & Goal Journey
  const bwList = Array.isArray(S?.bodyweight)
    ? [...S.bodyweight]
        .filter(b => b && Number(b.w) > 0 && b.d)
        .sort((a, b) => String(a.d).localeCompare(String(b.d)))
    : []
  const currentWeight = Number(profile?.weightKg) || (bwList.length ? Number(bwList[bwList.length - 1].w) : null)
  const targetWeight = Number(profile?.targetWeightKg || S?.goals?.targetWeightKg) || null
  const startWeight = bwList.length ? Number(bwList[0].w) : currentWeight

  let delta30 = null
  if (bwList.length >= 2 && currentWeight) {
    const cutoff = new Date(now)
    cutoff.setDate(now.getDate() - 30)
    const cutoffIso = cutoff.toISOString().slice(0, 10)
    const older = bwList.filter(b => b.d <= cutoffIso)
    const ref = older.length ? Number(older[older.length - 1].w) : Number(bwList[0].w)
    delta30 = Math.round((currentWeight - ref) * 10) / 10
  }

  let weightProgressPct = 0
  if (currentWeight && targetWeight && startWeight) {
    const totalSpan = Math.abs(targetWeight - startWeight)
    if (totalSpan < 0.2) {
      weightProgressPct = Math.abs(currentWeight - targetWeight) <= 0.5 ? 100 : 0
    } else {
      const covered = startWeight > targetWeight
        ? startWeight - currentWeight
        : currentWeight - startWeight
      weightProgressPct = Math.max(0, Math.min(100, Math.round((covered / totalSpan) * 100)))
    }
  }

  return {
    totalSessions,
    totalVolumeKg,
    totalSets,
    totalDurationSec,
    athleteLevel,
    streak,
    personalRecords,
    trainedSpan: formatTrainedSpan(totalDurationSec, isFa),
    liftedSpan: formatLiftedSpan(totalVolumeKg, unit, isFa),
    liftedYearSpan: formatLiftedSpan(volumeThisYearKg, unit, isFa),
    year: targetYear,
    currentMonth,
    sessionsByMonth,
    peakMonthCount,
    sessionsThisYear,
    monthsTrainedThisYear,
    bestMonthName,
    monthInitials,
    monthNames,
    weeklyProgress: {
      days: weekDays,
      doneCount: weekDoneCount,
      goalCount: weeklyGoal,
    },
    weightJourney: {
      currentWeight,
      targetWeight,
      startWeight,
      delta30,
      progressPct: weightProgressPct,
      unit: unit === 'lb' ? (t("lb")) : (t("kg")),
    },
    awards,
    earnedAwards,
    lockedAwards,
    shelfAwards,
    awardCount: earnedAwards.length,
    recap: {
      monthNumber: recapTargetMonth,
      monthName: monthNames[recapTargetMonth - 1] || '',
      year: targetYear,
      workouts: recapWorkouts.length,
      volumeSpan: formatLiftedSpan(recapVolumeKg, unit, isFa),
      timeSpan: formatTrainedSpan(recapDurationSec, isFa),
      sets: recapSets,
      favWeekday: favWeekdayIdx >= 0 ? (isFa ? PERSIAN_WEEKDAYS[favWeekdayIdx] : EN_WEEKDAYS[favWeekdayIdx]) : null,
      earnedCount: earnedAwards.length,
      streak,
      level: athleteLevel,
    },
  }
}
