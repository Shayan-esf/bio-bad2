// Pure sports-science & gym calculator formulas (ported from GymMane + unified with BioPad)

export const round1 = v => Math.round((Number(v) || 0) * 10) / 10
export const roundTo = (v, step) => Math.round((Number(v) || 0) / step) * step

// RPE chart: reps (1..12) -> RPE (10, 9.5, 9, 8.5, 8, 7.5, 7, 6.5, 6)
const RPE_TABLE = {
  1:  [1.00, 0.978, 0.955, 0.939, 0.922, 0.907, 0.892, 0.878, 0.863],
  2:  [0.955, 0.939, 0.922, 0.907, 0.892, 0.878, 0.863, 0.850, 0.837],
  3:  [0.922, 0.907, 0.892, 0.878, 0.863, 0.850, 0.837, 0.824, 0.811],
  4:  [0.892, 0.878, 0.863, 0.850, 0.837, 0.824, 0.811, 0.799, 0.786],
  5:  [0.863, 0.850, 0.837, 0.824, 0.811, 0.799, 0.786, 0.774, 0.762],
  6:  [0.837, 0.824, 0.811, 0.799, 0.786, 0.774, 0.762, 0.751, 0.739],
  7:  [0.811, 0.799, 0.786, 0.774, 0.762, 0.751, 0.739, 0.723, 0.707],
  8:  [0.786, 0.774, 0.762, 0.751, 0.739, 0.723, 0.707, 0.694, 0.680],
  9:  [0.762, 0.751, 0.739, 0.723, 0.707, 0.694, 0.680, 0.667, 0.653],
  10: [0.739, 0.723, 0.707, 0.694, 0.680, 0.667, 0.653, 0.640, 0.626],
  11: [0.707, 0.694, 0.680, 0.667, 0.653, 0.640, 0.626, 0.613, 0.600],
  12: [0.680, 0.667, 0.653, 0.640, 0.626, 0.613, 0.600, 0.587, 0.574],
}

export function rpePercent(reps, rpe) {
  const row = RPE_TABLE[Math.max(1, Math.min(12, Math.round(reps)))]
  if (!row) return 1 / (1 + reps / 30)
  const idx = Math.round((10 - Math.max(6, Math.min(10, rpe))) * 2)
  return row[Math.max(0, Math.min(row.length - 1, idx))] ?? 1 / (1 + reps / 30)
}

export function calcRpeProjection({ weight, reps, rpe, targetReps, targetRpe, step = 2.5 }) {
  const share = rpePercent(reps, rpe)
  const estOneRm = round1((Number(weight) || 0) / share)
  const targetShare = rpePercent(targetReps, targetRpe)
  const targetWeight = roundTo(estOneRm * targetShare, step)
  return { estOneRm, targetWeight }
}

export function calcBmi(weightKg, heightCm) {
  const h = (Number(heightCm) || 175) / 100
  const val = round1((Number(weightKg) || 0) / (h * h))
  let category = 'normal'
  if (val < 18.5) category = 'underweight'
  else if (val < 25) category = 'normal'
  else if (val < 30) category = 'overweight'
  else category = 'obese'
  return { val, category }
}

export function calcTdee({ weightKg, heightCm, age, sex = 'male', activity = 1.55 }) {
  const w = Number(weightKg) || 75
  const h = Number(heightCm) || 175
  const a = Number(age) || 28
  const bmr = sex === 'female'
    ? 10 * w + 6.25 * h - 5 * a - 161
    : 10 * w + 6.25 * h - 5 * a + 5
  const tdee = Math.round(bmr * (Number(activity) || 1.55))
  return {
    bmr: Math.round(bmr),
    tdee,
    cut: Math.max(1200, tdee - 450),
    bulk: tdee + 300,
    protein: Math.round((tdee * 0.3) / 4),
    carbs: Math.round((tdee * 0.4) / 4),
    fat: Math.round((tdee * 0.3) / 9),
  }
}

export function calcBodyFatNavy({ sex = 'male', heightCm, neckCm, waistCm, hipCm = 95 }) {
  const h = Math.max(100, Number(heightCm) || 175)
  const n = Math.max(20, Number(neckCm) || 38)
  const w = Math.max(40, Number(waistCm) || 84)
  const hip = Math.max(40, Number(hipCm) || 95)
  let v
  if (sex === 'male') {
    const girth = Math.max(1, w - n)
    v = 495 / (1.0324 - 0.19077 * Math.log10(girth) + 0.15456 * Math.log10(h)) - 450
  } else {
    const girth = Math.max(1, w + hip - n)
    v = 495 / (1.29579 - 0.35004 * Math.log10(girth) + 0.221 * Math.log10(h)) - 450
  }
  return round1(Math.max(3, Math.min(50, v)))
}

