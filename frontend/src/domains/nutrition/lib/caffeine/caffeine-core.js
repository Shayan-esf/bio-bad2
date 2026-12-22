/* Caffeine elimination, bedtime cutoff, daily logging, and 7-day taper calculations. */
import { todayISO } from '@shared/lib/i18n/format.js'
import { DEFAULT_CAFFEINE_SETTINGS, SLEEP_THRESHOLD_MG } from './caffeine-constants.js'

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

