import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const SLEEP_THRESHOLD_MG = 50.0

export const CAFFEINE_REACTIONS = [
  { id: 'focus', labelFa: 'تمرکز عالی', labelEn: 'Sharp Focus', icon: 'bolt', tone: 'emerald' },
  { id: 'calm', labelFa: 'انرژی ملایم', labelEn: 'Smooth Energy', icon: 'sparkles', tone: 'coffee' },
  { id: 'jitters', labelFa: 'تپش / لرزش', labelEn: 'Jitters', icon: 'flame', tone: 'amber' },
  { id: 'crash', labelFa: 'افت انرژی', labelEn: 'Crash', icon: 'moon', tone: 'rose' },
]

export const DEFAULT_CAFFEINE_SETTINGS = {
  bedtime: 23 * 60 + 30, // 23:30 in minutes
  wakeTime: 7 * 60,      // 07:00 in minutes
  bufferHours: 8,        // 8 hours before bedtime
  halfLifeHours: 5.5,    // CDC reference midpoint (5-6h)
  dailyGoal: 200,        // Conservative daily cap (mg)
  preWorkoutTarget: 200, // Ergogenic booster standard dose (mg)
}

export const CAFFEINE_KINDS = {
  coffee: { id: 'coffee', labelFa: 'قهوه', labelEn: 'Coffee', color: '#A77450', icon: 'coffee' },
  tea: { id: 'tea', labelFa: 'چای', labelEn: 'Tea', color: '#729382', icon: 'cup' },
  energy: { id: 'energy', labelFa: 'انرژی‌زا', labelEn: 'Energy Drink', color: '#E6AB51', icon: 'bolt' },
  pre_workout: { id: 'pre_workout', labelFa: 'پمپ / مکمل قبل تمرین', labelEn: 'Pre-Workout', color: '#D97706', icon: 'dumbbell' },
  soda: { id: 'soda', labelFa: 'نوشابه / کولا', labelEn: 'Soda', color: '#739CC9', icon: 'drop' },
  other: { id: 'other', labelFa: 'سایر / شکلات', labelEn: 'Other', color: '#AA90BE', icon: 'sparkles' },
}

export const DEFAULT_CAFFEINE_DRINKS = [
  {
    id: 'espresso',
    name: 'اسپرسو',
    enName: 'Espresso Single',
    kind: 'coffee',
    serving: 'یک شات · ۳۰ میلی‌لیتر',
    mg: 60,
    popular: true,
  },
  {
    id: 'double_espresso',
    name: 'دبل اسپرسو (دوپیو)',
    enName: 'Double Espresso',
    kind: 'coffee',
    serving: 'دو شات · ۶۰ میلی‌لیتر',
    mg: 120,
    popular: true,
  },
  {
    id: 'latte',
    name: 'لاته / کاپوچینو',
    enName: 'Latte / Cappuccino',
    kind: 'coffee',
    serving: 'یک لیوان · یک شات',
    mg: 60,
    kcal: 120,
    protein: 6,
    carbs: 10,
    fat: 6,
    sugar: 9,
    popular: true,
  },
  {
    id: 'brew',
    name: 'قهوه دمی / فرانسه / V60',
    enName: 'Filter / Brewed Coffee',
    kind: 'coffee',
    serving: 'یک ماگ · ۲۴۰ میلی‌لیتر',
    mg: 95,
    popular: true,
  },
  {
    id: 'americano',
    name: 'آمریکانو',
    enName: 'Americano',
    kind: 'coffee',
    serving: 'یک لیوان · ۲ شات',
    mg: 120,
    popular: false,
  },
  {
    id: 'pre_workout',
    name: 'پمپ / مکمل قبل تمرین (Pre-Workout)',
    enName: 'Pre-Workout Booster',
    kind: 'pre_workout',
    serving: 'یک اسکوپ استاندارد',
    mg: 200,
    popular: true,
  },
  {
    id: 'tea_black',
    name: 'چای سیاه',
    enName: 'Black Tea',
    kind: 'tea',
    serving: 'یک فنجان · ۲۴۰ میلی‌لیتر',
    mg: 47,
    popular: true,
  },
  {
    id: 'tea_green',
    name: 'چای سبز',
    enName: 'Green Tea',
    kind: 'tea',
    serving: 'یک فنجان · ۲۴۰ میلی‌لیتر',
    mg: 25,
    popular: false,
  },
  {
    id: 'energy',
    name: 'نوشیدنی انرژی‌زا',
    enName: 'Energy Drink',
    kind: 'energy',
    serving: 'یک قوطی · ۲۵۰ میلی‌لیتر',
    mg: 80,
    kcal: 112,
    carbs: 27,
    sugar: 27,
    popular: true,
  },
  {
    id: 'cola',
    name: 'نوشابه کولا',
    enName: 'Cola',
    kind: 'soda',
    serving: 'یک قوطی · ۳۳۰ میلی‌لیتر',
    mg: 35,
    kcal: 139,
    carbs: 35,
    sugar: 35,
    popular: false,
  },
  {
    id: 'dark_chocolate',
    name: 'شکلات تلخ',
    enName: 'Dark Chocolate',
    kind: 'other',
    serving: 'یک سهم · ۳۰ گرم',
    kcal: 170,
    protein: 2.2,
    carbs: 13,
    fat: 12,
    sugar: 7,
    fiber: 3.1,
    mg: 20,
    popular: false,
  },
  {
    id: 'decaf',
    name: 'قهوه بدون کافئین (Decaf)',
    enName: 'Decaf Coffee',
    kind: 'coffee',
    serving: 'یک فنجان · ۲۴۰ میلی‌لیتر',
    mg: 5,
    popular: false,
  },
  {
    id: 'custom',
    name: 'مورد سفارشی / دلخواه',
    enName: 'Custom Drink / Pill',
    kind: 'other',
    serving: 'یک وعده',
    mg: 100,
    popular: false,
  },
]

