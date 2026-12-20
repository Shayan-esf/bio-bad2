import { byMeasurementTime, healthRecordDate, recordTime, sleepDays } from '../../model/provider-records.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { calculateComprehensiveReadiness } from './readiness-model.js'
import { dateBefore, sleepMinutesFor, sleepTargetFor, validNumber, mean, clampScore, evaluateStressMoodPillar, evaluateBiometricsPillar } from './readiness-pillars.js'

export const HEALTH_SCORE_VERSION = 'biopad-wellness-v1'
const isDate = date => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
const finiteFields = row => Object.fromEntries(Object.entries(row || {}).filter(([, value]) => typeof value === 'number' && Number.isFinite(value)))

/** Join actual dated observations without copying last week's vitals into today. */
export function mergeHealthScoreData(S, summaries = [], snapshot, iso = todayISO()) {
  const days = { ...(S?.healthMetrics?.dailySummaries || {}) }
  const merge = (date, values) => {
    if (!isDate(date) || date > iso) return
    const fields = finiteFields(values)
    if (Object.keys(fields).length) days[date] = { ...days[date], ...fields }
  }
  for (const row of summaries || []) merge(row.date, row)
  const { vit, aggs } = snapshot || {}
  for (const [type, fields] of [
    ['restingHeartRate', { restingHeartRate: 'bpm' }],
    ['hrv', { hrvRmssd: 'rmssd', hrvSdnn: 'sdnn' }],
    ['heartRate', { heartRate: 'bpm' }],
    ['oxygenSaturation', { oxygenSaturation: 'percentage' }],
    ['bloodPressure', { bloodPressureSystolic: 'systolic', bloodPressureDiastolic: 'diastolic' }],
    ['skinTemperature', { skinTemperature: 'delta' }],
    ['weight', { weightKg: 'kg' }],
    ['bodyFat', { bodyFatPercent: 'percentage' }],
    ['respiratoryRate', { respiratoryRate: 'rate' }],
    ['vo2Max', { vo2Max: 'vo2' }],
    ['bloodGlucose', { bloodGlucose: 'mgDl' }],
  ]) {
    for (const record of byMeasurementTime(vit?.[type])) {
      merge(healthRecordDate(recordTime(record), record.zoneOffsetSeconds), Object.fromEntries(Object.entries(fields).map(([out, field]) => [out, record[field]])))
    }
  }
  for (const day of sleepDays(vit?.sleep)) merge(day.date, { sleepMinutes: day.durationMinutes })
  // Aggregates from readHealthSyncSnapshot are the current local day only.
  if (iso === todayISO()) merge(iso, { steps: aggs?.steps, activeMinutes: aggs?.activeMinutes, activeCalories: aggs?.activeCalories })
  return { ...S, healthMetrics: { ...S?.healthMetrics, dailySummaries: days } }
}

/**
 * Non-clinical wellness index, not a population cardiovascular risk score.
 * Components measure observed goal attainment / reported well-being / personal trends.
 * Exclude unobserved values, don't penalize early-day steps, and never average vital
 * signs such as BP or oxygen into a number that could hide an abnormal reading.
 */
export function calculateHealthOverview(S, iso = todayISO(), now = Date.now()) {
  const recovery = calculateComprehensiveReadiness(S, iso, now)
  const rows = S?.healthMetrics?.dailySummaries || {}
  const dates = Array.from({ length: 7 }, (_, i) => dateBefore(iso, i))
  const priorDates = Array.from({ length: 7 }, (_, i) => dateBefore(iso, i + 1))
  const sleepTarget = sleepTargetFor(S)
  const stepsGoal = validNumber(S?.goals?.activity?.steps ?? S?.goals?.steps, 100, 100000) ?? 10000
  const sleeps = dates.map(d => sleepMinutesFor(S, d)).filter(n => n != null)
  const steps = priorDates.map(d => validNumber(rows[d]?.steps, 0, 100000)).filter(n => n != null)
  const subjective = dates.map(d => evaluateStressMoodPillar(S, d)).filter(p => p.score != null && p.coverage >= 0.5)
  const vitals = dates.map(d => evaluateBiometricsPillar(S, d)).filter(p => p.score != null)
  const component = (id, values, weight, minimum = 3) => ({
    id, score: values.length >= minimum ? clampScore(mean(values)) : null, days: values.length,
    weight, coverage: values.length >= minimum ? values.length / 7 : 0,
  })
  const components = [
    component('sleep', sleeps.map(n => Math.min(100, n / sleepTarget * 100)), 0.35),
    component('activity', steps.map(n => Math.min(100, n / stepsGoal * 100)), 0.30),
    component('wellbeing', subjective.map(p => p.score), 0.20),
    component('vitalTrend', vitals.map(p => p.score), 0.15),
  ]
  const scored = components.filter(p => p.score != null)
  const coverage = components.reduce((sum, p) => sum + p.weight * p.coverage, 0)
  const effectiveWeight = scored.reduce((sum, p) => sum + p.weight * p.coverage, 0)
  const healthScore = scored.length >= 2 && effectiveWeight >= 0.25
    ? clampScore(scored.reduce((sum, p) => sum + p.score * p.weight * p.coverage, 0) / effectiveWeight)
    : null
  const todayRow = rows[iso] || {}
  const readiness = S?.readiness?.[iso] || {}
  const fields = [
    ['sleep', sleepMinutesFor(S, iso) != null],
    ['activity', validNumber(todayRow.steps, 0, 100000) != null],
    ['heartRate', validNumber(todayRow.heartRate, 20, 250) != null],
    ['restingHeartRate', validNumber(todayRow.restingHeartRate ?? readiness.restingHeartRate, 25, 150) != null],
    ['hrv', validNumber(todayRow.hrvRmssd ?? todayRow.hrvSdnn ?? readiness.hrvRmssd, 1, 350) != null],
    ['oxygen', validNumber(todayRow.oxygenSaturation, 1, 100) != null],
    ['pressure', validNumber(todayRow.bloodPressureSystolic, 30, 300) != null && validNumber(todayRow.bloodPressureDiastolic, 20, 200) != null],
    ['temperature', validNumber(todayRow.skinTemperature, -15, 15) != null],
    ['weight', validNumber(todayRow.weightKg, 10, 500) != null || (S?.bodyweight || []).some(w => w.d === iso && validNumber(w.w, 10, 1000) != null)],
    ['bodyFat', validNumber(todayRow.bodyFatPercent, 1, 80) != null],
    ['calories', validNumber(todayRow.activeCalories, 0, 10000) != null],
    ['respiratory', validNumber(todayRow.respiratoryRate, 1, 100) != null],
    ['vo2', validNumber(todayRow.vo2Max, 1, 100) != null],
    ['glucose', validNumber(todayRow.bloodGlucose, 1, 1000) != null],
  ].map(([id, available]) => ({ id, available }))
  const count = fields.filter(f => f.available).length
  return { version: HEALTH_SCORE_VERSION, recovery, healthScore, healthCoverage: Math.round(coverage * 100), components,
    vitalReadings: { oxygen: validNumber(todayRow.oxygenSaturation, 1, 100), systolic: validNumber(todayRow.bloodPressureSystolic, 30, 300), diastolic: validNumber(todayRow.bloodPressureDiastolic, 20, 200) }, dataCount: count, dataTotal: fields.length, dataScore: Math.round(count / fields.length * 100), fields }
}
