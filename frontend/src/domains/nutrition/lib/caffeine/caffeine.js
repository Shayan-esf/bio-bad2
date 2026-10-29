import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const SLEEP_THRESHOLD_MG = 50.0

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
    popular: true,
  },
  {
    id: 'cola',
    name: 'نوشابه کولا',
    enName: 'Cola',
    kind: 'soda',
    serving: 'یک قوطی · ۳۳۰ میلی‌لیتر',
    mg: 35,
    popular: false,
  },
  {
    id: 'dark_chocolate',
    name: 'شکلات تلخ',
    enName: 'Dark Chocolate',
    kind: 'other',
    serving: 'یک سهم · ۳۰ گرم',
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
 * Summarizes daily metrics against target.
 */
export function calcCaffeineDaySummary(caffeineState, isoDate = todayISO(), now = new Date(), customSettings = null) {
  const settings = customSettings || { ...DEFAULT_CAFFEINE_SETTINGS, ...(caffeineState?.settings || {}) }
  const dayLog = getCaffeineDayLog({ caffeine: caffeineState }, isoDate)
  const cutoff = calcCaffeineCutoff(isoDate, settings)
  const bed = calcBedtime(isoDate, settings)

  const remainingNow = caffeineRemaining(dayLog.entries, now, settings.halfLifeHours)
  const remainingAtBed = caffeineRemaining(dayLog.entries, bed, settings.halfLifeHours)

  const goal = settings.dailyGoal || 200
  const goalPct = goal > 0 ? Math.round((dayLog.totalMg / goal) * 100) : 0
  const isOverGoal = dayLog.totalMg > goal

  const lateEntries = dayLog.entries.filter(e => isCaffeineEntryLate(e.at, settings))
  const hasLateCaffeine = lateEntries.length > 0

  return {
    date: isoDate,
    totalMg: dayLog.totalMg,
    goal,
    goalPct,
    isOverGoal,
    remainingNow: Math.round(remainingNow),
    remainingAtBed: Math.round(remainingAtBed),
    isSleepSafe: remainingAtBed <= SLEEP_THRESHOLD_MG,
    cutoffTime: cutoff,
    bedtime: bed,
    hasLateCaffeine,
    lateEntriesCount: lateEntries.length,
    confirmed: dayLog.confirmed,
    entriesCount: dayLog.entries.length,
  }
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
