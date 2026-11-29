import { byMeasurementTime, healthDayRange, healthRecordDate, recordTime, sleepSessionMetrics } from '../model/provider-records.js'
import { getProviderStatus, HEALTH_PROVIDERS, loadHealthConfig, readProviderAggregates, readProviderVitals } from './health-provider.js'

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

async function readDetailVitals(startTime, endTime, fields) {
  const key = `${startTime}:${Math.floor(endTime / 1000)}:${fields.join(',')}`
  if (!pendingVitals.has(key)) {
    const request = readProviderVitals({ startTime, endTime, fields }).finally(() => pendingVitals.delete(key))
    pendingVitals.set(key, request)
  }
  return pendingVitals.get(key)
}

async function readDeviceRecords(type, date, limit, historyDays) {
  const [status, config] = await Promise.all([getProviderStatus(), loadHealthConfig()])
  if (status.provider !== HEALTH_PROVIDERS.HEALTH_CONNECT || status.status !== 'available'
    || !(status.readGranted ?? status.granted) || !config.on) return []

  const { startTime, endTime } = healthDayRange(date)
  if (!(endTime > startTime)) return []
  if (type === 'calories') {
    const totals = await readProviderAggregates({ startTime, endTime })
    return totals?.activeCalories != null || totals?.totalCalories != null ? [{ ...totals, date }] : []
  }
  if (type === 'steps') {
    const records = await Promise.all(Array.from({ length: Math.min(limit, 7) }, async (_, index) => {
      const day = new Date(startTime)
      day.setDate(day.getDate() - index)
      const recordDate = healthRecordDate(day.getTime())
      const totals = await readProviderAggregates({ ...healthDayRange(recordDate), includeHourlySteps: index === 0 })
      return totals?.steps != null ? { ...totals, date: recordDate } : null
    }))
    return records.filter(Boolean)
  }

  // Sleep records can start the previous evening and belong to their local wake-up day.
  const pastHours = type === 'sleep' ? historyDays * 24 + 12 : (historyDays - 1) * 24
  const start = startTime - pastHours * 3600000
  const isHeartTrend = type === 'resting_heart_rate' || type === 'hrv'
  const fields = type === 'body_composition' ? ['weight', 'bodyFat']
    : type === 'sleep' ? ['sleep', 'restingHeartRate', 'hrv', 'oxygenSaturation']
      : isHeartTrend ? ['restingHeartRate', 'hrv'] : [DEVICE_FIELDS[type]]
  const readEnd = type === 'sleep' ? Math.min(Date.now(), endTime + 86400000) : endTime
  const vitals = await readDetailVitals(start, readEnd, fields)
  const samples = vitals?.[DEVICE_FIELDS[type]]
  if (type === 'menstruation') {
    return byMeasurementTime(samples, record => Number(record.start))
      .filter(record => record.start < endTime && record.end > start)
  }
  if (type === 'sleep') {
    const duringSleep = (records, session) => byMeasurementTime(records)
      .filter(sample => recordTime(sample) >= session.start && recordTime(sample) < session.end)
    return byMeasurementTime(samples).map(sleepSessionMetrics)
      .filter(session => session && session.date <= date)
      .map(session => ({
        ...session,
        restingBpm: duringSleep(vitals?.restingHeartRate, session).at(-1)?.bpm,
        hrvMs: duringSleep(vitals?.hrv, session).at(-1)?.rmssd,
        spo2: duringSleep(vitals?.oxygenSaturation, session).at(-1)?.percentage,
      }))
      .sort((a, b) => b.durationMinutes - a.durationMinutes || b.end - a.end)
  }
  const inDay = record => {
    const time = recordTime(record)
    return time >= start && time < endTime
  }
  if (type === 'body_composition') {
    const weights = byMeasurementTime(samples).filter(inDay).map(record => ({ ...record, weightKg: record.kg }))
    const bodyFat = byMeasurementTime(vitals?.bodyFat).filter(inDay)
      .map(record => ({ ...record, bodyFatPercent: record.percentage }))
    return byMeasurementTime([...weights, ...bodyFat])
  }
  const records = byMeasurementTime(samples).filter(inDay)
  return type === 'skin_temperature' ? records.filter(record => record.delta != null) : records
}

export async function fetchHealthDetailRecords({ date, type, limit = 100, historyDays = 1 }) {
  const device = await readDeviceRecords(type, date, limit, historyDays)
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
  return { ok: true, records: type === 'heart_rate' ? device : device.slice(-limit) }
}
