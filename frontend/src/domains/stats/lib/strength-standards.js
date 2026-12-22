/**
 * Pure, zero-dependency strength standards engine (DOTS, Wilks, estimated percentiles).
 * Compatible with Node and Vite/Vitest (no DOM or React imports).
 *
 * Percentiles use standard bodyweight-ratio benchmarks adjusted by sex and age bracket
 * as an offline baseline until an OpenPowerlifting CSV snapshot is compiled via
 * `scripts/stats/build-openpowerlifting-percentiles.mjs`.
 */

const DOTS_COEFFS = {
  male: [-307.75076, 24.0900756, -0.1918759221, 0.0007391293, -0.000001093],
  female: [-57.96288, 13.6175032, -0.1126655495, 0.0005158568, -0.0000010706],
}

const WILKS_COEFFS = {
  male: [-216.0475144, 16.2606339, -0.002388645, -0.00113732, 7.01863e-6, -1.291e-8],
  female: [594.31747775582, -27.23842536447, 0.82112226871, -0.00930733913, 4.731582e-5, -9.054e-8],
}

// Bodyweight multiplier anchors at [P10, P25, P50, P75, P90, P99] for adult lifters.
const RATIO_ANCHORS = {
  male: {
    squat: [0.75, 1.0, 1.25, 1.6, 2.0, 2.5],
    bench_press: [0.55, 0.75, 1.0, 1.25, 1.55, 2.0],
    deadlift: [1.0, 1.25, 1.55, 1.95, 2.35, 2.9],
    overhead_press: [0.35, 0.45, 0.6, 0.8, 1.0, 1.3],
  },
  female: {
    squat: [0.5, 0.7, 0.9, 1.2, 1.5, 1.95],
    bench_press: [0.3, 0.45, 0.6, 0.8, 1.05, 1.35],
    deadlift: [0.65, 0.9, 1.15, 1.45, 1.8, 2.25],
    overhead_press: [0.2, 0.3, 0.4, 0.55, 0.7, 0.95],
  },
}

const PERCENTILE_POINTS = [10, 25, 50, 75, 90, 99]

export const STRENGTH_TIERS = [
  { id: 'elite', labelFa: 'نخبه', minPct: 95, tone: 'violet' },
  { id: 'advanced', labelFa: 'پیشرفته', minPct: 80, tone: 'emerald' },
  { id: 'intermediate', labelFa: 'متوسط', minPct: 55, tone: 'blue' },
  { id: 'novice', labelFa: 'تازه‌کار', minPct: 25, tone: 'amber' },
  { id: 'beginner', labelFa: 'مبتدی', minPct: 0, tone: 'slate' },
]

function normalizeSex(sex) {
  const s = String(sex || '').toLowerCase().trim()
  return s === 'female' || s === 'f' || s === 'woman' || s === 'زن' ? 'female' : 'male'
}

function clampBodyweight(bw, sex) {
  if (sex === 'female') return Math.min(150, Math.max(40, bw))
  return Math.min(210, Math.max(40, bw))
}

function polyEval(coeffs, x) {
  let sum = 0
  let p = 1
  for (const c of coeffs) {
    sum += c * p
    p *= x
  }
  return sum
}

/**
 * Official DOTS score for a single lift or 3-lift total (in kg).
 */
export function calculateDots(totalKg, bodyweightKg, sex = 'male') {
  const total = Number(totalKg)
  const bwRaw = Number(bodyweightKg)
  if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(bwRaw) || bwRaw <= 0) return null
  const normalizedSex = normalizeSex(sex)
  const bw = clampBodyweight(bwRaw, normalizedSex)
  const denom = polyEval(DOTS_COEFFS[normalizedSex], bw)
  if (!Number.isFinite(denom) || denom <= 0) return null
  return Math.round((total * (500 / denom)) * 10) / 10
}

/**
 * Classic Wilks score for a single lift or 3-lift total (in kg).
 */
