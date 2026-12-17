import { byMeasurementTime, healthDayRange, healthRecordDate, recordTime, sleepDays } from '../model/provider-records.js'
import { canReadHealthProvider, getProviderStatus, loadHealthConfig, readProviderAggregates, readProviderVitals } from './health-provider.js'
import { MOBILE } from '@app/lib/mobile.js'
import {
  estimateMobilityFromSteps,
  getPhoneActivityStatus,
  readPhoneStepHistory,
  readPhoneTodaySteps,
} from './phone-activity.js'

const DEVICE_FIELDS = {
  blood_oxygen: 'oxygenSaturation',
  heart_rate: 'heartRate',
  resting_heart_rate: 'restingHeartRate',
  hrv: 'hrv',
  skin_temperature: 'skinTemperature',
  blood_pressure: 'bloodPressure',
  body_composition: 'weight',
  menstruation: 'menstruation',
  sleep: 'sleep',
}

const pendingVitals = new Map()
const pendingDetails = new Map()
const DETAIL_CACHE_PREFIX = 'biopad:health-detail:v4:'
const DETAIL_CACHE_MAX_AGE = 7 * 24 * 60 * 60 * 1000

function detailCacheKey({ date, type, limit, historyDays, historyThrough }) {
  return `${DETAIL_CACHE_PREFIX}${type === 'sleep' ? 'sleep-v2' : type}:${date}:${limit}:${historyDays}${historyThrough ? `:${historyThrough}` : ''}`
}

function readCachedDetail(key) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const cached = JSON.parse(raw)
    if (!cached?.savedAt || Date.now() - cached.savedAt > DETAIL_CACHE_MAX_AGE || !cached.result?.ok) {
      localStorage.removeItem(key)
      return null
    }
    return cached
  } catch {
    return null
  }
}

function writeCachedDetail(key, result) {
  try {
    localStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), result }))
  } catch {
    // A full or unavailable WebView storage should not prevent Health Connect reads.
  }
}