/**
 * Calculates remaining active caffeine (mg) from a single dose at queryDate.
 */
export function calcRemainingCaffeine(doseMg, intakeDate, queryDate = new Date(), halfLifeHours = 5.5) {
  const mg = Number(doseMg) || 0
  if (mg <= 0) return 0
  const intakeTime = intakeDate instanceof Date ? intakeDate.getTime() : new Date(intakeDate).getTime()
  const queryTime = queryDate instanceof Date ? queryDate.getTime() : new Date(queryDate).getTime()
  if (isNaN(intakeTime) || isNaN(queryTime)) return 0
  const diffMs = queryTime - intakeTime
  if (diffMs < 0) return 0
  const halfLife = Math.max(1, Number(halfLifeHours) || 5.5)
  const diffHours = diffMs / (1000 * 60 * 60)
  return Math.max(0, mg * Math.pow(0.5, diffHours / halfLife))
}

/**
 * Calculates remaining active caffeine in milligrams using exponential elimination:
 * Rem(t) = Sum( dose_i * 0.5 ^ (dt_hours / halfLife) )
 */
export function caffeineRemaining(entries = [], atDate = new Date(), halfLifeHours = 5.5) {
  if (!Array.isArray(entries) || entries.length === 0) return 0
  const queryTime = atDate instanceof Date ? atDate.getTime() : new Date(atDate).getTime()
  const halfLife = Math.max(1, Number(halfLifeHours) || 5.5)

  let sum = 0
  for (const entry of entries) {
    if (!entry) continue
    const entryTime = entry.at instanceof Date ? entry.at.getTime() : new Date(entry.at).getTime()
    if (isNaN(entryTime)) continue

    const diffMs = queryTime - entryTime
    if (diffMs < 0) continue // dose in the future

    const diffHours = diffMs / (1000 * 60 * 60)
    const mg = Number(entry.mg) || (Number(entry.mgPerServing || 0) * Number(entry.servings || 1))
    if (mg <= 0) continue

    sum += mg * Math.pow(0.5, diffHours / halfLife)
  }

  return Math.max(0, sum)
}

/**
 * Calculates target bedtime DateTime for a given day Date.
 */
export function calcBedtime(dayDate, settings = DEFAULT_CAFFEINE_SETTINGS) {
  const d = dayDate instanceof Date ? new Date(dayDate) : new Date(dayDate)
  const bedtimeMin = Number(settings?.bedtime ?? DEFAULT_CAFFEINE_SETTINGS.bedtime)
  const wakeMin = Number(settings?.wakeTime ?? DEFAULT_CAFFEINE_SETTINGS.wakeTime)

  const dayOffset = bedtimeMin <= wakeMin ? 1 : 0
  const res = new Date(d.getFullYear(), d.getMonth(), d.getDate() + dayOffset, Math.floor(bedtimeMin / 60), bedtimeMin % 60, 0, 0)
  return res
}

/**
 * Calculates caffeine cutoff DateTime (bedtime minus buffer hours).
 */
