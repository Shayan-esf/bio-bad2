/* Caffeine weekly trend, bedtime predictions, and formatting helpers. */
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { DEFAULT_CAFFEINE_SETTINGS, SLEEP_THRESHOLD_MG } from './caffeine-constants.js'
import { caffeineRemaining, isCaffeineEntryLate } from './caffeine-core.js'

/**
 * Computes weekly trend points and drink kind distribution.
 */
export function calcCaffeineWeeklyTrend(caffeineState, endIso = todayISO(), daysCount = 7) {
  const settings = { ...DEFAULT_CAFFEINE_SETTINGS, ...(caffeineState?.settings || {}) }
  const logs = caffeineState?.logs || {}

  const days = []
  let sumMg = 0
  let loggedDaysCount = 0
  let cleanDaysCount = 0
  let lateDaysCount = 0

  const kindTotals = {
    coffee: 0,
    tea: 0,
    energy: 0,
    pre_workout: 0,
    soda: 0,
    other: 0,
  }

  const endDate = new Date(endIso + 'T12:00:00')

  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(endDate)
    d.setDate(d.getDate() - i)
    const iso = d.toISOString().slice(0, 10)
    const log = logs[iso] || null
    const entries = Array.isArray(log?.entries) ? log.entries : []
    const total = log?.totalMg || entries.reduce((acc, e) => acc + (Number(e.mg) || 0), 0)

    const hasLate = entries.some(e => isCaffeineEntryLate(e.at, settings))

    if (total > 0 || log?.confirmed) {
      loggedDaysCount++
      sumMg += total
      if (hasLate) lateDaysCount++
      else cleanDaysCount++

      for (const e of entries) {
        const k = e.kind || 'coffee'
        kindTotals[k] = (kindTotals[k] || 0) + (Number(e.mg) || 0)
      }
    }

    days.push({
      date: iso,
      dayNum: d.getDate(),
      totalMg: total,
      confirmed: Boolean(log?.confirmed),
      hasLate,
      entriesCount: entries.length,
    })
  }

  const avgDailyMg = loggedDaysCount > 0 ? Math.round(sumMg / loggedDaysCount) : 0

  return {
    daysCount,
    loggedDaysCount,
    cleanDaysCount,
    lateDaysCount,
    avgDailyMg,
    totalPeriodMg: sumMg,
    days,
    kindTotals,
  }
}

/**
 * Calculates the approximate time when active caffeine in the bloodstream
 * drops to or below thresholdMg (default 50mg sleep-safe threshold).
 */
export function calcClearanceTime(entries = [], now = new Date(), halfLifeHours = 5.5, thresholdMg = SLEEP_THRESHOLD_MG) {
  const nowDate = now instanceof Date ? now : new Date(now)
  const current = caffeineRemaining(entries, nowDate, halfLifeHours)
  if (current <= thresholdMg) {
    return {
      isAlreadyClear: true,
      clearanceDate: nowDate,
      hoursLeft: 0,
    }
  }
  const hl = Math.max(1, Number(halfLifeHours) || 5.5)
  // Solve current * 0.5^(t / hl) = thresholdMg -> t = hl * log2(current / thresholdMg)
  const hoursLeft = hl * Math.log2(current / Math.max(1, thresholdMg))
  const clearanceDate = new Date(nowDate.getTime() + hoursLeft * 60 * 60 * 1000)
  return {
    isAlreadyClear: false,
    clearanceDate,
    hoursLeft: Math.round(hoursLeft * 10) / 10,
  }
}

/**
 * Cross-references past N days of caffeine logs with recorded sleep duration
 * (sleepLogs[iso].mainMinutes + napMinutes or totalMinutes) to compare clean vs late days.
 */
