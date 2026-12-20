import { ENERGY_RATINGS, MOOD_LEVELS, SORENESS_LEVELS, STRESS_LEVELS, readinessOf } from './readiness-inputs.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { fmtNum, isoOf, todayISO } from '@shared/lib/i18n/format.js'
import { dayNoteOf } from '../../../workout/lib/day-notes.js'
import { muscleRecoveryForecast } from '../../../workout/lib/progression/recovery.js'
import { bodyweightKgOf } from '../../../workout/lib/progression/structuralBalance.js'

export const READINESS_WEIGHTS = { sleep: 0.30, stressMood: 0.20, strain: 0.25, biometrics: 0.25 }
export const clampScore = n => Math.round(Math.max(0, Math.min(100, n)))
export const validNumber = (n, min, max) => n != null && n !== '' && typeof n !== 'boolean' && Number.isFinite(Number(n)) && Number(n) >= min && Number(n) <= max ? Number(n) : null
export const mean = values => values.length ? values.reduce((a, b) => a + b, 0) / values.length : null
const median = values => {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}
export function dateBefore(iso, days) {
  const d = new Date(iso + 'T12:00:00')
  d.setDate(d.getDate() - days)
  return isoOf(d)
}
export function scoreTime(iso, now = Date.now()) {
  return Math.min(now, new Date(iso + 'T23:59:59.999').getTime())
}
const tr = (fa, en) => baseLang(getLang()) === 'fa' ? fa : en
export const toneForScore = score => score == null ? '#94A3B8' : score >= 80 ? '#10B981' : score >= 60 ? '#0284C7' : score >= 45 ? '#D97706' : '#DC2626'
function pillar(key, score, titleFa, titleEn, detailsFa, detailsEn, extra = {}) {
  const statusFa = score == null ? 'داده کافی نیست' : score >= 80 ? 'مطلوب در مدل' : score >= 60 ? 'متوسط' : 'نیازمند توجه'
  const statusEn = score == null ? 'Insufficient data' : score >= 80 ? 'Favorable in model' : score >= 60 ? 'Moderate' : 'Needs attention'
  return { score, recorded: score != null, weight: READINESS_WEIGHTS[key], titleFa, title: tr(titleFa, titleEn),
    statusFa, status: tr(statusFa, statusEn), detailsFa, details: tr(detailsFa, detailsEn), tone: toneForScore(score), ...extra }
}

export function sleepMinutesFor(S, iso) {
  const entry = S?.sleep?.[iso]
  const manual = entry?.totalMinutes ?? (entry?.mainMinutes != null ? Number(entry.mainMinutes) + Number(entry.napMinutes || 0) : null)
  return validNumber(manual, 1, 1440) ?? validNumber(S?.healthMetrics?.dailySummaries?.[iso]?.sleepMinutes, 1, 1440)
}
export const sleepTargetFor = S => validNumber(S?.goals?.recovery?.targetSleepMinutes, 420, 600) ?? 480
export function evaluateSleepPillar(S, iso = todayISO()) {
  const actualMinutes = sleepMinutesFor(S, iso)
  const needMinutes = sleepTargetFor(S)
  const recent = Array.from({ length: 3 }, (_, i) => sleepMinutesFor(S, dateBefore(iso, i))).filter(n => n != null)
  // Actual duration and the average of recorded recent nights. No invented stages or quality.
  const durationScore = n => Math.min(100, n / needMinutes * 100)
  const score = actualMinutes == null ? null : clampScore(durationScore(actualMinutes) * 0.75 + durationScore(mean(recent)) * 0.25)
  return pillar('sleep', score, 'خواب و بازیابی', 'Sleep & recovery',
    actualMinutes == null ? 'خواب این روز ثبت نشده است.' : `${fmtNum(actualMinutes / 60)} ساعت خواب از هدف ${fmtNum(needMinutes / 60)} ساعت`,
    actualMinutes == null ? 'No sleep logged for this day.' : `${fmtNum(actualMinutes / 60)}h of ${fmtNum(needMinutes / 60)}h target`,
    { actualMinutes, needMinutes, daysRecorded: recent.length })
}

export function evaluateStressMoodPillar(S, iso = todayISO()) {
  const raw = S?.readiness?.[iso] || {}
  const note = dayNoteOf(S, iso)
  const r = readinessOf(S, iso)
  const answers = [
    ['stress', raw.stress ?? (note?.contextTags?.includes('high_stress') ? 4 : null), STRESS_LEVELS, 'val', 0.35],
    ['energy', raw.energy ?? note?.energy, ENERGY_RATINGS, 'val', 0.35],
    ['mood', raw.mood ?? note?.mood, MOOD_LEVELS, 'val', 0.15],
    ['soreness', raw.soreness ?? note?.sorenessLevel ?? (note?.soreness?.length ? 'moderate' : null), SORENESS_LEVELS, 'id', 0.15],
  ].filter(([key]) => !Array.isArray(raw.loggedFields) || raw.loggedFields.includes(key))
    .map(([key, value, table, field, weight]) => ({ key, weight, item: table.find(m => m[field] === value) }))
    .filter(x => x.item)
  const weight = answers.reduce((sum, a) => sum + a.weight, 0)
  const score = weight ? clampScore(answers.reduce((sum, a) => sum + a.item.score * a.weight, 0) / weight) : null
  return pillar('stressMood', score, 'احساس و کوفتگی', 'Well-being & soreness',
    `${fmtNum(answers.length)} از ۴ پاسخ ثبت شده`, `${answers.length} of 4 responses recorded`,
    { coverage: weight, stressVal: r.stress, moodVal: r.mood, energyVal: r.energy, sorenessId: r.soreness })
}