export function calculateWilks(totalKg, bodyweightKg, sex = 'male') {
  const total = Number(totalKg)
  const bwRaw = Number(bodyweightKg)
  if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(bwRaw) || bwRaw <= 0) return null
  const normalizedSex = normalizeSex(sex)
  const bw = clampBodyweight(bwRaw, normalizedSex)
  const denom = polyEval(WILKS_COEFFS[normalizedSex], bw)
  if (!Number.isFinite(denom) || denom <= 0) return null
  return Math.round((total * (500 / denom)) * 10) / 10
}

/**
 * Gentle age adjustment factor for strength expectations (peak 20–39).
 */
export function ageAdjustmentFactor(age) {
  const a = Number(age)
  if (!Number.isFinite(a) || a <= 0) return 1.0
  if (a < 18) return 0.85
  if (a < 23) return 0.95
  if (a <= 39) return 1.0
  if (a <= 49) return 0.94
  if (a <= 59) return 0.86
  if (a <= 69) return 0.78
  return 0.7
}

export function classifyStrengthTier(percentile) {
  const pct = Number(percentile)
  if (!Number.isFinite(pct)) return STRENGTH_TIERS[STRENGTH_TIERS.length - 1]
  return STRENGTH_TIERS.find(t => pct >= t.minPct) || STRENGTH_TIERS[STRENGTH_TIERS.length - 1]
}

/**
 * Estimate a lift's percentile vs same-sex, same-bodyweight, same-age peers.
 */
export function estimateLiftPercentile({ liftId, oneRmKg, bodyweightKg, sex = 'male', age = null }) {
  const oneRm = Number(oneRmKg)
  const bw = Number(bodyweightKg)
  if (!Number.isFinite(oneRm) || oneRm <= 0 || !Number.isFinite(bw) || bw <= 0) return null

  const normalizedSex = normalizeSex(sex)
  const baseAnchors = RATIO_ANCHORS[normalizedSex]?.[liftId]
  if (!baseAnchors) return null

  const ageFactor = ageAdjustmentFactor(age)
  const ratio = oneRm / bw
  const anchors = baseAnchors.map(r => r * ageFactor)

  let percentile = 5
  if (ratio <= anchors[0]) {
    percentile = Math.max(1, Math.round((ratio / anchors[0]) * PERCENTILE_POINTS[0]))
  } else if (ratio >= anchors[anchors.length - 1]) {
    percentile = 99
  } else {
    for (let i = 0; i < anchors.length - 1; i++) {
      if (ratio >= anchors[i] && ratio <= anchors[i + 1]) {
        const span = anchors[i + 1] - anchors[i]
        const frac = span > 0 ? (ratio - anchors[i]) / span : 0
        percentile = Math.round(PERCENTILE_POINTS[i] + frac * (PERCENTILE_POINTS[i + 1] - PERCENTILE_POINTS[i]))
        break
      }
    }
  }

  return {
    liftId,
    ratio: Math.round(ratio * 100) / 100,
    percentile,
    tier: classifyStrengthTier(percentile),
    source: 'baseline-ratio',
  }
}

/**
 * Summarize a user's 3-lift total (Squat + Bench + Deadlift) with DOTS & Wilks.
 */
export function summarizePowerliftingTotal({ squatKg = 0, benchKg = 0, deadliftKg = 0, bodyweightKg, sex = 'male' }) {
  const s = Math.max(0, Number(squatKg) || 0)
  const b = Math.max(0, Number(benchKg) || 0)
  const d = Math.max(0, Number(deadliftKg) || 0)
  const totalKg = Math.round((s + b + d) * 10) / 10
  if (totalKg <= 0 || !Number.isFinite(Number(bodyweightKg)) || Number(bodyweightKg) <= 0) return null

  const dots = calculateDots(totalKg, bodyweightKg, sex)
  const wilks = calculateWilks(totalKg, bodyweightKg, sex)
  return {
    totalKg,
    dots,
    wilks,
    liftsCount: [s, b, d].filter(v => v > 0).length,
    source: 'baseline-ratio',
  }
}

