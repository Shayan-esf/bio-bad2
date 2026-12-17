/* Client-side METs Energy Expenditure Engine (exact parity with api/modules/workouts/mets-engine.js).
 * Backed by the 2024 Adult Compendium of Physical Activities (Herrmann et al., 2024).
 *
 * Used across Nutrition Energy Balance, FinishSummary, Stats Analytics, History rows,
 * Routine previews, and ShareCardStudio for instant, zero-latency, offline-ready estimates.
 */

import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { workoutDay, workoutDuration } from './history/history.js'

const DEFAULT_WEIGHT_KG = 70
const REST_MET = 1.8 // Standing / walking recovery between gym sets (Compendium 07021)

const COMPOUND_LOWER_RE = /\b(squat|deadlift|lunge|leg press|hack squat|bulgarian|romanian|hip thrust|clean|snatch|thruster|burpee|step-up|box jump|kettlebell swing)\b|اسکوات|ددلیفت|لانج|پرس پا|هیپ تراست|برپی/i
const COMPOUND_UPPER_RE = /\b(bench press|chest press|incline press|overhead press|shoulder press|military press|row|pull-up|pullup|chin-up|chinup|lat pulldown|dip|push-up|pushup)\b|پرس سینه|زیربغل|بارفیکس|شنا|پارالل|سرشانه/i
const HIIT_RE = /\b(hiit|tabata|sprint|battle rope|kettlebell|sled|prowler|burpee|mountain climber|jumping jack|box jump)\b|اینتروال|تاباتا|اسپرینت|کراس/i
const JUMP_ROPE_RE = /\b(jump rope|skipping)\b|طناب/i
const RUN_RE = /\b(run|running|jog|jogging|treadmill)\b|دویدن|تردمیل/i
const CYCLE_RE = /\b(cycle|cycling|bike|spinning)\b|دوچرخه|اسپینینگ/i
const ROW_ELLIP_RE = /\b(row(ing)? erg|elliptical|stair|stepper|swim)\b|روئینگ|الپتیکال|شنا|استپ/i
const WALK_RE = /\b(walk|walking)\b|پیاده‌روی|پیاده روی/i
const STRETCH_RE = /\b(stretch|mobility|yoga|foam roll|warmup|warm-up)\b|کشش|موبیلیتی|یوگا|گرم کردن/i

function isStretchExercise(lib, name) {
  if (lib && ['mobility', 'stretching', 'yoga', 'rehab', 'warmup'].includes(lib.cat)) return true
  return STRETCH_RE.test(name)
}

/**
 * Resolve the user's anthropometric profile in kg/cm/age/sex from BioPod store state `S`
 * and optional workout-specific bodyweight `w.bw`.
 */
export function resolveUserMetProfile(S = {}, workout = null) {
  const unit = S?.unit || 'kg'
  const toKg = v => {
    const n = Number(v)
    if (!Number.isFinite(n) || n <= 0) return null
    return unit === 'lb' ? Number((n * 0.45359237).toFixed(1)) : Number(n.toFixed(1))
  }

  const bwList = Array.isArray(S?.bodyweight) ? S.bodyweight : []
  const latestBw = bwList.length ? bwList[bwList.length - 1]?.w : null
  const calProfile = S?.calories?.profile || {}
  const userProfile = S?.profile || {}

  const weightKg =
    toKg(workout?.bw) ||
    toKg(latestBw) ||
    (Number(calProfile.weightKg) > 0 ? Number(calProfile.weightKg) : null) ||
    (Number(userProfile.weightKg || userProfile.weight) > 0 ? Number(userProfile.weightKg || userProfile.weight) : null) ||
    null

  const heightCm = Number(calProfile.heightCm || userProfile.heightCm || userProfile.height) || null
  const age = Number(calProfile.age || userProfile.age) || null
  const sex = calProfile.sex || userProfile.sex || userProfile.gender || null

  return {
    ...(weightKg ? { weightKg } : {}),
    ...(heightCm ? { heightCm } : {}),
    ...(age ? { age } : {}),
    ...(sex ? { sex } : {}),
  }
}

