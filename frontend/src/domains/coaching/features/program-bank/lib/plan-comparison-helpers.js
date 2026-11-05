import { toJalaliDate } from '@shared/lib/i18n/persian-date.js'

// Helper to classify exercises into movement patterns
export function classifyMovement(ex, dayTitle = '', dayMuscles = '') {
  const text = `${ex.name || ''} ${dayTitle} ${dayMuscles} ${ex.cue || ''}`.toLowerCase()
  if (/سینه|بالاسینه|پرس|شنا|دیپ|پشت بازو|سرشانه|دلتوئید|push|bench|press|chest|tricep|shoulder/i.test(text)) {
    return 'push'
  }
  if (/زیربغل|لت|بارفیکس|پارویی|جلوبازو|جلو بازو|کول|ساعد|کششی|pull|row|lat|pulldown|bicep|back/i.test(text)) {
    return 'pull'
  }
  if (/اسکوات|پرس پا|ساق|همسترینگ|ددلیفت|جلو پا|پشت پا|سرینی|پایین‌تنه|پا|leg|squat|lunge|deadlift|quad|hamstring|calf/i.test(text)) {
    return 'legs'
  }
  if (/شکم|کرانچ|پلنک|پهلو|فیله|abs|core|plank|crunch/i.test(text)) {
    return 'core'
  }
  return 'other'
}

// Longitudinal snapshots for the comparison engine.
// These are model projections, NOT recorded measurements — the coach panel has no per-trainee
// history store yet, so the UI labels everything from here as an estimate.
// A projection is only built from values the trainee actually has; unknown inputs stay null.
export const HISTORY_IS_MODEL_ESTIMATE = true

const MONTH_MS = 30 * 24 * 60 * 60 * 1000
const num = v => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null)
const shift = (base, delta) => (base == null ? null : Math.round((base + delta) * 10) / 10)
const jalaliMonthsAgo = (months, anchor) =>
  toJalaliDate(new Date((anchor ? new Date(anchor).getTime() : Date.now()) - months * MONTH_MS))