export function calcCaffeineCutoff(dayDate, settings = DEFAULT_CAFFEINE_SETTINGS) {
  const bed = calcBedtime(dayDate, settings)
  const bufferHours = Math.max(1, Number(settings?.bufferHours ?? DEFAULT_CAFFEINE_SETTINGS.bufferHours))
  return new Date(bed.getTime() - bufferHours * 60 * 60 * 1000)
}

/**
 * Checks whether an entry was consumed after the day's cutoff time.
 */
export function isCaffeineEntryLate(entryAt, settings = DEFAULT_CAFFEINE_SETTINGS) {
  const at = entryAt instanceof Date ? entryAt : new Date(entryAt)
  const cutoff = calcCaffeineCutoff(at, settings)
  return at.getTime() >= cutoff.getTime()
}

/**
 * Evaluates impact on bedtime of drinking a specific dose right now.
 */
export function calcDrinkBedtimeImpact(drinkMg, atDate = new Date(), dayDate = new Date(), settings = DEFAULT_CAFFEINE_SETTINGS, existingEntries = []) {
  const now = atDate instanceof Date ? atDate : new Date(atDate)
  const bed = calcBedtime(dayDate, settings)
  const halfLife = Number(settings?.halfLifeHours || 5.5)

  const baselineAtBed = caffeineRemaining(existingEntries, bed, halfLife)

  const hoursToBed = Math.max(0, (bed.getTime() - now.getTime()) / (1000 * 60 * 60))
  const drinkAtBed = drinkMg * Math.pow(0.5, hoursToBed / halfLife)
  const totalAtBed = baselineAtBed + drinkAtBed

  return {
    baselineAtBed: Math.round(baselineAtBed * 10) / 10,
    drinkAtBed: Math.round(drinkAtBed * 10) / 10,
    totalAtBed: Math.round(totalAtBed * 10) / 10,
    isSafe: totalAtBed <= SLEEP_THRESHOLD_MG,
    hoursToBed: Math.round(hoursToBed * 10) / 10,
  }
}

/**
 * Calculates the latest moment this drink can be consumed so that at bedtime
 * remaining caffeine is <= sleepThreshold.
 */
export function calcLatestSafeTime(drinkMg, dayDate = new Date(), settings = DEFAULT_CAFFEINE_SETTINGS, existingEntries = [], sleepThreshold = SLEEP_THRESHOLD_MG) {
  const bed = calcBedtime(dayDate, settings)
  const halfLife = Number(settings?.halfLifeHours || 5.5)
  const baseline = caffeineRemaining(existingEntries, bed, halfLife)

  const headroom = sleepThreshold - baseline
  if (headroom <= 0) return null // Already exceeding or equal to threshold

  const hoursBeforeBed = (halfLife * Math.log(drinkMg / headroom)) / Math.LN2
  if (hoursBeforeBed <= 0) return bed // Drink is smaller than headroom, safe anytime

  return new Date(bed.getTime() - hoursBeforeBed * 60 * 60 * 1000)
}

/**
 * Gets day log data from S.caffeine.logs.
 */
export function getCaffeineDayLog(S, isoDate = todayISO()) {
  const log = S?.caffeine?.logs?.[isoDate] || {}
  const entries = Array.isArray(log.entries) ? log.entries : []
  const totalMg = entries.reduce((acc, e) => acc + (Number(e.mg) || (Number(e.mgPerServing || 0) * Number(e.servings || 1))), 0)

  return {
    date: isoDate,
    entries,
    totalMg: Math.round(totalMg),
    confirmed: Boolean(log.confirmed),
    notes: log.notes || '',
  }
}

/**
 * Immutably adds a caffeine entry to a day.
 */