export function resolveMetMultiplier(profile = {}) {
  const rawWeight = Number(profile?.weightKg ?? profile?.weight)
  const hasUserWeight = Number.isFinite(rawWeight) && rawWeight >= 25 && rawWeight <= 250
  const weightKg = hasUserWeight ? rawWeight : DEFAULT_WEIGHT_KG

  const heightCm = Number(profile?.heightCm ?? profile?.height)
  const age = Number(profile?.age)
  const sexRaw = String(profile?.sex ?? profile?.gender ?? '').toLowerCase().trim()
  const isFemale = ['female', 'f', 'woman', 'زن', 'خانم'].includes(sexRaw)
  const isMale = ['male', 'm', 'man', 'مرد', 'آقا'].includes(sexRaw)

  if (
    hasUserWeight &&
    Number.isFinite(heightCm) && heightCm >= 120 && heightCm <= 230 &&
    Number.isFinite(age) && age >= 14 && age <= 95 &&
    (isFemale || isMale)
  ) {
    const bmrDay = 10 * weightKg + 6.25 * heightCm - 5 * age + (isMale ? 5 : -161)
    const rmrKcalPerKgPerHour = bmrDay / 24 / weightKg
    const rmrCorrection = Math.min(1.25, Math.max(0.75, rmrKcalPerKgPerHour))
    return {
      weightKg: Number(weightKg.toFixed(1)),
      weightBasis: 'user',
      formula: 'corrected_met',
      rmrCorrection: Number(rmrCorrection.toFixed(3)),
    }
  }

  return {
    weightKg: Number(weightKg.toFixed(1)),
    weightBasis: hasUserWeight ? 'user' : 'default_70kg',
    formula: 'standard_met',
    rmrCorrection: 1.0,
  }
}

export function classifyExerciseMet(entry) {
  const lib = entry?.id ? EXIDX[String(entry.id)] : null
  const name = `${lib?.n || ''} ${lib?.fa || ''} ${entry?.n || entry?.name || ''}`.trim()
  const bp = String(lib?.bp || entry?.bp || '').toLowerCase()

  if (isStretchExercise(lib, name)) {
    return { bucket: 'mobility', labelFa: 'کششی و موبیلیتی', met: 2.3, code: '02101' }
  }
  if (JUMP_ROPE_RE.test(name)) {
    return { bucket: 'cardio', labelFa: 'هوازی و کاردیو', met: 10.0, code: '15552' }
  }
  if (HIIT_RE.test(name)) {
    return { bucket: 'cardio', labelFa: 'هوازی و کاردیو', met: 9.0, code: '02040' }
  }
  if (RUN_RE.test(name)) {
    return { bucket: 'cardio', labelFa: 'هوازی و کاردیو', met: 8.8, code: '12030' }
  }
  if (CYCLE_RE.test(name)) {
    return { bucket: 'cardio', labelFa: 'هوازی و کاردیو', met: 7.2, code: '02013' }
  }
  if (ROW_ELLIP_RE.test(name)) {
    return { bucket: 'cardio', labelFa: 'هوازی و کاردیو', met: 6.8, code: '02072' }
  }
  if (WALK_RE.test(name)) {
    return { bucket: 'cardio', labelFa: 'هوازی و کاردیو', met: 3.8, code: '17190' }
  }
  if (bp === 'cardio' || lib?.cat === 'cardio') {
    return { bucket: 'cardio', labelFa: 'هوازی و کاردیو', met: 7.5, code: '12020' }
  }
  if (COMPOUND_LOWER_RE.test(name) || bp === 'upper legs') {
    return { bucket: 'compound', labelFa: 'حرکات مرکب و سنگین', met: 6.0, code: '02050' }
  }
  if (COMPOUND_UPPER_RE.test(name) || bp === 'back' || bp === 'chest') {
    return { bucket: 'compound', labelFa: 'حرکات مرکب و سنگین', met: 5.2, code: '02050' }
  }
  if (bp === 'shoulders') {
    return { bucket: 'isolation', labelFa: 'قدرتی و تک‌مفصلی', met: 4.2, code: '02054' }
  }
  return { bucket: 'isolation', labelFa: 'قدرتی و تک‌مفصلی', met: 3.8, code: '02054' }
}

function rpeIntensityMultiplier(rpe) {
  const n = Number(rpe)
  if (!Number.isFinite(n) || n <= 0) return 1.0
  if (n >= 9) return 1.12
  if (n >= 8) return 1.06
  if (n <= 5.5) return 0.9
  return 1.0
}

/**
 * Estimate accurate calorie burn for a completed workout session.
 * Mirrors api/modules/workouts/mets-engine.js `estimateWorkoutBurn`.
 */
