/**
 * Pure age- and sex-specific sleep & recovery norms engine.
 * Zero server overhead — compact static reference tables aligned with
 * National Sleep Foundation (NSF) duration guidelines and published
 * population reference ranges (CDC NHANES-style RHR & RMSSD bands).
 */

export const AGE_GROUPS = [
  { id: '14-17', min: 0, max: 17, labelFa: '۱۴ تا ۱۷ سال' },
  { id: '18-25', min: 18, max: 25, labelFa: '۱۸ تا ۲۵ سال' },
  { id: '26-39', min: 26, max: 39, labelFa: '۲۶ تا ۳۹ سال' },
  { id: '40-54', min: 40, max: 54, labelFa: '۴۰ تا ۵۴ سال' },
  { id: '55-64', min: 55, max: 64, labelFa: '۵۵ تا ۶۴ سال' },
  { id: '65+', min: 65, max: 120, labelFa: '۶۵ سال به بالا' },
]

// National Sleep Foundation recommended vs acceptable ranges (hours/night).
const SLEEP_DURATION_NORMS = {
  '14-17': { recommended: [8, 10], acceptable: [7, 11], optimalMid: 9.0 },
  '18-25': { recommended: [7, 9], acceptable: [6, 11], optimalMid: 8.0 },
  '26-39': { recommended: [7, 9], acceptable: [6, 10], optimalMid: 8.0 },
  '40-54': { recommended: [7, 9], acceptable: [6, 10], optimalMid: 7.8 },
  '55-64': { recommended: [7, 9], acceptable: [6, 10], optimalMid: 7.5 },
  '65+': { recommended: [7, 8], acceptable: [5, 9], optimalMid: 7.5 },
}

// Resting Heart Rate (bpm) reference bands [athlete, good, average, elevated] (upper bounds).
const RHR_NORMS = {
  male: {
    '14-17': { athlete: 55, good: 65, average: 75, elevated: 85, p50: 66 },
    '18-25': { athlete: 55, good: 65, average: 73, elevated: 82, p50: 66 },
    '26-39': { athlete: 54, good: 64, average: 74, elevated: 84, p50: 67 },
    '40-54': { athlete: 56, good: 66, average: 75, elevated: 85, p50: 68 },
    '55-64': { athlete: 56, good: 67, average: 76, elevated: 86, p50: 69 },
    '65+': { athlete: 55, good: 65, average: 74, elevated: 84, p50: 68 },
  },
  female: {
    '14-17': { athlete: 58, good: 68, average: 78, elevated: 88, p50: 70 },
    '18-25': { athlete: 58, good: 67, average: 77, elevated: 86, p50: 70 },
    '26-39': { athlete: 57, good: 66, average: 76, elevated: 85, p50: 70 },
    '40-54': { athlete: 58, good: 68, average: 78, elevated: 87, p50: 71 },
    '55-64': { athlete: 58, good: 68, average: 77, elevated: 87, p50: 71 },
    '65+': { athlete: 57, good: 67, average: 76, elevated: 86, p50: 70 },
  },
}

// Nightly HRV RMSSD (ms) approximate percentile anchors [P10, P25, P50, P75, P90].
const HRV_NORMS = {
  male: {
    '14-17': [38, 52, 68, 86, 105],
    '18-25': [35, 48, 64, 82, 102],
    '26-39': [28, 40, 54, 70, 90],
    '40-54': [22, 31, 43, 57, 74],
    '55-64': [18, 25, 35, 48, 62],
    '65+': [15, 21, 30, 42, 55],
  },
  female: {
    '14-17': [40, 54, 70, 88, 108],
    '18-25': [36, 49, 65, 83, 103],
    '26-39': [29, 41, 55, 72, 92],
    '40-54': [23, 32, 44, 59, 76],
    '55-64': [19, 26, 36, 49, 64],
    '65+': [16, 22, 31, 43, 56],
  },
}

const HRV_PCT_POINTS = [10, 25, 50, 75, 90]

function normalizeSex(sex) {
  const s = String(sex || '').toLowerCase().trim()
  return s === 'female' || s === 'f' || s === 'woman' || s === 'زن' ? 'female' : 'male'
}

export function resolveAgeGroup(age) {
  const a = Number(age)
  if (!Number.isFinite(a) || a <= 0) return AGE_GROUPS[2] // default 26-39 adult bracket
  return AGE_GROUPS.find(g => a >= g.min && a <= g.max) || AGE_GROUPS[2]
}

export function getSleepRecoveryNorms({ age = 30, sex = 'male' } = {}) {
  const ageGroup = resolveAgeGroup(age)
  const normSex = normalizeSex(sex)
  return {
    ageGroup,
    sex: normSex,
    sleepDuration: SLEEP_DURATION_NORMS[ageGroup.id],
    sleepEfficiency: { optimalMin: 85, acceptableMin: 75 },
    rhr: RHR_NORMS[normSex][ageGroup.id],
    hrvAnchors: HRV_NORMS[normSex][ageGroup.id],
    source: 'NSF / population reference ranges',
  }
}