export function calcFfmi({ weightKg, heightCm, bodyFatPct, sex = 'male' }) {
  const w = Number(weightKg) || 75
  const m = (Number(heightCm) || 175) / 100
  const bf = Math.max(3, Math.min(60, Number(bodyFatPct) || 15))
  const leanMass = round1(w * (1 - bf / 100))
  const score = round1(leanMass / (m * m) + 6.1 * (1.8 - m))
  const adj = score + (sex === 'male' ? 0 : 3)
  let level = 4
  if (adj < 18) level = 0
  else if (adj < 20) level = 1
  else if (adj < 22) level = 2
  else if (adj < 25) level = 3
  return { leanMass, score, level }
}

export function strengthScoreLevel(score) {
  if (score < 250) return 0
  if (score < 325) return 1
  if (score < 400) return 2
  if (score < 475) return 3
  return 4
}

export function calcDots({ sex = 'male', bodyWeightKg, squatKg, benchKg, deadliftKg }) {
  const male = sex !== 'female'
  const total = (Number(squatKg) || 0) + (Number(benchKg) || 0) + (Number(deadliftKg) || 0)
  const bw = Math.max(40, Math.min(male ? 210 : 150, Number(bodyWeightKg) || 80))
  const c = male
    ? [-307.75076, 24.0900756, -0.1918759221, 0.0007391293, -0.000001093]
    : [-57.96288, 13.6175032, -0.1126655495, 0.0005158568, -0.0000010706]
  const den = c[0] + c[1] * bw + c[2] * bw * bw + c[3] * Math.pow(bw, 3) + c[4] * Math.pow(bw, 4)
  const score = round1((total * 500) / den)
  return { total: round1(total), score, level: strengthScoreLevel(score) }
}

export function calcWilks({ sex = 'male', bodyWeightKg, squatKg, benchKg, deadliftKg }) {
  const male = sex !== 'female'
  const total = (Number(squatKg) || 0) + (Number(benchKg) || 0) + (Number(deadliftKg) || 0)
  const bw = Math.max(male ? 40 : 26.51, Math.min(male ? 201.9 : 154.53, Number(bodyWeightKg) || 80))
  const c = male
    ? [-216.0475144, 16.2606339, -0.002388645, -0.00113732, 7.01863e-6, -1.291e-8]
    : [594.31747775582, -27.23842536447, 0.82112226871, -0.00930733913, 4.731582e-5, -9.054e-8]
  let den = 0
  for (let i = 0; i < c.length; i++) den += c[i] * Math.pow(bw, i)
  const score = round1((total * 500) / den)
  return { total: round1(total), score, level: strengthScoreLevel(score) }
}

export function calcPlatesPerSide({ target, bar, unit = 'kg', inventory = null }) {
  const defaultSteps = unit === 'lb' ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25]
  const steps = Array.isArray(inventory) && inventory.length
    ? [...inventory].sort((a, b) => b.w - a.w)
    : defaultSteps.map(w => ({ w, n: 99 }))
  let perSide = Math.max(0, ((Number(target) || 0) - (Number(bar) || 0)) / 2)
  const plates = []
  for (const item of steps) {
    let count = Math.floor(perSide / item.w + 1e-6)
    count = Math.min(count, item.n)
    if (count > 0) {
      plates.push({ weight: item.w, count })
      perSide = round1(perSide - count * item.w)
    }
  }
  const loadedPerSide = round1(plates.reduce((a, p) => a + p.weight * p.count, 0))
  const loadableTotal = round1((Number(bar) || 0) + loadedPerSide * 2)
  return { plates, loadedPerSide, loadableTotal, remainderPerSide: perSide }
}

export function calcWarmupSets(targetWeight, unit = 'kg') {
  const step = unit === 'lb' ? 5 : 2.5
  const target = Number(targetWeight) || 0
  const spec = [
    { pct: 40, reps: 10 },
    { pct: 60, reps: 5 },
    { pct: 80, reps: 3 },
    { pct: 90, reps: 1 },
  ]
  return spec.map(s => ({
    pct: s.pct,
    reps: s.reps,
    weight: roundTo((target * s.pct) / 100, step),
  }))
}

