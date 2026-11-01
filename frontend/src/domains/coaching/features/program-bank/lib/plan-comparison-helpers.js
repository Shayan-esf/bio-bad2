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

// Generate realistic longitudinal historical snapshots for a trainee
export function getHistoricalSnapshotsForTrainee(t) {
  if (!t) return {}
  const isCut = (t.goal || '').includes('کات') || (t.goal || '').includes('چربی')
  const curWeight = t.biometrics?.weightKg || 78
  const curBfp = t.biometrics?.bodyFatPct || 16
  const curMuscle = t.biometrics?.muscleMassKg || 36
  const curCal = t.nutrition?.targetCalories || 2500
  const curProt = t.nutrition?.proteinGrams || 160
  const curSets = (t.workoutDays || []).reduce((acc, d) => acc + (d.exercises || []).reduce((a, e) => a + (Number(e.sets) || 3), 0), 0) || 16

  if (isCut) {
    return {
      '1m': {
        periodId: '1m',
        label: '۱ ماه قبل',
        jalaliDate: '۱۴۰۴/۱۲/۲۰',
        biometrics: {
          weightKg: Math.round((curWeight + 1.8) * 10) / 10,
          bodyFatPct: Math.round((curBfp + 1.2) * 10) / 10,
          muscleMassKg: Math.round((curMuscle + 0.2) * 10) / 10,
          waistCm: 88,
          chestCm: 104,
          armCm: 37.5,
          thighCm: 59,
        },
        workout: {
          split: t.split || 'بالاتنه / پایین‌تنه',
          daysCount: 4,
          totalSets: Math.max(10, curSets - 2),
        },
        nutrition: {
          calories: curCal + 150,
          protein: curProt - 10,
          carbs: (t.nutrition?.carbsGrams || 200) + 30,
          fats: (t.nutrition?.fatsGrams || 60) + 5,
        },
        supplements: (t.nutrition?.supplements || []).slice(0, 2),
        biopadSync: {
          recoveryBattery: Math.max(45, (t.biopadSync?.recoveryBattery || 70) - 8),
          strainAvgRpe: Math.round(((t.biopadSync?.strainAvgRpe || 7.0) + 0.3) * 10) / 10,
          sleepAvgHours: Math.round(((t.biopadSync?.sleepAvgHours || 7.0) - 0.4) * 10) / 10,
        },
        coachMilestone: 'کاهش کالری به منظور شکستن مقاومت چربی احشایی و شروع فاز تفکیک',
      },
      '2m': {
        periodId: '2m',
        label: '۲ ماه قبل',
        jalaliDate: '۱۴۰۴/۱۱/۲۰',
        biometrics: {
          weightKg: Math.round((curWeight + 3.6) * 10) / 10,
          bodyFatPct: Math.round((curBfp + 2.5) * 10) / 10,
          muscleMassKg: Math.round((curMuscle + 0.4) * 10) / 10,
          waistCm: 90,
          chestCm: 105,
          armCm: 37.8,
          thighCm: 60,
        },
        workout: {
          split: 'بالاتنه / پایین‌تنه قدرتی',
          daysCount: 4,
          totalSets: Math.max(10, curSets - 4),
        },
        nutrition: {
          calories: curCal + 300,
          protein: curProt - 20,
          carbs: (t.nutrition?.carbsGrams || 200) + 60,
          fats: (t.nutrition?.fatsGrams || 60) + 10,
        },
        supplements: (t.nutrition?.supplements || []).slice(0, 1),
        biopadSync: {
          recoveryBattery: Math.max(40, (t.biopadSync?.recoveryBattery || 70) - 14),
          strainAvgRpe: Math.round(((t.biopadSync?.strainAvgRpe || 7.0) + 0.6) * 10) / 10,
          sleepAvgHours: Math.round(((t.biopadSync?.sleepAvgHours || 7.0) - 0.8) * 10) / 10,
        },
        coachMilestone: 'افزایش شدت تمرین و مصرف پروتئین وی جهت حفظ توده بدون چربی',
      },
      '3m': {
        periodId: '3m',
        label: '۳ ماه قبل',
        jalaliDate: '۱۴۰۴/۱۰/۲۰',
        biometrics: {
          weightKg: Math.round((curWeight + 5.5) * 10) / 10,
          bodyFatPct: Math.round((curBfp + 3.8) * 10) / 10,
          muscleMassKg: Math.round((curMuscle + 0.6) * 10) / 10,
          waistCm: 92,
          chestCm: 106,
          armCm: 38.0,
          thighCm: 61,
        },
        workout: {
          split: 'فول‌بادی ۳ روزه پرفشار',
          daysCount: 3,
          totalSets: Math.max(8, curSets - 6),
        },
        nutrition: {
          calories: curCal + 450,
          protein: curProt - 30,
          carbs: (t.nutrition?.carbsGrams || 200) + 90,
          fats: (t.nutrition?.fatsGrams || 60) + 15,
        },
        supplements: [],
        biopadSync: {
          recoveryBattery: 58,
          strainAvgRpe: 7.6,
          sleepAvgHours: 6.2,
        },
        coachMilestone: 'اتمام دوره حجم قبلی و برنامه ریزی گذار به فاز تفکیک',
      },
      'baseline': {
        periodId: 'baseline',
        label: 'روز ارزیابی اولیه (Baseline)',
        jalaliDate: '۱۴۰۴/۰۷/۱۵',
        biometrics: {
          weightKg: Math.round((curWeight + 8.2) * 10) / 10,
          bodyFatPct: Math.round((curBfp + 5.5) * 10) / 10,
          muscleMassKg: Math.round((curMuscle - 0.5) * 10) / 10,
          waistCm: 95,
          chestCm: 107,
          armCm: 38.2,
          thighCm: 62,
        },
        workout: {
          split: 'سازگاری آناتومیکی فول‌بادی ۲ روزه',
          daysCount: 2,
          totalSets: 10,
        },
        nutrition: {
          calories: 2800,
          protein: 110,
          carbs: 350,
          fats: 80,
        },
        supplements: [],
        biopadSync: {
          recoveryBattery: 50,
          strainAvgRpe: 8.0,
          sleepAvgHours: 6.0,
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
      jalaliDate: '۱۴۰۴/۱۲/۲۰',
      biometrics: {
        weightKg: Math.round((curWeight - 1.2) * 10) / 10,
        bodyFatPct: Math.round((curBfp + 0.4) * 10) / 10,
        muscleMassKg: Math.round((curMuscle - 0.7) * 10) / 10,
        waistCm: 81,
        chestCm: 106,
        armCm: 38.5,
        thighCm: 60.5,
      },
      workout: {
        split: 'پوش / پول / لگز (حجم پایه)',
        daysCount: Math.max(3, (t.workoutDays || []).length),
        totalSets: Math.max(12, curSets - 3),
      },
      nutrition: {
        calories: curCal - 150,
        protein: curProt - 15,
        carbs: (t.nutrition?.carbsGrams || 300) - 20,
        fats: (t.nutrition?.fatsGrams || 70) - 5,
      },
      supplements: (t.nutrition?.supplements || []).slice(0, 2),
      biopadSync: {
        recoveryBattery: 78,
        strainAvgRpe: 7.4,
        sleepAvgHours: 7.2,
      },
      coachMilestone: 'افزایش تدریجی حجم هفتگی و پایش انقباضات فاز اکسنتریک',
    },
    '2m': {
      periodId: '2m',
      label: '۲ ماه قبل',
      jalaliDate: '۱۴۰۴/۱۱/۲۰',
      biometrics: {
        weightKg: Math.round((curWeight - 2.5) * 10) / 10,
        bodyFatPct: Math.round((curBfp + 0.8) * 10) / 10,
        muscleMassKg: Math.round((curMuscle - 1.4) * 10) / 10,
        waistCm: 81.5,
        chestCm: 104.5,
        armCm: 37.8,
        thighCm: 59.5,
      },
      workout: {
        split: 'بالاتنه / پایین‌تنه ۴ روزه',
        daysCount: 4,
        totalSets: Math.max(10, curSets - 6),
      },
      nutrition: {
        calories: curCal - 300,
        protein: curProt - 25,
        carbs: (t.nutrition?.carbsGrams || 300) - 40,
        fats: (t.nutrition?.fatsGrams || 70) - 10,
      },
      supplements: (t.nutrition?.supplements || []).slice(0, 1),
      biopadSync: {
        recoveryBattery: 74,
        strainAvgRpe: 7.2,
        sleepAvgHours: 7.0,
      },
      coachMilestone: 'تثبیت الگوهای حرکتی اسکوات و ددلیفت و آغاز اضافه بار پیش‌رونده',
    },
    '3m': {
      periodId: '3m',
      label: '۳ ماه قبل',
      jalaliDate: '۱۴۰۴/۱۰/۲۰',
      biometrics: {
        weightKg: Math.round((curWeight - 3.8) * 10) / 10,
        bodyFatPct: Math.round((curBfp + 1.5) * 10) / 10,
        muscleMassKg: Math.round((curMuscle - 2.1) * 10) / 10,
        waistCm: 82,
        chestCm: 103,
        armCm: 37.2,
        thighCm: 58.5,
      },
      workout: {
        split: 'فول‌بادی ۳ روزه پایه',
        daysCount: 3,
        totalSets: Math.max(8, curSets - 9),
      },
      nutrition: {
        calories: curCal - 450,
        protein: curProt - 35,
        carbs: (t.nutrition?.carbsGrams || 300) - 60,
        fats: (t.nutrition?.fatsGrams || 70) - 15,
      },
      supplements: [],
      biopadSync: {
        recoveryBattery: 70,
        strainAvgRpe: 6.8,
        sleepAvgHours: 6.8,
      },
      coachMilestone: 'تمرکز بر تکنیک‌های پایه و تنظیم ساعت خواب شبانه',
    },
    'baseline': {
      periodId: 'baseline',
      label: 'روز ارزیابی اولیه (Baseline)',
      jalaliDate: '۱۴۰۴/۰۶/۱۵',
      biometrics: {
        weightKg: Math.round((curWeight - 5.5) * 10) / 10,
        bodyFatPct: Math.round((curBfp + 2.5) * 10) / 10,
        muscleMassKg: Math.round((curMuscle - 3.2) * 10) / 10,
        waistCm: 83,
        chestCm: 101,
        armCm: 36.0,
        thighCm: 57.0,
      },
      workout: {
        split: 'ارزیابی حرکتی و کاندیشنینگ اولیه',
        daysCount: 2,
        totalSets: 8,
      },
      nutrition: {
        calories: 2200,
        protein: 100,
        carbs: 260,
        fats: 60,
      },
      supplements: [],
      biopadSync: {
        recoveryBattery: 60,
        strainAvgRpe: 7.0,
        sleepAvgHours: 6.5,
      },
      coachMilestone: 'ثبت‌نام، تعیین اهداف و اندازه‌گیری ابعاد آنتروپومتریک شاگرد',
    },
  }
}