export function evaluateSleepDuration(hours, { age = 30 } = {}) {
  const h = Number(hours)
  if (!Number.isFinite(h) || h <= 0) return null
  const { recommended, acceptable, optimalMid } = getSleepRecoveryNorms({ age }).sleepDuration
  if (h >= recommended[0] && h <= recommended[1]) {
    return { status: 'optimal', labelFa: 'در بازهٔ توصیه‌شده', tone: 'emerald', recommended, deltaFromMid: Math.round((h - optimalMid) * 10) / 10 }
  }
  if (h >= acceptable[0] && h <= acceptable[1]) {
    return { status: 'acceptable', labelFa: h < recommended[0] ? 'کمی کمتر از بازهٔ بهینه' : 'کمی بیشتر از بازهٔ بهینه', tone: 'amber', recommended, deltaFromMid: Math.round((h - optimalMid) * 10) / 10 }
  }
  return { status: 'outside', labelFa: h < acceptable[0] ? 'کمبود خواب' : 'بیش از حد توصیه‌شده', tone: 'rose', recommended, deltaFromMid: Math.round((h - optimalMid) * 10) / 10 }
}

export function evaluateSleepEfficiency(pct) {
  const v = Number(pct)
  if (!Number.isFinite(v) || v <= 0) return null
  if (v >= 85) return { status: 'optimal', labelFa: 'کارایی عالی', tone: 'emerald', targetMin: 85 }
  if (v >= 75) return { status: 'acceptable', labelFa: 'قابل قبول', tone: 'amber', targetMin: 85 }
  return { status: 'low', labelFa: 'نیاز به بهبود', tone: 'rose', targetMin: 85 }
}

export function evaluateRestingHeartRate(bpm, { age = 30, sex = 'male' } = {}) {
  const v = Number(bpm)
  if (!Number.isFinite(v) || v <= 0) return null
  const bands = getSleepRecoveryNorms({ age, sex }).rhr
  if (v <= bands.athlete) return { status: 'athlete', labelFa: 'سطح ورزشی / عالی', tone: 'emerald', bands }
  if (v <= bands.good) return { status: 'good', labelFa: 'بهتر از میانگین', tone: 'emerald', bands }
  if (v <= bands.average) return { status: 'average', labelFa: 'در بازهٔ طبیعی', tone: 'blue', bands }
  if (v <= bands.elevated) return { status: 'slightly_high', labelFa: 'کمی بالا', tone: 'amber', bands }
  return { status: 'elevated', labelFa: 'بالاتر از بازهٔ هم‌سن', tone: 'rose', bands }
}

export function evaluateHrvRmssd(ms, { age = 30, sex = 'male' } = {}) {
  const v = Number(ms)
  if (!Number.isFinite(v) || v <= 0) return null
  const anchors = getSleepRecoveryNorms({ age, sex }).hrvAnchors
  let percentile = 5
  if (v <= anchors[0]) {
    percentile = Math.max(1, Math.round((v / anchors[0]) * HRV_PCT_POINTS[0]))
  } else if (v >= anchors[anchors.length - 1]) {
    percentile = 95
  } else {
    for (let i = 0; i < anchors.length - 1; i++) {
      if (v >= anchors[i] && v <= anchors[i + 1]) {
        const span = Math.max(1, anchors[i + 1] - anchors[i])
        percentile = Math.round(HRV_PCT_POINTS[i] + ((v - anchors[i]) / span) * (HRV_PCT_POINTS[i + 1] - HRV_PCT_POINTS[i]))
        break
      }
    }
  }
  const tone = percentile >= 65 ? 'emerald' : percentile >= 35 ? 'blue' : 'amber'
  const labelFa = percentile >= 75 ? 'ریکاوری عالی' : percentile >= 50 ? 'بالاتر از میانه' : percentile >= 25 ? 'نزدیک به میانگین' : 'پایین‌تر از هم‌سن'
  return { percentile, labelFa, tone, medianMs: anchors[2], range: [anchors[1], anchors[3]] }
}

export function buildRecoveryPeerSummary({ age = 30, sex = 'male', sleepHours, sleepEfficiencyPct, rhrBpm, hrvMs } = {}) {
  const norms = getSleepRecoveryNorms({ age, sex })
  return {
    ageGroup: norms.ageGroup,
    sex: norms.sex,
    norms,
    sleepDuration: evaluateSleepDuration(sleepHours, { age }),
    sleepEfficiency: evaluateSleepEfficiency(sleepEfficiencyPct),
    rhr: evaluateRestingHeartRate(rhrBpm, { age, sex }),
    hrv: evaluateHrvRmssd(hrvMs, { age, sex }),
  }
}