export function estimateWorkoutBurnLocal(workout = {}, profileOrState = {}) {
  if (!workout || typeof workout !== 'object') return null

  const profile =
    profileOrState && ('bodyweight' in profileOrState || 'calories' in profileOrState || 'workouts' in profileOrState)
      ? resolveUserMetProfile(profileOrState, workout)
      : profileOrState

  const { weightKg, weightBasis, formula, rmrCorrection } = resolveMetMultiplier(profile)

  let totalMin = 0
  const durMs = workoutDuration(workout)
  if (durMs > 0) {
    totalMin = durMs / 60000
  } else if (Number(workout.durationMin) > 0) {
    totalMin = Number(workout.durationMin)
  } else if (Number(workout.duration) > 0) {
    totalMin = Number(workout.duration)
  }

  const entries = Array.isArray(workout.entries) ? workout.entries : []
  const buckets = {
    compound: { id: 'compound', labelFa: 'حرکات مرکب و سنگین', activeMin: 0, metMin: 0, sets: 0 },
    isolation: { id: 'isolation', labelFa: 'قدرتی و تک‌مفصلی', activeMin: 0, metMin: 0, sets: 0 },
    cardio: { id: 'cardio', labelFa: 'هوازی و کاردیو', activeMin: 0, metMin: 0, sets: 0 },
    mobility: { id: 'mobility', labelFa: 'کششی و موبیلیتی', activeMin: 0, metMin: 0, sets: 0 },
    recovery: { id: 'recovery', labelFa: 'استراحت بین ست‌ها', activeMin: 0, metMin: 0, sets: 0 },
  }

  let totalActiveMin = 0
  let totalDoneSets = 0

  for (const entry of entries) {
    const sets = Array.isArray(entry?.sets) ? entry.sets : []
    const doneSets = sets.filter(s => s && s.done !== false)
    if (!doneSets.length) continue

    const cls = classifyExerciseMet(entry)
    const bucket = buckets[cls.bucket]

    for (const s of doneSets) {
      totalDoneSets += 1
      bucket.sets += 1
      const isWarmup = s.type === 'warmup' || s.warmup === true || s.phase === 'warmup'

      let setMin
      if (Number(s.minutes) > 0) {
        setMin = Number(s.minutes)
      } else if (Number(s.t) > 0) {
        setMin = Number(s.t) / 60
      } else if (Number(s.durationSec) > 0) {
        setMin = Number(s.durationSec) / 60
      } else if (cls.bucket === 'cardio') {
        setMin = 5.0
      } else {
        const reps = Math.max(1, Math.min(40, Number(s.r ?? s.reps) || 10))
        setMin = Math.min(3.0, Math.max(0.4, (reps * 3.5 + 12) / 60))
      }

      const setMet = isWarmup
        ? Math.max(2.3, cls.met * 0.65)
        : cls.met * rpeIntensityMultiplier(s.rpe)

      bucket.activeMin += setMin
      bucket.metMin += setMin * setMet
      totalActiveMin += setMin
    }
  }

  if (totalMin <= 0) {
    totalMin = totalDoneSets > 0 ? Math.max(10, totalDoneSets * 2.6) : 30
  }
  totalMin = Math.min(360, Math.max(1, totalMin))

  if (totalActiveMin > totalMin && totalActiveMin > 0) {
    const ratio = totalMin / totalActiveMin
    for (const key of ['compound', 'isolation', 'cardio', 'mobility']) {
      buckets[key].activeMin *= ratio
      buckets[key].metMin *= ratio
    }
    totalActiveMin = totalMin
  }

  let restMin = Math.max(0, totalMin - totalActiveMin)
  if (totalDoneSets === 0) {
    buckets.isolation.activeMin = totalMin * 0.55
    buckets.isolation.metMin = buckets.isolation.activeMin * 4.5
    totalActiveMin = buckets.isolation.activeMin
    restMin = totalMin - totalActiveMin
  }

  buckets.recovery.activeMin = restMin
  buckets.recovery.metMin = restMin * REST_MET

  let totalMetMin = 0
  const breakdown = []
  for (const key of ['compound', 'isolation', 'cardio', 'mobility', 'recovery']) {
    const b = buckets[key]
    if (b.activeMin < 0.25) continue
    totalMetMin += b.metMin
    const avgMet = b.metMin / b.activeMin
    const grossKcal = Math.round((b.metMin * rmrCorrection * weightKg) / 60)
    breakdown.push({
      id: b.id,
      labelFa: b.labelFa,
      minutes: Number(b.activeMin.toFixed(1)),
      sets: b.sets,
      avgMet: Number((avgMet * rmrCorrection).toFixed(2)),
      kcal: grossKcal,
    })
  }

  const effectiveAvgMet = (totalMetMin / totalMin) * rmrCorrection
  const grossKcal = Math.round((totalMetMin * rmrCorrection * weightKg) / 60)
  const restingKcal = Math.round((totalMin * rmrCorrection * weightKg) / 60)
  const netActiveKcal = Math.max(0, grossKcal - restingKcal)
  const kcalPerMin = Number((grossKcal / totalMin).toFixed(1))

  for (const item of breakdown) {
    item.sharePct = grossKcal > 0 ? Math.round((item.kcal / grossKcal) * 100) : 0
  }

  return {
    grossKcal,
    netActiveKcal,
    restingKcal,
    kcalPerMin,
    durationMin: Number(totalMin.toFixed(1)),
    activeWorkMin: Number(totalActiveMin.toFixed(1)),
    recoveryMin: Number(restMin.toFixed(1)),
    totalDoneSets,
    effectiveAvgMet: Number(effectiveAvgMet.toFixed(2)),
    weightKg,
    weightBasis,
    formula,
    source: '2024 Adult Compendium of Physical Activities (METs)',
    breakdown,
  }
}