export function calcProteinTarget({ weightKg, goal = 'hold', customPerKg = null }) {
  const w = Math.max(30, Number(weightKg) || 75)
  const ranges = {
    lose: [1.8, 2.2],
    gain: [1.6, 2.2],
    hold: [1.4, 1.8],
  }
  const [minR, maxR] = ranges[goal] || ranges.hold
  const low = Math.round((w * minR) / 5) * 5
  const high = Math.round((w * maxR) / 5) * 5
  const ratio = customPerKg != null ? Number(customPerKg) : round1((minR + maxR) / 2)
  const exact = Math.round(w * ratio)
  return { low, high, minR, maxR, ratio, exact }
}

export function calcWaterNeed({ weightKg, workoutMinutes = 60 }) {
  const w = Math.max(30, Number(weightKg) || 75)
  const mins = Math.max(0, Number(workoutMinutes) || 0)
  const liters = round1((w * 35 + mins * 12) / 1000)
  const cups = Math.round((liters * 1000) / 250)
  return { liters, ml: Math.round(liters * 1000), cups }
}

export function calcWhtr(waistCm, heightCm) {
  const w = Math.max(40, Number(waistCm) || 82)
  const h = Math.max(100, Number(heightCm) || 175)
  const ratio = Math.round((w / h) * 100) / 100
  let status = 'healthy'
  if (ratio < 0.4) status = 'lean'
  else if (ratio < 0.5) status = 'healthy'
  else if (ratio < 0.6) status = 'elevated'
  else status = 'high'
  return { ratio, status }
}

export function calcCreatineDose(weightKg) {
  const w = Math.max(35, Number(weightKg) || 75)
  const maintenance = round1(Math.max(3, Math.min(10, w * 0.05)))
  const loadingDaily = round1(Math.max(15, Math.min(25, w * 0.3)))
  const loadingPerDose = round1(loadingDaily / 4)
  return { maintenance, loadingDaily, loadingPerDose }
}

export function calcWeeklyCalorieBalance({ dailyTarget, todayIntake, remainingDays = 6 }) {
  const target = Math.max(1000, Number(dailyTarget) || 2000)
  const intake = Math.max(0, Number(todayIntake) || 2000)
  const days = Math.max(1, Math.min(6, Math.round(Number(remainingDays) || 6)))
  const delta = intake - target
  const adjustedDaily = Math.max(1200, Math.round(target - delta / days))
  return { delta, adjustedDaily, remainingDays: days }
}

export function calcHrZones({ age = 28, restingHr = 62 }) {
  const maxHr = Math.max(130, 220 - Math.max(12, Math.min(90, Number(age) || 28)))
  const rhr = Math.max(35, Math.min(110, Number(restingHr) || 62))
  const hrr = Math.max(40, maxHr - rhr)
  const spec = [
    { zone: 1, min: 0.5, max: 0.6, nameFa: 'ریکاوری فعال', nameEn: 'Recovery' },
    { zone: 2, min: 0.6, max: 0.7, nameFa: 'چربی‌سوزی و پایه هوازی', nameEn: 'Fat Burn / Zone 2' },
    { zone: 3, min: 0.7, max: 0.8, nameFa: 'هوازی استقامتی', nameEn: 'Aerobic' },
    { zone: 4, min: 0.8, max: 0.9, nameFa: 'آستانه لاکتات', nameEn: 'Threshold' },
    { zone: 5, min: 0.9, max: 1.0, nameFa: 'حداکثر توان (VO2 Max)', nameEn: 'VO2 Max' },
  ]
  const zones = spec.map(z => ({
    ...z,
    low: Math.round(rhr + hrr * z.min),
    high: Math.round(rhr + hrr * z.max),
  }))
  return { maxHr, restingHr: rhr, zones }
}

export function calcCaffeineCutoff({ doseMg = 150, bedHour = 23, halfLifeHours = 5, sleepThresholdMg = 50 }) {
  const dose = Math.max(10, Number(doseMg) || 150)
  const hl = Math.max(2, Number(halfLifeHours) || 5)
  const hoursNeeded = dose <= sleepThresholdMg ? 0 : hl * Math.log2(dose / sleepThresholdMg)
  const cutoffRaw = ((bedHour - hoursNeeded) % 24 + 24) % 24
  const cutoffHour = Math.floor(cutoffRaw)
  const cutoffMin = Math.round((cutoffRaw - cutoffHour) * 60) % 60
  const remainingAtBedIfNow = (hoursBeforeBed) => Math.round(dose * Math.pow(0.5, hoursBeforeBed / hl))
  return {
    hoursNeeded: round1(hoursNeeded),
    cutoffHour,
    cutoffMin,
    at6h: remainingAtBedIfNow(6),
    at8h: remainingAtBedIfNow(8),
  }
}