export function getHistoricalSnapshotsForTrainee(t) {
  if (!t) return {}

  const curWeight = num(t.biometrics?.weightKg)
  // Without a recorded weight there is nothing honest to project from.
  if (curWeight == null) return {}

  const isCut = (t.goal || '').includes('کات') || (t.goal || '').includes('چربی')
  const curBfp = num(t.biometrics?.bodyFatPct)
  const curMuscle = num(t.biometrics?.muscleMassKg)
  const curCal = num(t.nutrition?.targetCalories)
  const curProt = num(t.nutrition?.proteinGrams)
  const curCarbs = num(t.nutrition?.carbsGrams)
  const curFats = num(t.nutrition?.fatsGrams)
  const curBattery = num(t.biopadSync?.recoveryBattery)
  const curStrain = num(t.biopadSync?.strainAvgRpe)
  const curSleep = num(t.biopadSync?.sleepAvgHours)
  const supplements = t.nutrition?.supplements || []
  const curSets = (t.workoutDays || []).reduce(
    (acc, d) => acc + (d.exercises || []).reduce((a, e) => a + (Number(e.sets) || 0), 0),
    0
  )

  if (isCut) {
    return {
      '1m': {
        periodId: '1m',
        label: '۱ ماه قبل',
        jalaliDate: jalaliMonthsAgo(1),
        biometrics: {
          weightKg: shift(curWeight, 1.8),
          bodyFatPct: shift(curBfp, 1.2),
          muscleMassKg: shift(curMuscle, 0.2),
        },
        workout: {
          split: t.split || 'بالاتنه / پایین‌تنه',
          daysCount: 4,
          totalSets: curSets ? Math.max(10, curSets - 2) : null,
        },
        nutrition: {
          calories: shift(curCal, 150),
          protein: shift(curProt, -10),
          carbs: shift(curCarbs, 30),
          fats: shift(curFats, 5),
        },
        supplements: supplements.slice(0, 2),
        biopadSync: {
          recoveryBattery: curBattery == null ? null : Math.max(45, curBattery - 8),
          strainAvgRpe: shift(curStrain, 0.3),
          sleepAvgHours: shift(curSleep, -0.4),
        },
        coachMilestone: 'کاهش کالری به منظور شکستن مقاومت چربی احشایی و شروع فاز تفکیک',
      },
      '2m': {
        periodId: '2m',
        label: '۲ ماه قبل',
        jalaliDate: jalaliMonthsAgo(2),
        biometrics: {
          weightKg: shift(curWeight, 3.6),
          bodyFatPct: shift(curBfp, 2.5),
          muscleMassKg: shift(curMuscle, 0.4),
        },
        workout: {
          split: 'بالاتنه / پایین‌تنه قدرتی',
          daysCount: 4,
          totalSets: curSets ? Math.max(10, curSets - 4) : null,
        },
        nutrition: {
          calories: shift(curCal, 300),
          protein: shift(curProt, -20),
          carbs: shift(curCarbs, 60),
          fats: shift(curFats, 10),
        },
        supplements: supplements.slice(0, 1),
        biopadSync: {
          recoveryBattery: curBattery == null ? null : Math.max(40, curBattery - 14),
          strainAvgRpe: shift(curStrain, 0.6),
          sleepAvgHours: shift(curSleep, -0.8),
        },
        coachMilestone: 'افزایش شدت تمرین و مصرف پروتئین وی جهت حفظ توده بدون چربی',
      },
      '3m': {
        periodId: '3m',
        label: '۳ ماه قبل',
        jalaliDate: jalaliMonthsAgo(3),
        biometrics: {
          weightKg: shift(curWeight, 5.5),
          bodyFatPct: shift(curBfp, 3.8),
          muscleMassKg: shift(curMuscle, 0.6),
        },
        workout: {
          split: 'فول‌بادی ۳ روزه پرفشار',
          daysCount: 3,
          totalSets: curSets ? Math.max(8, curSets - 6) : null,
        },
        nutrition: {
          calories: shift(curCal, 450),
          protein: shift(curProt, -30),
          carbs: shift(curCarbs, 90),
          fats: shift(curFats, 15),
        },
        supplements: [],
        biopadSync: {
          recoveryBattery: curBattery == null ? null : 58,
          strainAvgRpe: curStrain == null ? null : 7.6,
          sleepAvgHours: curSleep == null ? null : 6.2,
        },
        coachMilestone: 'اتمام دوره حجم قبلی و برنامه ریزی گذار به فاز تفکیک',
      },
      baseline: {
        periodId: 'baseline',
        label: 'روز ارزیابی اولیه (Baseline)',
        jalaliDate: jalaliMonthsAgo(6, t.joinedAt),
        biometrics: {
          weightKg: shift(curWeight, 8.2),
          bodyFatPct: shift(curBfp, 5.5),
          muscleMassKg: shift(curMuscle, -0.5),
        },
        workout: {
          split: 'سازگاری آناتومیکی فول‌بادی ۲ روزه',
          daysCount: 2,
          totalSets: 10,
        },
        nutrition: {
          calories: curCal == null ? null : 2800,
          protein: curProt == null ? null : 110,
          carbs: curCarbs == null ? null : 350,
          fats: curFats == null ? null : 80,
        },
        supplements: [],
        biopadSync: {
          recoveryBattery: curBattery == null ? null : 50,
          strainAvgRpe: curStrain == null ? null : 8.0,
          sleepAvgHours: curSleep == null ? null : 6.0,
        },
        coachMilestone: 'تکمیل پرسشنامه اولیه و آغاز دوره تمرینی بیوپاد',
      },
    }
  }

  // Hypertrophy & Bulking Trainee default historical progression
  return {
    '1m': {
      periodId: '1m',
      label: '۱ ماه قبل',
      jalaliDate: jalaliMonthsAgo(1),
      biometrics: {
        weightKg: shift(curWeight, -1.2),
        bodyFatPct: shift(curBfp, 0.4),
        muscleMassKg: shift(curMuscle, -0.7),
      },
      workout: {
        split: 'پوش / پول / لگز (حجم پایه)',
        daysCount: Math.max(3, (t.workoutDays || []).length),
        totalSets: curSets ? Math.max(12, curSets - 3) : null,
      },
      nutrition: {
        calories: shift(curCal, -150),
        protein: shift(curProt, -15),
        carbs: shift(curCarbs, -20),
        fats: shift(curFats, -5),
      },
      supplements: supplements.slice(0, 2),
      biopadSync: {
        recoveryBattery: curBattery == null ? null : 78,
        strainAvgRpe: curStrain == null ? null : 7.4,
        sleepAvgHours: curSleep == null ? null : 7.2,
      },
      coachMilestone: 'افزایش تدریجی حجم هفتگی و پایش انقباضات فاز اکسنتریک',
    },
    '2m': {
      periodId: '2m',
      label: '۲ ماه قبل',
      jalaliDate: jalaliMonthsAgo(2),
      biometrics: {
        weightKg: shift(curWeight, -2.5),
        bodyFatPct: shift(curBfp, 0.8),
        muscleMassKg: shift(curMuscle, -1.4),
      },
      workout: {
        split: 'بالاتنه / پایین‌تنه ۴ روزه',
        daysCount: 4,
        totalSets: curSets ? Math.max(10, curSets - 6) : null,
      },
      nutrition: {
        calories: shift(curCal, -300),
        protein: shift(curProt, -25),
        carbs: shift(curCarbs, -40),
        fats: shift(curFats, -10),
      },
      supplements: supplements.slice(0, 1),
      biopadSync: {
        recoveryBattery: curBattery == null ? null : 74,
        strainAvgRpe: curStrain == null ? null : 7.2,
        sleepAvgHours: curSleep == null ? null : 7.0,
      },
      coachMilestone: 'تثبیت الگوهای حرکتی اسکوات و ددلیفت و آغاز اضافه بار پیش‌رونده',
    },
    '3m': {
      periodId: '3m',
      label: '۳ ماه قبل',
      jalaliDate: jalaliMonthsAgo(3),
      biometrics: {
        weightKg: shift(curWeight, -3.8),
        bodyFatPct: shift(curBfp, 1.5),
        muscleMassKg: shift(curMuscle, -2.1),
      },
      workout: {
        split: 'فول‌بادی ۳ روزه پایه',
        daysCount: 3,
        totalSets: curSets ? Math.max(8, curSets - 9) : null,
      },
      nutrition: {
        calories: shift(curCal, -450),
        protein: shift(curProt, -35),
        carbs: shift(curCarbs, -60),
        fats: shift(curFats, -15),
      },
      supplements: [],
      biopadSync: {
        recoveryBattery: curBattery == null ? null : 70,
        strainAvgRpe: curStrain == null ? null : 6.8,
        sleepAvgHours: curSleep == null ? null : 6.8,
      },
      coachMilestone: 'تمرکز بر تکنیک‌های پایه و تنظیم ساعت خواب شبانه',
    },
    baseline: {
      periodId: 'baseline',
      label: 'روز ارزیابی اولیه (Baseline)',
      jalaliDate: jalaliMonthsAgo(6, t.joinedAt),
      biometrics: {
        weightKg: shift(curWeight, -5.5),
        bodyFatPct: shift(curBfp, 2.5),
        muscleMassKg: shift(curMuscle, -3.2),
      },
      workout: {
        split: 'ارزیابی حرکتی و کاندیشنینگ اولیه',
        daysCount: 2,
        totalSets: 8,
      },
      nutrition: {
        calories: curCal == null ? null : 2200,
        protein: curProt == null ? null : 100,
        carbs: curCarbs == null ? null : 260,
        fats: curFats == null ? null : 60,
      },
      supplements: [],
      biopadSync: {
        recoveryBattery: curBattery == null ? null : 60,
        strainAvgRpe: curStrain == null ? null : 7.0,
        sleepAvgHours: curSleep == null ? null : 6.5,
      },
      coachMilestone: 'ثبت‌نام، تعیین اهداف و اندازه‌گیری ابعاد آنتروپومتریک شاگرد',
    },
  }
}