export function calcCaffeineSleepCorrelation(caffeineState, sleepLogs = {}, anchorIso = todayISO(), numDays = 14) {
  const settings = { ...DEFAULT_CAFFEINE_SETTINGS, ...(caffeineState?.settings || {}) }
  const logs = caffeineState?.logs || {}
  const anchor = new Date(`${anchorIso}T12:00:00`)

  let cleanSleepSum = 0
  let cleanCount = 0
  let lateSleepSum = 0
  let lateCount = 0

  for (let i = 0; i < numDays; i++) {
    const d = new Date(anchor)
    d.setDate(d.getDate() - i)
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const sleep = sleepLogs?.[iso]
    if (!sleep) continue
    const sleepMins = Number(sleep.totalMinutes) || (Number(sleep.mainMinutes) || 0) + (Number(sleep.napMinutes) || 0)
    if (sleepMins <= 0) continue

    const cLog = logs[iso]
    const entries = Array.isArray(cLog?.entries) ? cLog.entries : []
    const hasLate = entries.some(e => isCaffeineEntryLate(e.at, settings))

    if (hasLate) {
      lateSleepSum += sleepMins
      lateCount++
    } else if (entries.length > 0 || cLog?.confirmed) {
      cleanSleepSum += sleepMins
      cleanCount++
    }
  }

  const cleanAvgMin = cleanCount > 0 ? Math.round(cleanSleepSum / cleanCount) : null
  const lateAvgMin = lateCount > 0 ? Math.round(lateSleepSum / lateCount) : null
  const deltaMin = cleanAvgMin != null && lateAvgMin != null ? cleanAvgMin - lateAvgMin : null

  return {
    cleanCount,
    lateCount,
    cleanAvgMin,
    lateAvgMin,
    deltaMin,
    hasEnoughData: cleanCount > 0 && lateCount > 0,
  }
}

/**
 * Analyzes time-of-day caffeine intake distribution across the past N days.
 */
export function calcCaffeineTimingPattern(caffeineState, anchorIso = todayISO(), daysCount = 14) {
  const settings = { ...DEFAULT_CAFFEINE_SETTINGS, ...(caffeineState?.settings || {}) }
  const logs = caffeineState?.logs || {}
  const anchor = new Date(`${anchorIso}T12:00:00`)

  const buckets = {
    morning: { id: 'morning', labelFa: 'صبح', labelEn: 'Morning', rangeFa: '۵ تا ۱۲', mg: 0, count: 0 },
    midday: { id: 'midday', labelFa: 'ظهر', labelEn: 'Midday', rangeFa: '۱۲ تا ۱۵', mg: 0, count: 0 },
    afternoon: { id: 'afternoon', labelFa: 'عصر', labelEn: 'Afternoon', rangeFa: '۱۵ تا ۱۹', mg: 0, count: 0 },
    night: { id: 'night', labelFa: 'شب', labelEn: 'Night', rangeFa: '۱۹ تا ۵', mg: 0, count: 0 },
  }

  let totalMg = 0
  let safeMg = 0
  let lateMg = 0

  for (let i = 0; i < daysCount; i++) {
    const d = new Date(anchor)
    d.setDate(d.getDate() - i)
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const entries = Array.isArray(logs[iso]?.entries) ? logs[iso].entries : []
    for (const e of entries) {
      const mg = Number(e?.mg) || 0
      if (mg <= 0 || !e?.at) continue
      const h = new Date(e.at).getHours()
      const key = h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 15 ? 'midday' : h >= 15 && h < 19 ? 'afternoon' : 'night'
      buckets[key].mg += mg
      buckets[key].count += 1
      totalMg += mg
      if (isCaffeineEntryLate(e.at, settings)) lateMg += mg
      else safeMg += mg
    }
  }

  const list = Object.values(buckets).map(b => ({
    ...b,
    pct: totalMg > 0 ? Math.round((b.mg / totalMg) * 100) : 0,
  }))
  const safePct = totalMg > 0 ? Math.round((safeMg / totalMg) * 100) : 100

  return {
    buckets: list,
    totalMg,
    safeMg,
    lateMg,
    safePct,
  }
}

/**
 * Computes 30-day (or N-day) personal caffeine statistics & records.
 */
export function calcCaffeinePeriodStats(caffeineState, anchorIso = todayISO(), daysCount = 30) {
  const settings = { ...DEFAULT_CAFFEINE_SETTINGS, ...(caffeineState?.settings || {}) }
  const logs = caffeineState?.logs || {}
  const anchor = new Date(`${anchorIso}T12:00:00`)

  let loggedDays = 0
  let cleanDays = 0
  let zeroDays = 0
  let totalDrinks = 0
  let totalMg = 0
  let peakMg = 0
  let peakDate = null

  for (let i = 0; i < daysCount; i++) {
    const d = new Date(anchor)
    d.setDate(d.getDate() - i)
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const log = logs[iso]
    if (!log) continue
    const entries = Array.isArray(log.entries) ? log.entries : []
    const dayMg = log.totalMg || entries.reduce((acc, e) => acc + (Number(e.mg) || 0), 0)

    if (dayMg === 0 && log.confirmed) {
      loggedDays++
      cleanDays++
      zeroDays++
      continue
    }
    if (dayMg > 0) {
      loggedDays++
      totalMg += dayMg
      totalDrinks += entries.length
      if (dayMg > peakMg) {
        peakMg = dayMg
        peakDate = iso
      }
      const hasLate = entries.some(e => isCaffeineEntryLate(e.at, settings))
      if (!hasLate && dayMg <= (settings.dailyGoal || 200)) {
        cleanDays++
      }
    }
  }

  return {
    daysCount,
    loggedDays,
    cleanDays,
    zeroDays,
    totalDrinks,
    peakMg,
    peakDate,
    avgPerDrinkMg: totalDrinks > 0 ? Math.round(totalMg / totalDrinks) : 0,
    adherencePct: loggedDays > 0 ? Math.round((cleanDays / loggedDays) * 100) : 0,
  }
}