function detailFreshnessMs({ type, date }) {
  const today = new Date()
  const isToday = date === `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  if (!isToday) return 24 * 60 * 60 * 1000
  if (type === 'sleep') return 30 * 60 * 1000
  return 3 * 60 * 1000
}

async function readDetailVitals(startTime, endTime, fields) {
  const key = `${startTime}:${Math.floor(endTime / 1000)}:${fields.join(',')}`
  if (!pendingVitals.has(key)) {
    const request = readProviderVitals({ startTime, endTime, fields }).finally(() => pendingVitals.delete(key))
    pendingVitals.set(key, request)
  }
  return pendingVitals.get(key)
}

export async function readPhoneStepsRecords(date, limit) {
  if (!MOBILE) return []
  const status = await getPhoneActivityStatus().catch(() => null)
  if (!status?.available) return []

  const today = healthRecordDate(Date.now())
  const [todayRes, historyRes] = await Promise.all([
    date === today ? readPhoneTodaySteps().catch(() => null) : Promise.resolve(null),
    readPhoneStepHistory().catch(() => null),
  ])

  const byDate = new Map()
  for (const item of historyRes?.history || []) {
    if (item?.date && item.steps != null) {
      byDate.set(item.date, { date: item.date, steps: Number(item.steps), stepsSource: 'phone_sensor' })
    }
  }
  if (todayRes?.available) {
    for (const item of todayRes.history || []) {
      if (item?.date && item.steps != null && !byDate.has(item.date)) {
        byDate.set(item.date, { date: item.date, steps: Number(item.steps), stepsSource: 'phone_sensor' })
      }
    }
    byDate.set(today, {
      date: today,
      steps: Number(todayRes.steps ?? 0),
      stepsSource: 'phone_sensor',
      hourlySteps: Array.isArray(todayRes.hourlySteps) ? todayRes.hourlySteps : [],
    })
  } else if (byDate.has(today) && Array.isArray(historyRes?.hourlySteps)) {
    byDate.get(today).hourlySteps = historyRes.hourlySteps
  }

  const { startTime } = healthDayRange(date)
  const records = []
  for (let index = 0; index < Math.min(limit, 30); index++) {
    const day = new Date(startTime)
    day.setDate(day.getDate() - index)
    const recordDate = healthRecordDate(day.getTime())
    const entry = byDate.get(recordDate)
    if (!entry) continue
    const est = estimateMobilityFromSteps(entry.steps)
    records.push({
      ...entry,
      ...est,
    })
  }
  return records
}

async function readDeviceRecords(type, date, limit, historyDays, historyThrough) {
  const [status, config] = await Promise.all([getProviderStatus(), loadHealthConfig()])
  if (!canReadHealthProvider(status) || !config.on) {
    return type === 'steps' ? await readPhoneStepsRecords(date, limit) : []
  }

  const { startTime, endTime } = healthDayRange(date)
  if (!(endTime > startTime)) return []
  if (type === 'calories') {
    const totals = await readProviderAggregates({ startTime, endTime })
    return totals?.activeCalories != null || totals?.totalCalories != null || totals?.steps != null ? [{ ...totals, date, provider: status.provider }] : []
  }
  if (type === 'steps') {
    const records = await Promise.all(Array.from({ length: Math.min(limit, 30) }, async (_, index) => {
      const day = new Date(startTime)
      day.setDate(day.getDate() - index)
      const recordDate = healthRecordDate(day.getTime())
      const totals = await readProviderAggregates({ ...healthDayRange(recordDate), includeHourlySteps: index === 0 })
      if (totals?.steps == null) return null
      if (totals.stepsSource === 'phone_sensor') {
        const est = estimateMobilityFromSteps(totals.steps)
        return {
          ...totals,
          distanceMeters: totals.distanceMeters ?? est.distanceMeters,
          activeMinutes: totals.activeMinutes ?? est.activeMinutes,
          activeCalories: totals.activeCalories ?? est.activeCalories,
          date: recordDate,
        }
      }
      return { ...totals, date: recordDate }
    }))
    const valid = records.filter(Boolean)
    if (valid.length > 0) return valid
    return await readPhoneStepsRecords(date, limit)
  }

  // Sleep records can start the previous evening and belong to their local wake-up day.
  const firstDay = new Date(startTime)
  firstDay.setDate(firstDay.getDate() - (historyDays - 1))
  const start = firstDay.getTime() - (type === 'sleep' ? 36 * 3600000 : 0)
  const isHeartTrend = type === 'resting_heart_rate' || type === 'hrv'
  const fields = type === 'body_composition' ? ['weight', 'bodyFat', 'boneMass', 'leanBodyMass']
    : type === 'sleep' ? ['sleep', 'restingHeartRate', 'hrv', 'oxygenSaturation', 'heartRate', 'respiratoryRate']
      : isHeartTrend ? ['restingHeartRate', 'hrv'] : [DEVICE_FIELDS[type]]
  const historyEnd = historyThrough ? healthDayRange(historyThrough).endTime : endTime
  const readEnd = type === 'sleep' ? Math.min(Date.now(), historyEnd + 86400000) : historyEnd
  const vitals = await readDetailVitals(start, readEnd, fields)
  const samples = vitals?.[DEVICE_FIELDS[type]]
  if (type === 'menstruation') {
    return byMeasurementTime(samples, record => Number(record.start))
      .filter(record => record.start < endTime && record.end > start)
  }
  if (type === 'sleep') {
    const duringSleep = (records, session) => byMeasurementTime(records)
      .filter(sample => session.sessions.some(part => recordTime(sample) >= part.start && recordTime(sample) < part.end))
    return sleepDays(samples)
      .filter(session => session.date <= (historyThrough ?? date))
      .map(session => ({
        ...session,
        restingBpm: duringSleep(vitals?.restingHeartRate, session).at(-1)?.bpm,
        hrvMs: duringSleep(vitals?.hrv, session).at(-1)?.rmssd
          ?? duringSleep(vitals?.hrv, session).at(-1)?.sdnn,
        spo2: duringSleep(vitals?.oxygenSaturation, session).at(-1)?.percentage,
        sleepBpm: duringSleep(vitals?.heartRate, session).at(-1)?.bpm,
        respiratoryRate: duringSleep(vitals?.respiratoryRate, session).at(-1)?.rate,
      }))
  }
  const inDay = record => {
    const time = recordTime(record)
    return time >= start && time < historyEnd
  }
  if (type === 'body_composition') {
    const weights = byMeasurementTime(samples).filter(inDay).map(record => ({ ...record, weightKg: record.kg }))
    const bodyFat = byMeasurementTime(vitals?.bodyFat).filter(inDay)
      .map(record => ({ ...record, bodyFatPercent: record.percentage }))
    const bone = byMeasurementTime(vitals?.boneMass).filter(inDay)
      .map(record => ({ ...record, boneMassKg: record.kg }))
    const lean = byMeasurementTime(vitals?.leanBodyMass).filter(inDay)
      .map(record => ({ ...record, leanMassKg: record.kg }))
    return byMeasurementTime([...weights, ...bodyFat, ...bone, ...lean])
  }
  const records = byMeasurementTime(samples).filter(inDay)
  return type === 'skin_temperature'
    ? records.filter(record => record.delta != null || record.baselineCelsius != null || record.celsius != null)
    : records
}

async function fetchFreshHealthDetailRecords({ date, type, limit = 100, historyDays = 1, historyThrough }) {
  const device = await readDeviceRecords(type, date, limit, historyDays, historyThrough)
  if (type === 'steps') {
    return { ok: true, records: device.sort((a, b) => a.date.localeCompare(b.date)) }
  }
  if (type === 'sleep') {
    const history = new Map()
    for (const record of device) {
      if (!history.has(record.date)) history.set(record.date, record)
    }
    const day = history.get(date)
    return { ok: true, records: day ? [day] : [], history: Object.fromEntries(history) }
  }
  if (type === 'blood_oxygen') {
    const daily = new Map()
    for (const reading of device) {
      const sampleDate = healthRecordDate(recordTime(reading))
      const oxygenSaturation = Number(reading.percentage)
      if (sampleDate && oxygenSaturation > 0 && oxygenSaturation <= 100) {
        daily.set(sampleDate, { date: sampleDate, oxygenSaturation })
      }
    }
    return { ok: true, records: device.filter(record => healthRecordDate(recordTime(record)) === date), summaries: [...daily.values()] }
  }
  if (type === 'heart_rate') {
    const dateFor = record => healthRecordDate(recordTime(record), record.zoneOffsetSeconds)
    const all = byMeasurementTime(device)
    const selected = all.filter(record => dateFor(record) === date)
    const daily = new Map()
    for (const record of all) {
      const day = dateFor(record)
      const bpm = Number(record.bpm)
      if (!day || !(bpm > 0)) continue
      if (!daily.has(day)) daily.set(day, { date: day, count: 0, total: 0, min: bpm, max: bpm })
      const summary = daily.get(day)
      summary.count += 1
      summary.total += bpm
      summary.min = Math.min(summary.min, bpm)
      summary.max = Math.max(summary.max, bpm)
    }
    return {
      ok: true,
      records: selected,
      history: [...daily.values()].map(day => ({ ...day, average: Math.round(day.total / day.count) })),
    }
  }
  return { ok: true, records: type === 'heart_rate' ? device : device.slice(-limit) }
}

export async function fetchHealthDetailRecords({ date, type, limit = 100, historyDays = 1, historyThrough, force = false }) {
  const request = { date, type, limit, historyDays, historyThrough }
  const key = detailCacheKey(request)
  const config = await loadHealthConfig().catch(() => ({ on: false }))
  const cached = config.on ? readCachedDetail(key) : null

  if (cached && !force) {
    if (Date.now() - cached.savedAt > detailFreshnessMs(request) && !pendingDetails.has(key)) {
      const refresh = fetchFreshHealthDetailRecords(request)
        .then(result => {
          if (result?.ok) writeCachedDetail(key, result)
          return result
        })
        .catch(() => {})
        .finally(() => pendingDetails.delete(key))
      pendingDetails.set(key, refresh)
    }
    return cached.result
  }

  if (pendingDetails.has(key)) return pendingDetails.get(key)
  const pending = fetchFreshHealthDetailRecords(request)
    .then(result => {
      if (result?.ok && config.on) writeCachedDetail(key, result)
      return result
    })
    .finally(() => pendingDetails.delete(key))
  pendingDetails.set(key, pending)
  return pending
}