export function calcSleepCycles({ wakeHour = 7, wakeMin = 0, fallAsleepMin = 15 }) {
  const wakeTotal = wakeHour * 60 + wakeMin
  return [6, 5, 4].map(cycles => {
    const durationMin = cycles * 90
    const bedTotal = ((wakeTotal - durationMin - fallAsleepMin) % 1440 + 1440) % 1440
    return {
      cycles,
      hours: round1(durationMin / 60),
      bedHour: Math.floor(bedTotal / 60),
      bedMin: bedTotal % 60,
    }
  })
}

export function calcStructuralBalance(bench1RmKg) {
  const b = Math.max(20, Number(bench1RmKg) || 100)
  return [
    { id: 'back_squat', fa: 'اسکوات از پشت', en: 'Back Squat', ratio: 1.35, target: round1(b * 1.35) },
    { id: 'deadlift', fa: 'ددلیفت', en: 'Deadlift', ratio: 1.6, target: round1(b * 1.6) },
    { id: 'incline_bench', fa: 'پرس بالاسینه', en: 'Incline Bench', ratio: 0.85, target: round1(b * 0.85) },
    { id: 'barbell_row', fa: 'زیربغل هالتر خم', en: 'Barbell Row', ratio: 0.9, target: round1(b * 0.9) },
    { id: 'ohp', fa: 'سرشانه هالتر ایستاده', en: 'Overhead Press', ratio: 0.65, target: round1(b * 0.65) },
    { id: 'curl', fa: 'جلو بازو هالتر', en: 'Barbell Curl', ratio: 0.45, target: round1(b * 0.45) },
  ]
}

export function calcVolumeTonnage({ sets = 4, reps = 10, weight = 60, weeklySessions = 2 }) {
  const s = Math.max(1, Number(sets) || 1)
  const r = Math.max(1, Number(reps) || 1)
  const w = Math.max(0, Number(weight) || 0)
  const sess = Math.max(1, Number(weeklySessions) || 1)
  const sessionTonnage = Math.round(s * r * w)
  const weeklySets = s * sess
  const weeklyTonnage = sessionTonnage * sess
  return { sessionTonnage, weeklySets, weeklyTonnage }
}

export function calcFastingWindow({ protocol = '16:8', lastMealHour = 20 }) {
  const map = { '14:10': 14, '16:8': 16, '18:6': 18, '20:4': 20, omad: 23 }
  const fastHours = map[protocol] || 16
  const eatHours = 24 - fastHours
  const breakFastHour = (lastMealHour + fastHours) % 24
  return { fastHours, eatHours, lastMealHour, breakFastHour }
}

export function calcBarbellToDumbbell(barbellWeight, unit = 'kg') {
  const w = Math.max(0, Number(barbellWeight) || 0)
  const step = unit === 'lb' ? 2.5 : 1
  // Bilateral dumbbell equivalent is typically ~80–85% of barbell total, split across two hands (~41% per hand)
  const perHand = roundTo(w * 0.41, step)
  const totalDb = round1(perHand * 2)
  const converted = unit === 'lb' ? round1(w / 2.20462) : round1(w * 2.20462)
  return { perHand, totalDb, converted, otherUnit: unit === 'lb' ? 'kg' : 'lb' }
}

export function calcRestInterval({ liftType = 'compound', goal = 'hypertrophy', rpe = 8 }) {
  let minSec = 90
  let maxSec = 150
  if (goal === 'strength') {
    minSec = liftType === 'compound' ? 180 : 120
    maxSec = liftType === 'compound' ? 300 : 180
  } else if (goal === 'endurance') {
    minSec = 30
    maxSec = 60
  } else {
    minSec = liftType === 'compound' ? 120 : 60
    maxSec = liftType === 'compound' ? 180 : 90
  }
  if (rpe >= 9) {
    minSec += 30
    maxSec += 30
  }
  return { minSec, maxSec }
}

export function calcWorkoutBurn({ weightKg = 75, minutes = 45, met = 6.0 }) {
  const w = Math.max(30, Number(weightKg) || 75)
  const m = Math.max(1, Number(minutes) || 45)
  const kcal = Math.round(((Number(met) || 6) * 3.5 * w) / 200 * m)
  return { kcal, kcalPerMin: round1(kcal / m) }
}