/**
 * Compute monthly cumulative-best DOTS & Wilks trend from workout history.
 * Pure and lightweight — scans only the 3 core powerlifting lifts.
 */
export function computeDotsTrend(workouts = [], { bodyweightKg, sex = 'male', months = 6 } = {}) {
  const bw = Number(bodyweightKg)
  if (!Array.isArray(workouts) || !workouts.length || !Number.isFinite(bw) || bw <= 0) return []

  const CORE_MAP = {
    '0043': 'squat',
    '0025': 'bench_press',
    '0032': 'deadlift',
  }

  const dated = workouts
    .map(w => {
      const iso = String(w?.d || w?.date || '').slice(0, 7)
      return iso && /^\d{4}-\d{2}$/.test(iso) ? { ym: iso, w } : null
    })
    .filter(Boolean)
    .sort((a, b) => a.ym.localeCompare(b.ym))

  if (!dated.length) return []

  const bestSoFar = { squat: 0, bench_press: 0, deadlift: 0 }
  const byMonth = new Map()

  for (const { ym, w } of dated) {
    const exercises = Array.isArray(w?.exercises) ? w.exercises : (Array.isArray(w?.ex) ? w.ex : [])
    for (const ex of exercises) {
      const liftId = CORE_MAP[String(ex?.id || ex?.exId || '')]
      if (!liftId) continue
      const sets = Array.isArray(ex?.sets) ? ex.sets : []
      for (const s of sets) {
        const kg = Number(s?.w ?? s?.weight ?? s?.kg)
        const reps = Number(s?.r ?? s?.reps)
        if (!Number.isFinite(kg) || kg <= 0 || !Number.isFinite(reps) || reps <= 0) continue
        const est = reps === 1 ? kg : kg * (1 + Math.min(reps, 12) / 30)
        if (est > bestSoFar[liftId]) bestSoFar[liftId] = Math.round(est * 10) / 10
      }
    }
    const totalKg = Math.round((bestSoFar.squat + bestSoFar.bench_press + bestSoFar.deadlift) * 10) / 10
    if (totalKg > 0) {
      byMonth.set(ym, {
        ym,
        totalKg,
        dots: calculateDots(totalKg, bw, sex),
        wilks: calculateWilks(totalKg, bw, sex),
      })
    }
  }

  const points = [...byMonth.values()]
  return months > 0 ? points.slice(-months) : points
}

/**
 * Build a ShareCardStudio payload for the user's strength standards summary.
 */
export function buildStrengthStandardsShareCard({ powerSummary, lifts = [], isFa = true, unit = 'kg' }) {
  if (!powerSummary) return null
  const primaryLift = lifts.filter(l => l.oneRmKg > 0).sort((a, b) => (b.standard?.percentile || 0) - (a.standard?.percentile || 0))[0]
  return {
    eyebrow: isFa ? 'رتبه‌بندی قدرتی بیوپاد' : 'Biopod Strength Standards',
    title: isFa ? `امتیاز DOTS: ${Math.round(powerSummary.dots)}` : `DOTS Score: ${Math.round(powerSummary.dots)}`,
    hero: {
      value: `${Math.round(powerSummary.totalKg)}`,
      unit: unit,
      label: isFa ? 'مجموع ۳ حرکت اصلی' : '3-Lift Total',
    },
    stats: [
      { label: 'DOTS', value: String(powerSummary.dots) },
      { label: 'Wilks', value: String(powerSummary.wilks) },
      ...(primaryLift?.standard ? [{
        label: isFa ? 'بهترین سطح تخمینی' : 'Top Estimated Tier',
        value: isFa
          ? `${primaryLift.standard.tier.labelFa} (صدک ${primaryLift.standard.percentile})`
          : `${primaryLift.standard.tier.id} (P${primaryLift.standard.percentile})`,
      }] : []),
    ],
    footer: isFa
      ? 'برآورد صدک بر پایهٔ نسبت ۱RM به وزن بدن'
      : 'Estimated from 1RM-to-bodyweight ratio',
  }
}