/**
 * Computes monthly calendar history for caffeine (clean, late, over_cap, zero, empty).
 */
export function calcMonthlyCaffeineCalendar(caffeineState, yearMonth = todayISO().slice(0, 7)) {
  const settings = { ...DEFAULT_CAFFEINE_SETTINGS, ...(caffeineState?.settings || {}) }
  const logs = caffeineState?.logs || {}
  const [yearStr, monthStr] = yearMonth.split('-')
  const year = parseInt(yearStr, 10)
  const month = parseInt(monthStr, 10)
  const daysInMonth = new Date(year, month, 0).getDate()

  const days = []
  let cleanDaysCount = 0
  let lateDaysCount = 0
  let zeroDaysCount = 0
  let loggedDaysCount = 0
  let totalMg = 0

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${yearMonth}-${String(d).padStart(2, '0')}`
    const log = logs[iso]
    const entries = Array.isArray(log?.entries) ? log.entries : []
    const dayMg = log?.totalMg || entries.reduce((acc, e) => acc + (Number(e.mg) || 0), 0)
    const hasLate = entries.some(e => isCaffeineEntryLate(e.at, settings))

    let status = 'empty'
    if (dayMg === 0 && log?.confirmed) {
      status = 'zero'
      loggedDaysCount++
      zeroDaysCount++
      cleanDaysCount++
    } else if (dayMg > 0) {
      loggedDaysCount++
      totalMg += dayMg
      if (hasLate) {
        status = 'late'
        lateDaysCount++
      } else {
        status = 'clean'
        cleanDaysCount++
      }
    }

    days.push({
      date: iso,
      dayNum: d,
      totalMg: dayMg,
      status,
      hasLate,
      entriesCount: entries.length,
    })
  }

  return {
    yearMonth,
    days,
    loggedDaysCount,
    cleanDaysCount,
    lateDaysCount,
    zeroDaysCount,
    avgDailyMg: loggedDaysCount > 0 ? Math.round(totalMg / loggedDaysCount) : 0,
  }
}

/**
 * Summarizes user body reaction tags and estimates personal jitter-free threshold.
 */
export function calcCaffeineReactionInsights(caffeineState, anchorIso = todayISO(), daysCount = 30) {
  const logs = caffeineState?.logs || {}
  const anchor = new Date(`${anchorIso}T12:00:00`)
  const counts = { focus: 0, calm: 0, jitters: 0, crash: 0 }
  let totalTagged = 0
  let minJittersDayMg = null
  let maxFocusDayMg = null

  for (let i = 0; i < daysCount; i++) {
    const d = new Date(anchor)
    d.setDate(d.getDate() - i)
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const log = logs[iso]
    const entries = Array.isArray(log?.entries) ? log.entries : []
    if (entries.length === 0) continue
    const dayMg = log?.totalMg || entries.reduce((acc, e) => acc + (Number(e.mg) || 0), 0)

    for (const e of entries) {
      if (e.reaction && counts[e.reaction] !== undefined) {
        counts[e.reaction]++
        totalTagged++
        if (e.reaction === 'jitters') {
          minJittersDayMg = minJittersDayMg == null ? dayMg : Math.min(minJittersDayMg, dayMg)
        }
        if (e.reaction === 'focus' || e.reaction === 'calm') {
          maxFocusDayMg = maxFocusDayMg == null ? dayMg : Math.max(maxFocusDayMg, dayMg)
        }
      }
    }
  }

  return {
    counts,
    totalTagged,
    minJittersDayMg,
    maxFocusDayMg,
  }
}

/**
 * Helper to format clock time (e.g. "۱۵:۳۰").
 */
export function formatTime24(dateObj, isFa = true) {
  if (!dateObj) return ''
  const d = dateObj instanceof Date ? dateObj : new Date(dateObj)
  const h = String(d.getHours()).padStart(2, '0')
  const m = String(d.getMinutes()).padStart(2, '0')
  const str = `${h}:${m}`
  return isFa ? toPersianDigits(str) : str
}