function parsePlannedReps(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) return raw
  const str = String(raw || '').trim()
  const range = str.match(/(\d+)\s*[-–—]\s*(\d+)/)
  if (range) return Math.round((Number(range[1]) + Number(range[2])) / 2)
  const single = str.match(/(\d+)/)
  if (single) return Number(single[1])
  return 10
}

/**
 * Estimate expected calorie burn range for a planned routine before the user starts it.
 */
export function estimateRoutineBurn(routine, S = {}) {
  const exercises = Array.isArray(routine?.ex) ? routine.ex : []
  if (!exercises.length) return null

  const defaultRestSec = Number(S?.restSec) > 0 ? Number(S.restSec) : 90
  let totalSec = 0

  const syntheticEntries = exercises.map((item, idx) => {
    const setsCount = Array.isArray(item?.sets)
      ? Math.max(1, item.sets.length)
      : (typeof item?.sets === 'number' && item.sets > 0 ? item.sets : 3)
    const restSec = Number(item?.restSec) > 0 ? Number(item.restSec) : defaultRestSec
    const reps = parsePlannedReps(item?.reps ?? item?.targetReps)

    const cls = classifyExerciseMet(item)
    const isCardio = cls.bucket === 'cardio'
    const workSecPerSet = isCardio
      ? Math.max(180, Number(item?.durationSec) || 300)
      : Math.min(180, Math.max(25, reps * 3.5 + 12))

    totalSec += setsCount * (workSecPerSet + (isCardio ? 30 : restSec))
    if (idx > 0) totalSec += 60

    return {
      id: item?.id,
      n: item?.name || item?.n,
      bp: item?.bodyPart || item?.bp,
      sets: Array.from({ length: setsCount }, () => ({
        done: true,
        r: reps,
        ...(isCardio ? { durationSec: workSecPerSet } : {}),
      })),
    }
  })

  const durationMin = Math.max(5, Math.round(totalSec / 60))
  const burn = estimateWorkoutBurnLocal({ entries: syntheticEntries, durationMin }, S)
  if (!burn) return null

  // Express honest ±10% range for pre-workout planning
  const lowKcal = Math.max(10, Math.round((burn.grossKcal * 0.9) / 10) * 10)
  const highKcal = Math.max(lowKcal + 10, Math.round((burn.grossKcal * 1.1) / 10) * 10)

  return {
    ...burn,
    estimatedMinutes: durationMin,
    lowKcal,
    highKcal,
  }
}

/**
 * Aggregate daily net active & gross METs calorie burn keyed by ISO date (`YYYY-MM-DD`).
 */
export function buildDailyWorkoutBurnMap(workouts = [], S = {}) {
  const map = Object.create(null)
  if (!Array.isArray(workouts) || !workouts.length) return map

  for (const w of workouts) {
    if (!w) continue
    const day = workoutDay(w)
    if (!day) continue
    const burn = estimateWorkoutBurnLocal(w, S)
    if (!burn) continue

    if (!map[day]) {
      map[day] = {
        grossKcal: 0,
        netActiveKcal: 0,
        durationMin: 0,
        activeWorkMin: 0,
        sessions: 0,
        weightedMetSum: 0,
        workouts: [],
      }
    }
    const acc = map[day]
    acc.grossKcal += burn.grossKcal
    acc.netActiveKcal += burn.netActiveKcal
    acc.durationMin += burn.durationMin
    acc.activeWorkMin += burn.activeWorkMin
    acc.sessions += 1
    acc.weightedMetSum += burn.effectiveAvgMet * burn.durationMin
    acc.workouts.push({ id: w.id, name: w.name, burn })
  }

  for (const day of Object.keys(map)) {
    const acc = map[day]
    acc.effectiveAvgMet = acc.durationMin > 0
      ? Number((acc.weightedMetSum / acc.durationMin).toFixed(2))
      : 0
    acc.durationMin = Math.round(acc.durationMin)
    acc.activeWorkMin = Math.round(acc.activeWorkMin)
  }

  return map
}