export function addCaffeineEntry(caffeineState, isoDate, entryData) {
  const next = { ...(caffeineState || {}) }
  if (!next.logs) next.logs = {}
  const currentLog = next.logs[isoDate] || {}
  const prevEntries = Array.isArray(currentLog.entries) ? currentLog.entries : []

  const mgPerServing = Number(entryData.mgPerServing || 0)
  const servings = Number(entryData.servings || 1)
  const totalMg = Number(entryData.mg) || (mgPerServing * servings)

  const newEntry = {
    id: entryData.id || `caf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    drinkId: entryData.drinkId || 'custom',
    name: entryData.name || 'کافئین',
    kind: entryData.kind || 'coffee',
    serving: entryData.serving || 'یک وعده',
    mgPerServing,
    servings,
    mg: totalMg,
    at: entryData.at || new Date().toISOString(),
    note: entryData.note || '',
    reaction: entryData.reaction || null,
  }

  const nextEntries = [newEntry, ...prevEntries]
  const newTotal = nextEntries.reduce((acc, e) => acc + (Number(e.mg) || 0), 0)

  next.logs[isoDate] = {
    ...currentLog,
    entries: nextEntries,
    totalMg: Math.round(newTotal),
    confirmed: true, // logging entries confirms the day
    _ts: Date.now(),
  }

  return next
}

/**
 * Immutably updates an existing caffeine entry by id.
 */
export function updateCaffeineEntry(caffeineState, isoDate, patch) {
  const next = { ...(caffeineState || {}) }
  if (!next.logs?.[isoDate] || !patch?.id) return next

  const currentLog = next.logs[isoDate]
  const prevEntries = Array.isArray(currentLog.entries) ? currentLog.entries : []
  const nextEntries = prevEntries.map(entry => {
    if (entry.id !== patch.id) return entry
    const merged = { ...entry, ...patch }
    const mgPerServing = Number(merged.mgPerServing || 0)
    const servings = Number(merged.servings || 1)
    merged.mg = patch.mg != null ? Number(patch.mg) : (mgPerServing * servings)
    return merged
  })
  const newTotal = nextEntries.reduce((acc, e) => acc + (Number(e.mg) || 0), 0)

  next.logs = {
    ...next.logs,
    [isoDate]: {
      ...currentLog,
      entries: nextEntries,
      totalMg: Math.round(newTotal),
      _ts: Date.now(),
    },
  }

  return next
}

/**
 * Immutably removes a caffeine entry.
 */
export function removeCaffeineEntry(caffeineState, isoDate, entryId) {
  const next = { ...(caffeineState || {}) }
  if (!next.logs?.[isoDate]) return next

  const currentLog = next.logs[isoDate]
  const prevEntries = Array.isArray(currentLog.entries) ? currentLog.entries : []
  const nextEntries = prevEntries.filter(e => e.id !== entryId)
  const newTotal = nextEntries.reduce((acc, e) => acc + (Number(e.mg) || 0), 0)

  next.logs[isoDate] = {
    ...currentLog,
    entries: nextEntries,
    totalMg: Math.round(newTotal),
    _ts: Date.now(),
  }

  return next
}

/**
 * Toggles confirmation of a day (e.g. "روز بدون کافئین" or "ثبت کامل شد").
 */
export function toggleConfirmCaffeineDay(caffeineState, isoDate) {
  const next = { ...(caffeineState || {}) }
  if (!next.logs) next.logs = {}
  const currentLog = next.logs[isoDate] || {}

  next.logs[isoDate] = {
    ...currentLog,
    entries: Array.isArray(currentLog.entries) ? currentLog.entries : [],
    totalMg: currentLog.totalMg || 0,
    confirmed: !currentLog.confirmed,
    _ts: Date.now(),
  }

  return next
}

/**
 * Calculates the optimal morning first-cup window (60-90 minutes after wakeTime)
 * to avoid interfering with the natural morning cortisol awakening response.
 */
export function calcCortisolWindow(dayDate = new Date(), settings = DEFAULT_CAFFEINE_SETTINGS, now = new Date()) {
  const d = dayDate instanceof Date ? new Date(dayDate) : new Date(dayDate)
  const wakeMin = Number(settings?.wakeTime ?? DEFAULT_CAFFEINE_SETTINGS.wakeTime)
  const wakeDate = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(wakeMin / 60), wakeMin % 60, 0, 0)
  const windowStart = new Date(wakeDate.getTime() + 60 * 60 * 1000)
  const windowEnd = new Date(wakeDate.getTime() + 90 * 60 * 1000)
  const nowMs = (now instanceof Date ? now : new Date(now)).getTime()

  let phase = 'optimal' // 'wait' | 'optimal' | 'past'
  if (nowMs < windowStart.getTime()) phase = 'wait'
  else if (nowMs > windowEnd.getTime()) phase = 'past'

  const minutesUntilStart = Math.max(0, Math.round((windowStart.getTime() - nowMs) / 60000))

  return {
    wakeDate,
    windowStart,
    windowEnd,
    phase,
    minutesUntilStart,
  }
}

/**
 * Evaluates an active 7-day tolerance taper reset protocol.
 * Days 1-2: 75%, Days 3-4: 50%, Days 5-6: 25%, Day 7: 0mg washout.
 */
export function calcTaperStatus(caffeineState, isoDate = todayISO(), baseGoal = 200) {
  const taper = caffeineState?.taperReset
  if (!taper?.active || !taper?.startIso) {
    return { active: false, dayNumber: 0, factor: 1, effectiveGoal: baseGoal, pctReduction: 0 }
  }
  const start = new Date(`${taper.startIso}T12:00:00`)
  const cur = new Date(`${isoDate}T12:00:00`)
  const diffDays = Math.floor((cur.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays < 0 || diffDays >= 7) {
    return { active: false, dayNumber: 0, factor: 1, effectiveGoal: baseGoal, pctReduction: 0 }
  }
  const dayNumber = diffDays + 1
  const factor = dayNumber <= 2 ? 0.75 : dayNumber <= 4 ? 0.5 : dayNumber <= 6 ? 0.25 : 0
  const effectiveGoal = factor === 0 ? 0 : Math.max(25, Math.round((baseGoal * factor) / 5) * 5)
  return {
    active: true,
    dayNumber,
    factor,
    effectiveGoal,
    pctReduction: Math.round((1 - factor) * 100),
  }
}

/**
 * Summarizes daily metrics against target.
 */
export function calcCaffeineDaySummary(caffeineState, isoDate = todayISO(), now = new Date(), customSettings = null) {
  const settings = customSettings || { ...DEFAULT_CAFFEINE_SETTINGS, ...(caffeineState?.settings || {}) }
  const dayLog = getCaffeineDayLog({ caffeine: caffeineState }, isoDate)
  const cutoff = calcCaffeineCutoff(isoDate, settings)
  const bed = calcBedtime(isoDate, settings)

  const remainingNow = caffeineRemaining(dayLog.entries, now, settings.halfLifeHours)
  const remainingAtBed = caffeineRemaining(dayLog.entries, bed, settings.halfLifeHours)

  const baseGoal = settings.dailyGoal || 200
  const taper = calcTaperStatus(caffeineState, isoDate, baseGoal)
  const goal = taper.active ? taper.effectiveGoal : baseGoal
  const goalPct = goal > 0 ? Math.round((dayLog.totalMg / goal) * 100) : (dayLog.totalMg > 0 ? 100 : 0)
  const isOverGoal = dayLog.totalMg > goal

  const lateEntries = dayLog.entries.filter(e => isCaffeineEntryLate(e.at, settings))
  const hasLateCaffeine = lateEntries.length > 0

  const byKind = {}
  for (const e of dayLog.entries) {
    const k = e.kind || 'coffee'
    byKind[k] = (byKind[k] || 0) + (Number(e.mg) || 0)
  }

  return {
    date: isoDate,
    totalMg: dayLog.totalMg,
    goal,
    goalPct,
    isOverGoal,
    remainingNow: Math.round(remainingNow),
    currentMg: Math.round(remainingNow),
    remainingAtBed: Math.round(remainingAtBed),
    isSleepSafe: remainingAtBed <= SLEEP_THRESHOLD_MG,
    cutoffTime: cutoff,
    bedtime: bed,
    hasLateCaffeine,
    lateEntriesCount: lateEntries.length,
    confirmed: dayLog.confirmed,
    entriesCount: dayLog.entries.length,
    byKind,
  }
}

/**
 * Calculates consecutive sleep-clean days (no late caffeine & under/equal goal)
 * ending at endIso (looking back up to maxDays).
 */
export function calcCaffeineCleanStreak(caffeineState, endIso = todayISO(), customSettings = null, maxDays = 60) {
  const settings = customSettings || { ...DEFAULT_CAFFEINE_SETTINGS, ...(caffeineState?.settings || {}) }
  const logs = caffeineState?.logs || {}
  const endDate = new Date(endIso + 'T12:00:00')
  let streak = 0

  for (let i = 0; i < maxDays; i++) {
    const d = new Date(endDate)
    d.setDate(d.getDate() - i)
    const iso = d.toISOString().slice(0, 10)
    const log = logs[iso]
    if (!log) {
      if (i === 0) continue // today might not have been logged yet
      break
    }
    const entries = Array.isArray(log.entries) ? log.entries : []
    const hasActivity = entries.length > 0 || Boolean(log.confirmed)
    if (!hasActivity) {
      if (i === 0) continue
      break
    }
    const hasLate = entries.some(e => isCaffeineEntryLate(e.at, settings))
    if (hasLate) break
    streak++
  }

  return streak
}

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
