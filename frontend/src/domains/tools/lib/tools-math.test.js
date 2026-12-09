import { describe, expect, it } from 'vitest'
import {
  calcBmi,
  calcBodyFatNavy,
  calcDots,
  calcFfmi,
  calcPlatesPerSide,
  calcProteinTarget,
  calcRpeProjection,
  calcTdee,
  calcWarmupSets,
  calcWaterNeed,
  calcWilks,
  calcWhtr,
  calcCreatineDose,
  calcWeeklyCalorieBalance,
  calcHrZones,
  calcCaffeineCutoff,
  calcSleepCycles,
  calcStructuralBalance,
  calcVolumeTonnage,
  calcFastingWindow,
  calcBarbellToDumbbell,
  calcRestInterval,
  calcWorkoutBurn,
  calcPaceAndRace,
  calcStepsToDistance,
  calcProteinCostCompare,
  calcMealProteinSplit,
  calcElectrolyteNeed,
  calcGlp1NutritionFloor,
  calcAthleticSleepNeed,
  calcCycleTrainingPhase,
} from './tools-math.js'

describe('tools-math calculators', () => {
  it('computes BMI and category', () => {
    expect(calcBmi(75, 175)).toEqual({ val: 24.5, category: 'normal' })
    expect(calcBmi(52, 175).category).toBe('underweight')
    expect(calcBmi(85, 175).category).toBe('overweight')
    expect(calcBmi(100, 175).category).toBe('obese')
  })

  it('computes TDEE and macros via Mifflin-St Jeor', () => {
    const res = calcTdee({ weightKg: 75, heightCm: 175, age: 28, sex: 'male', activity: 1.55 })
    expect(res.bmr).toBe(1709)
    expect(res.tdee).toBe(2649)
    expect(res.protein).toBe(199)
    expect(res.carbs).toBe(265)
    expect(res.fat).toBe(88)
  })

  it('computes US Navy body fat for male and female', () => {
    const m = calcBodyFatNavy({ sex: 'male', heightCm: 175, neckCm: 38, waistCm: 84 })
    expect(m).toBeGreaterThan(12)
    expect(m).toBeLessThan(20)
    const f = calcBodyFatNavy({ sex: 'female', heightCm: 165, neckCm: 33, waistCm: 72, hipCm: 96 })
    expect(f).toBeGreaterThan(18)
    expect(f).toBeLessThan(30)
  })

  it('computes normalized FFMI and lean mass', () => {
    const res = calcFfmi({ weightKg: 75, heightCm: 175, bodyFatPct: 15, sex: 'male' })
    expect(res.leanMass).toBe(63.8)
    expect(res.score).toBe(21.1)
    expect(res.level).toBe(2)
  })

  it('computes DOTS and Wilks scores', () => {
    const dots = calcDots({ sex: 'male', bodyWeightKg: 80, squatKg: 140, benchKg: 100, deadliftKg: 180 })
    expect(dots.total).toBe(420)
    expect(dots.score).toBeGreaterThan(280)
    expect(dots.score).toBeLessThan(310)

    const wilks = calcWilks({ sex: 'male', bodyWeightKg: 80, squatKg: 140, benchKg: 100, deadliftKg: 180 })
    expect(wilks.total).toBe(420)
    expect(wilks.score).toBeGreaterThan(280)
    expect(wilks.score).toBeLessThan(310)
  })

  it('computes barbell plates per side', () => {
    const res = calcPlatesPerSide({ target: 100, bar: 20, unit: 'kg' })
    expect(res.plates).toEqual([{ weight: 25, count: 1 }, { weight: 15, count: 1 }])
    expect(res.loadableTotal).toBe(100)
    expect(res.remainderPerSide).toBe(0)
  })

  it('computes warmup ramp-up sets', () => {
    const sets = calcWarmupSets(100, 'kg')
    expect(sets).toEqual([
      { pct: 40, reps: 10, weight: 40 },
      { pct: 60, reps: 5, weight: 60 },
      { pct: 80, reps: 3, weight: 80 },
      { pct: 90, reps: 1, weight: 90 },
    ])
  })

  it('computes RPE projection', () => {
    const res = calcRpeProjection({ weight: 100, reps: 5, rpe: 8, targetReps: 3, targetRpe: 9, step: 2.5 })
    expect(res.estOneRm).toBeCloseTo(123.3, 1)
    expect(res.targetWeight).toBe(110)
  })

  it('computes protein range and custom ratio', () => {
    const res = calcProteinTarget({ weightKg: 80, goal: 'gain', customPerKg: 2.0 })
    expect(res.low).toBe(130)
    expect(res.high).toBe(175)
    expect(res.exact).toBe(160)
  })

  it('computes daily water need', () => {
    const res = calcWaterNeed({ weightKg: 75, workoutMinutes: 60 })
    expect(res.liters).toBe(3.3)
    expect(res.cups).toBe(13)
  })

  it('computes BioPad extra tools (WHtR, creatine, calorie balance, HR zones, caffeine, sleep, structural, tonnage, fasting)', () => {
    expect(calcWhtr(80, 175)).toEqual({ ratio: 0.46, status: 'healthy' })
    expect(calcCreatineDose(80).maintenance).toBe(4)
    expect(calcWeeklyCalorieBalance({ dailyTarget: 2200, todayIntake: 2800, remainingDays: 6 }).adjustedDaily).toBe(2100)
    expect(calcHrZones({ age: 30, restingHr: 60 }).maxHr).toBe(190)
    expect(calcCaffeineCutoff({ doseMg: 200, bedHour: 23 }).hoursNeeded).toBe(10)
    expect(calcSleepCycles({ wakeHour: 7, wakeMin: 0 })[1]).toMatchObject({ cycles: 5, bedHour: 23, bedMin: 15 })
    expect(calcStructuralBalance(100)[0].target).toBe(135)
    expect(calcVolumeTonnage({ sets: 4, reps: 10, weight: 50, weeklySessions: 2 }).weeklyTonnage).toBe(4000)
    expect(calcFastingWindow({ protocol: '16:8', lastMealHour: 20 }).breakFastHour).toBe(12)
  })

  it('computes the 11 new pro tools accurately', () => {
    expect(calcBarbellToDumbbell(100, 'kg').perHand).toBe(41)
    expect(calcRestInterval({ liftType: 'compound', goal: 'strength', rpe: 9 })).toEqual({ minSec: 210, maxSec: 330 })
    expect(calcWorkoutBurn({ weightKg: 75, minutes: 60, met: 6 }).kcal).toBe(473)
    expect(calcPaceAndRace({ distanceKm: 5, timeMinutes: 25 })).toMatchObject({ paceMin: 5, paceSec: 0, speedKmh: 12 })
    expect(calcStepsToDistance({ steps: 10000, heightCm: 175, weightKg: 75 }).km).toBe(7.2)
    expect(calcProteinCostCompare({ price: 2500000, grams: 2000, proteinPct: 75 }, { price: 350000, grams: 1000, proteinPct: 23 }).winner).toBe('b')
    expect(calcMealProteinSplit({ dailyProtein: 140, meals: 4 })).toEqual({ perMeal: 35, count: 4, status: 'optimal' })
    expect(calcElectrolyteNeed({ minutes: 60, intensity: 'moderate', heat: 'hot' }).fluidMl).toBe(1200)
    expect(calcGlp1NutritionFloor({ weightKg: 80, sex: 'male' })).toMatchObject({ minProtein: 112, idealProtein: 128, fiberGrams: 32 })
    expect(calcAthleticSleepNeed({ strain: 'high', sleepDebtHours: 2 }).targetHours).toBe(9.5)
    expect(calcCycleTrainingPhase({ day: 10, cycleLength: 28 }).phase).toBe('follicular')
  })
})