export function calcPaceAndRace({ distanceKm = 5, timeMinutes = 25 }) {
  const d = Math.max(0.5, Number(distanceKm) || 5)
  const mins = Math.max(1, Number(timeMinutes) || 25)
  const paceMinPerKm = mins / d
  const paceMin = Math.floor(paceMinPerKm)
  const paceSec = Math.round((paceMinPerKm - paceMin) * 60) % 60
  const speedKmh = round1((d / mins) * 60)
  // Riegel formula: T2 = T1 * (D2 / D1)^1.06
  const predict = targetKm => Math.round(mins * Math.pow(targetKm / d, 1.06))
  return {
    paceMin,
    paceSec,
    speedKmh,
    pred5k: predict(5),
    pred10k: predict(10),
    predHalf: predict(21.0975),
  }
}

export function calcStepsToDistance({ steps = 8000, heightCm = 175, weightKg = 75 }) {
  const st = Math.max(0, Number(steps) || 0)
  const strideM = ((Number(heightCm) || 175) * 0.414) / 100
  const km = round1((st * strideM) / 1000)
  const kcal = Math.round(km * (Number(weightKg) || 75) * 0.72)
  const activeMin = Math.round(st / 100)
  return { km, kcal, activeMin }
}

export function calcProteinCostCompare(a, b) {
  const evalItem = ({ price, grams, proteinPct }) => {
    const totalProtein = Math.max(1, ((Number(grams) || 1000) * (Number(proteinPct) || 20)) / 100)
    const costPer25g = Math.round(((Number(price) || 0) / totalProtein) * 25)
    return { totalProtein: Math.round(totalProtein), costPer25g }
  }
  const resA = evalItem(a)
  const resB = evalItem(b)
  const winner = resA.costPer25g <= resB.costPer25g ? 'a' : 'b'
  const savingsPct = Math.max(resA.costPer25g, resB.costPer25g) > 0
    ? Math.round((Math.abs(resA.costPer25g - resB.costPer25g) / Math.max(resA.costPer25g, resB.costPer25g)) * 100)
    : 0
  return { a: resA, b: resB, winner, savingsPct }
}

export function calcMealProteinSplit({ dailyProtein = 150, meals = 4 }) {
  const total = Math.max(40, Number(dailyProtein) || 150)
  const count = Math.max(2, Math.min(6, Math.round(Number(meals) || 4)))
  const perMeal = Math.round(total / count)
  const status = perMeal < 25 ? 'low' : perMeal <= 45 ? 'optimal' : 'high'
  return { perMeal, count, status }
}

export function calcElectrolyteNeed({ minutes = 60, intensity = 'moderate', heat = 'normal' }) {
  const m = Math.max(10, Number(minutes) || 60)
  const sweatRateLPerHr = (intensity === 'high' ? 1.1 : intensity === 'low' ? 0.5 : 0.8) + (heat === 'hot' ? 0.4 : 0)
  const fluidMl = Math.round(sweatRateLPerHr * (m / 60) * 1000)
  const sodiumMg = Math.round((fluidMl / 1000) * 850)
  const potassiumMg = Math.round((fluidMl / 1000) * 200)
  return { fluidMl, sodiumMg, potassiumMg }
}

export function calcGlp1NutritionFloor({ weightKg = 85, sex = 'male' }) {
  const w = Math.max(40, Number(weightKg) || 85)
  const minProtein = Math.round(w * 1.4)
  const idealProtein = Math.round(w * 1.6)
  const fiberGrams = sex === 'female' ? 25 : 32
  const waterLiters = round1(Math.max(2.2, (w * 35) / 1000))
  return { minProtein, idealProtein, fiberGrams, waterLiters }
}

export function calcAthleticSleepNeed({ strain = 'moderate', sleepDebtHours = 1 }) {
  const base = 7.5
  const strainAdd = strain === 'high' ? 1.0 : strain === 'low' ? 0.2 : 0.5
  const debtRepay = Math.min(1.5, Math.max(0, Number(sleepDebtHours) || 0) * 0.5)
  const targetHours = round1(Math.min(10.5, base + strainAdd + debtRepay))
  return { targetHours, strainAdd, debtRepay: round1(debtRepay) }
}

export function calcCycleTrainingPhase({ day = 14, cycleLength = 28 }) {
  const len = Math.max(21, Math.min(35, Math.round(Number(cycleLength) || 28)))
  const d = Math.max(1, Math.min(len, Math.round(Number(day) || 14)))
  if (d <= 5) return { phase: 'menstrual', intensity: 'low-mod' }
  if (d <= Math.round(len * 0.46)) return { phase: 'follicular', intensity: 'high' }
  if (d <= Math.round(len * 0.57)) return { phase: 'ovulatory', intensity: 'peak' }
  return { phase: 'luteal', intensity: 'moderate' }
}