export function evaluateActivityStrainPillar(S, iso = todayISO(), now = Date.now()) {
  const workouts = S?.workouts || []
  const at = scoreTime(iso, now)
  const forecast = muscleRecoveryForecast(workouts, at, { unit: S?.unit, bodyweightKg: bodyweightKgOf(S || {}) })
  const tracked = forecast.filter(m => m.hasStimulus)
  const fatigue = tracked.map(m => m.fatigue).sort((a, b) => b - a)
  // Local worst-case and average of three hardest-hit muscles; no absolute kg threshold.
  const burden = fatigue.length ? 0.6 * fatigue[0] + 0.4 * mean(fatigue.slice(0, 3)) : null
  const score = burden == null ? null : clampScore(100 * (1 - burden))
  let consecutiveDays = 0
  for (let i = 1; i <= 7 && workouts.some(w => w.d === dateBefore(iso, i)); i++) consecutiveDays++
  return pillar('strain', score, 'ریکاوری عضلانی', 'Muscle recovery',
    tracked.length ? `محاسبه خستگی ${fmtNum(tracked.length)} عضله از تمرین‌های ثبت‌شده` : 'تمرین قابل ارزیابی ثبت نشده است.',
    tracked.length ? `Estimated fatigue of ${tracked.length} muscles from logged training` : 'No assessable training logged.',
    { consecutiveDays, maxFatigue: fatigue[0] ?? null, muscles: forecast })
}

function bioValues(S, iso) {
  const row = S?.healthMetrics?.dailySummaries?.[iso] || {}
  const r = S?.readiness?.[iso] || {}
  return {
    hrv: validNumber(row.hrvRmssd ?? r.hrvRmssd ?? r.hrv, 1, 350),
    sdnn: validNumber(row.hrvSdnn, 1, 350),
    rhr: validNumber(row.restingHeartRate ?? r.restingHeartRate ?? r.rhr, 25, 150),
  }
}
export function evaluateBiometricsPillar(S, iso = todayISO()) {
  const current = bioValues(S, iso)
  const history = Array.from({ length: 28 }, (_, i) => bioValues(S, dateBefore(iso, i + 1)))
  const hrvKey = current.hrv != null ? 'hrv' : 'sdnn'
  const parts = []
  const compare = (key, weight, transform, floor, adverse) => {
    const values = history.map(r => r[key]).filter(n => n != null)
    if (current[key] == null || values.length < 7) return null
    const transformed = values.map(transform)
    const center = median(transformed)
    const spread = Math.max(floor, 1.4826 * median(transformed.map(n => Math.abs(n - center))))
    const z = (transform(current[key]) - center) / spread
    const score = clampScore(90 - 22 * adverse(z))
    parts.push({ score, weight })
    return { baseline: median(values), days: values.length, score, z: Math.round(z * 100) / 100 }
  }
  // HRV on log scale, only same measurement method; resting HR on bpm scale.
  // Use a 0.5 MAD smallest-worthwhile-change deadzone so normal daily noise stays optimal.
  const hrvInfo = compare(hrvKey, 0.6, Math.log, 0.10, z => Math.max(0, -z - 0.5, z - 2))
  const rhrInfo = compare('rhr', 0.4, n => n, 3, z => Math.max(0, z - 0.5))
  const weight = parts.reduce((sum, p) => sum + p.weight, 0)
  const score = weight ? clampScore(parts.reduce((sum, p) => sum + p.score * p.weight, 0) / weight) : null
  const hasData = Object.values(current).some(n => n != null)
  return pillar('biometrics', score, 'علائم حیاتی نسبت به خط پایه', 'Personal vital trends',
    !hasData ? 'HRV یا ضربان استراحت ثبت نشده است.' : score == null ? 'در حال ساخت خط پایه؛ حداقل ۷ روز سابقه لازم است.' : 'مقایسه با میانه ۲۸ روز گذشته، نه آستانه عمومی',
    !hasData ? 'No HRV or resting HR recorded.' : score == null ? 'Calibrating: at least 7 prior days needed.' : 'Compared with the prior 28-day personal median',
    { hasData, coverage: weight, hrv: current[hrvKey], hrvMethod: hrvKey === 'hrv' ? 'RMSSD' : 'SDNN', rhr: current.rhr, hrvInfo, rhrInfo })
}
