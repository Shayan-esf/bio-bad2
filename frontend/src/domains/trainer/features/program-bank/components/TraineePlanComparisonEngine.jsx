import { useState, useMemo } from 'react'
import Icon from '../../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../../lib/i18n/persian-date.js'
import { getRpTier } from '../../muscle-analytics/TraineeMuscleAnalyticsSection.jsx'

// Helper to classify exercises into movement patterns
function classifyMovement(ex, dayTitle = '', dayMuscles = '') {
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
function getHistoricalSnapshotsForTrainee(t) {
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

export default function TraineePlanComparisonEngine({
  traineesList = [],
  onApplyWorkoutPlan,
  onApplyDietPlan,
  onApplySupplements,
  onOpenDossier,
  toast = () => {},
}) {
  // Top-level mode: cross-sectional (trainee vs trainee) or longitudinal (trainee vs his past months)
  const [comparisonMode, setComparisonMode] = useState('trainee_vs_trainee') // 'trainee_vs_trainee' | 'trainee_history'

  // Trainee vs Trainee state
  const [traineeAId, setTraineeAId] = useState(traineesList[0]?.id || '')
  const [traineeBId, setTraineeBId] = useState(traineesList[1]?.id || traineesList[0]?.id || '')

  // Longitudinal History state
  const [historyTraineeId, setHistoryTraineeId] = useState(traineesList[0]?.id || '')
  const [selectedPeriod, setSelectedPeriod] = useState('1m') // '1m' | '2m' | '3m' | 'baseline'

  const traineeA = useMemo(() => traineesList.find(t => t.id === traineeAId) || traineesList[0], [traineesList, traineeAId])
  const traineeB = useMemo(() => traineesList.find(t => t.id === traineeBId) || traineesList[1] || traineesList[0], [traineesList, traineeBId])
  const historyTrainee = useMemo(() => traineesList.find(t => t.id === historyTraineeId) || traineesList[0], [traineesList, historyTraineeId])

  // Swap handler
  const handleSwap = () => {
    const temp = traineeAId
    setTraineeAId(traineeBId)
    setTraineeBId(temp)
  }

  // Analytical calculations for a trainee
  const analyzeTrainee = (t) => {
    if (!t) return null
    const weight = t.biometrics?.weightKg || 75
    const days = t.workoutDays || []
    let totalSets = 0
    let totalExercises = 0
    const muscleSets = { push: 0, pull: 0, legs: 0, core: 0, other: 0 }

    days.forEach(d => {
      (d.exercises || []).forEach(e => {
        const s = Number(e.sets) || 3
        totalSets += s
        totalExercises += 1
        const cat = classifyMovement(e, d.title, d.targetMuscles)
        muscleSets[cat] += s
      })
    })

    const calories = t.nutrition?.targetCalories || 2000
    const protein = t.nutrition?.proteinGrams || 140
    const carbs = t.nutrition?.carbsGrams || 200
    const fats = t.nutrition?.fatsGrams || 60
    const supplements = t.nutrition?.supplements || []

    const kcalPerKg = Math.round((calories / weight) * 10) / 10
    const proteinPerKg = Math.round((protein / weight) * 10) / 10

    const pushPullRatio = muscleSets.pull > 0 ? (muscleSets.push / muscleSets.pull).toFixed(2) : '1.0'

    return {
      totalSets,
      totalExercises,
      daysCount: days.length,
      muscleSets,
      pushPullRatio,
      calories,
      protein,
      carbs,
      fats,
      kcalPerKg,
      proteinPerKg,
      supplementsCount: supplements.length,
      supplements,
      weight,
      bodyFatPct: t.biometrics?.bodyFatPct || 15,
      muscleMassKg: t.biometrics?.muscleMassKg || 35,
      recoveryBattery: t.biopadSync?.recoveryBattery || 75,
      strainAvgRpe: t.biopadSync?.strainAvgRpe || 7.0,
      sleepAvgHours: t.biopadSync?.sleepAvgHours || 7.5,
    }
  }

  const statsA = useMemo(() => analyzeTrainee(traineeA), [traineeA])
  const statsB = useMemo(() => analyzeTrainee(traineeB), [traineeB])
  const currentHistoryStats = useMemo(() => analyzeTrainee(historyTrainee), [historyTrainee])

  // Longitudinal snapshots calculation
  const historicalSnapshots = useMemo(() => {
    return getHistoricalSnapshotsForTrainee(historyTrainee)
  }, [historyTrainee])

  const activePastSnapshot = useMemo(() => {
    return historicalSnapshots[selectedPeriod] || historicalSnapshots['1m']
  }, [historicalSnapshots, selectedPeriod])

  // Longitudinal Deltas (Current - Past)
  const deltas = useMemo(() => {
    if (!currentHistoryStats || !activePastSnapshot) return null
    const pastBio = activePastSnapshot.biometrics || {}
    const curW = currentHistoryStats.weight
    const pastW = pastBio.weightKg || curW
    const dWeight = Math.round((curW - pastW) * 10) / 10

    const curBfp = currentHistoryStats.bodyFatPct
    const pastBfp = pastBio.bodyFatPct || curBfp
    const dBfp = Math.round((curBfp - pastBfp) * 10) / 10

    const curMuscle = currentHistoryStats.muscleMassKg
    const pastMuscle = pastBio.muscleMassKg || curMuscle
    const dMuscle = Math.round((curMuscle - pastMuscle) * 10) / 10

    const dSets = currentHistoryStats.totalSets - (activePastSnapshot.workout?.totalSets || 0)
    const dCal = currentHistoryStats.calories - (activePastSnapshot.nutrition?.calories || 0)
    const dProt = currentHistoryStats.protein - (activePastSnapshot.nutrition?.protein || 0)
    const dRecovery = currentHistoryStats.recoveryBattery - (activePastSnapshot.biopadSync?.recoveryBattery || 70)

    return {
      dWeight,
      dBfp,
      dMuscle,
      dSets,
      dCal,
      dProt,
      dRecovery,
    }
  }, [currentHistoryStats, activePastSnapshot])

  // Longitudinal AI Progress Diagnostic
  const longitudinalInsights = useMemo(() => {
    if (!deltas || !historyTrainee) return []
    const list = []
    const isCut = (historyTrainee.goal || '').includes('کات') || (historyTrainee.goal || '').includes('چربی')

    if (isCut) {
      if (deltas.dWeight < 0 && deltas.dBfp < 0) {
        list.push({
          type: 'success',
          icon: 'check',
          title: `سازگاری عالی در فاز چربی‌سوزی (${toPersianDigits(Math.abs(deltas.dWeight))}kg کاهش وزن)`,
          text: `شاگرد توانسته ${toPersianDigits(Math.abs(deltas.dBfp))}٪ از درصد چربی کم کند و در عین حال توده عضلانی (${toPersianDigits(currentHistoryStats.muscleMassKg)}kg) حفظ شده است. شیب کات بسیار بهینه است.`,
        })
      }
    } else {
      if (deltas.dMuscle > 0) {
        list.push({
          type: 'success',
          icon: 'dumbbell',
          title: `افزایش توده عضلانی اسکلتی (${toPersianDigits(deltas.dMuscle)}kg+ هایپرتروفی)`,
          text: `در مقایسه با دوره انتخابی، شاگرد با موفقیت ${toPersianDigits(deltas.dMuscle)} کیلوگرم عضله خالص ساخته است. افزایش حجم تمرین هفتگی به ${toPersianDigits(currentHistoryStats.totalSets)} ست کاملاً پاسخ مثبت داده است.`,
        })
      }
    }

    if (deltas.dSets > 5) {
      list.push({
        type: 'info',
        icon: 'rocket',
        title: `رشد حجم تمرینی به میزان ${toPersianDigits(deltas.dSets)}+ ست در هفته`,
        text: `ظرفیت کاری (Work Capacity) شاگرد افزایش چشمگیری داشته و توانایی پذیرش اضافه بار بدون افت کیفیت ریکاوری را اثبات می‌کند.`,
      })
    }

    if (deltas.dRecovery > 5) {
      list.push({
        type: 'success',
        icon: 'heart',
        title: `بهبود باتری ریکاوری و تطابق عصبی (${toPersianDigits(deltas.dRecovery)}٪+)`,
        text: `کیفیت خواب و بازیابی زیستی شاگرد نسبت به ${activePastSnapshot.label} بهبود پیدا کرده که حاشیه امنیت تمرینی را بالا می‌برد.`,
      })
    }

    return list
  }, [deltas, historyTrainee, currentHistoryStats, activePastSnapshot])

  // Automated Coach Diagnostic Matrix for Trainee vs Trainee
  const diagnosticInsights = useMemo(() => {
    if (!statsA || !statsB || traineeA?.id === traineeB?.id) return []
    const list = []

    const setsDiff = statsA.totalSets - statsB.totalSets
    const setsDiffPct = statsB.totalSets > 0 ? Math.round((Math.abs(setsDiff) / statsB.totalSets) * 100) : 0
    if (Math.abs(setsDiff) >= 4) {
      const leader = setsDiff > 0 ? traineeA.name : traineeB.name
      const follower = setsDiff > 0 ? traineeB.name : traineeA.name
      list.push({
        id: 'vol_diff',
        type: setsDiffPct > 35 ? 'warning' : 'info',
        icon: 'dumbbell',
        title: `اختلاف حجم تمرین هفتگی (${toPersianDigits(setsDiffPct)}٪ اختلاف)`,
        text: `برنامه «${leader}» با ${toPersianDigits(Math.max(statsA.totalSets, statsB.totalSets))} ست هفتگی، ${toPersianDigits(Math.abs(setsDiff))} ست پرحجم‌تر از «${follower}» طراحی شده است.`,
      })
    }

    if (Math.abs(statsA.proteinPerKg - statsB.proteinPerKg) >= 0.3) {
      const higherProt = statsA.proteinPerKg > statsB.proteinPerKg ? traineeA : traineeB
      const lowerProt = statsA.proteinPerKg > statsB.proteinPerKg ? traineeB : traineeA
      const higherVal = Math.max(statsA.proteinPerKg, statsB.proteinPerKg)
      const lowerVal = Math.min(statsA.proteinPerKg, statsB.proteinPerKg)
      list.push({
        id: 'protein_diff',
        type: lowerVal < 1.8 ? 'warning' : 'success',
        icon: 'apple',
        title: `تراکم پروتئین به ازای وزن (${toPersianDigits(higherVal)}g/kg در برابر ${toPersianDigits(lowerVal)}g/kg)`,
        text: `دریافت پروتئین «${higherProt.name}» در سطح بهینه هایپرتروفی (${toPersianDigits(higherVal)} گرم/کیلوگرم) است، در حالی که «${lowerProt.name}» با ${toPersianDigits(lowerVal)} گرم/کیلوگرم نیاز به بازبینی دارد.`,
      })
    }

    return list
  }, [statsA, statsB, traineeA, traineeB])

  const similarityScore = useMemo(() => {
    if (!statsA || !statsB) return 0
    if (traineeA?.id === traineeB?.id) return 100
    let score = 100
    const volDiff = Math.abs(statsA.totalSets - statsB.totalSets)
    score -= Math.min(25, volDiff * 2)
    const calDiff = Math.abs(statsA.calories - statsB.calories)
    score -= Math.min(25, Math.round(calDiff / 40))
    const daysDiff = Math.abs(statsA.daysCount - statsB.daysCount)
    score -= daysDiff * 10
    return Math.max(15, Math.min(100, Math.round(score)))
  }, [statsA, statsB, traineeA, traineeB])

  const handleCopyHistoricalReport = () => {
    if (!currentHistoryStats || !activePastSnapshot || !deltas) return
    const text = `📈 گزارش مقایسه پیشرفت چندماهه شاگرد (بیوپاد کوچ):
────────────────────────
👤 شاگرد: ${historyTrainee.name} (${historyTrainee.goal})
📅 دوره مقایسه: اکنون (${toPersianDigits(new Date().toLocaleDateString('fa-IR'))}) در برابر ${activePastSnapshot.label} (${activePastSnapshot.jalaliDate})

⚖️ ماتریس تغییرات بدنی (Deltas):
• وزن: ${currentHistoryStats.weight}kg (${deltas.dWeight >= 0 ? `+${deltas.dWeight}` : deltas.dWeight}kg)
• درصد چربی: ${currentHistoryStats.bodyFatPct}% (${deltas.dBfp >= 0 ? `+${deltas.dBfp}` : deltas.dBfp}%)
• توده عضلانی: ${currentHistoryStats.muscleMassKg}kg (${deltas.dMuscle >= 0 ? `+${deltas.dMuscle}` : deltas.dMuscle}kg)

🏋️‍♂️ تغییرات برنامه تمرینی:
• حجم هفتگی: ${currentHistoryStats.totalSets} ست در برابر ${activePastSnapshot.workout?.totalSets} ست (${deltas.dSets >= 0 ? `+${deltas.dSets}` : deltas.dSets} ست)
• اسپلیت فعلی: ${historyTrainee.split || 'اسپلیت تخصصی'} (دوره قبل: ${activePastSnapshot.workout?.split})

🥗 تغییرات رژیم غذایی:
• کالری: ${currentHistoryStats.calories} kcal (${deltas.dCal >= 0 ? `+${deltas.dCal}` : deltas.dCal} kcal)
• پروتئین: ${currentHistoryStats.protein}g (${deltas.dProt >= 0 ? `+${deltas.dProt}` : deltas.dProt}g)

⚡ شاخص ریکاوری بیوپاد: ${currentHistoryStats.recoveryBattery}% (${deltas.dRecovery >= 0 ? `+${deltas.dRecovery}` : deltas.dRecovery}%)
`
    navigator.clipboard.writeText(text)
    toast('گزارش تغییرات تاریخی و ماتریس پیشرفت در کلیپ‌بورد کپی شد.')
  }

  return (
    <div className="space-y-4" dir="rtl">
      {/* Mode Switcher Pill */}
      <div className="p-1 sm:p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setComparisonMode('trainee_vs_trainee')}
          className={`flex-1 py-2 sm:py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
            comparisonMode === 'trainee_vs_trainee'
              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
              : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-2)]'
          }`}
        >
          <Icon name="person" size={14} />
          <span>مقایسه دو شاگرد با هم (Cross-Sectional)</span>
        </button>

        <button
          type="button"
          onClick={() => setComparisonMode('trainee_history')}
          className={`flex-1 py-2 sm:py-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
            comparisonMode === 'trainee_history'
              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
              : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-2)]'
          }`}
        >
          <Icon name="clock" size={14} />
          <span>مقایسه ماتریس بدنی و برنامه شاگرد با ماه‌های گذشته (Longitudinal)</span>
        </button>
      </div>

      {/* MODE 1: Trainee vs Trainee */}
      {comparisonMode === 'trainee_vs_trainee' && (
        <div className="space-y-4">
          {/* Header & Trainee Selectors */}
          <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-4">
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/70 border border-[var(--sep)] flex flex-col md:flex-row items-center justify-between gap-3">
              {/* Trainee A */}
              <div className="flex-1 w-full flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
                  الف
                </div>
                <div className="flex-1 min-w-0">
                  <label className="block text-[10px] font-bold text-[var(--label-3)] mb-0.5">
                    شاگرد اول (Trainee A):
                  </label>
                  <select
                    value={traineeAId}
                    onChange={e => setTraineeAId(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs font-black text-[var(--label)] cursor-pointer truncate focus:outline-none focus:border-indigo-500"
                  >
                    {traineesList.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.goal}) — {toPersianDigits(t.biometrics?.weightKg || 75)}kg
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Swap Button & Similarity Pill */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSwap}
                  className="w-8 h-8 rounded-xl bg-[var(--surface)] text-[var(--label-2)] hover:text-indigo-600 border border-[var(--sep)] flex items-center justify-center cursor-pointer transition-all hover:scale-105"
                  title="جابجایی شاگرد الف و ب"
                >
                  <Icon name="repeat" size={14} />
                </button>
                <div className="px-2.5 py-1 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-xs font-black flex items-center gap-1.5">
                  <span className="text-[10px] text-[var(--label-3)]">تطابق:</span>
                  <span>{toPersianDigits(similarityScore)}٪</span>
                </div>
              </div>

              {/* Trainee B */}
              <div className="flex-1 w-full flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
                  ب
                </div>
                <div className="flex-1 min-w-0">
                  <label className="block text-[10px] font-bold text-[var(--label-3)] mb-0.5">
                    شاگرد دوم (Trainee B):
                  </label>
                  <select
                    value={traineeBId}
                    onChange={e => setTraineeBId(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs font-black text-[var(--label)] cursor-pointer truncate focus:outline-none focus:border-purple-500"
                  >
                    {traineesList.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.goal}) — {toPersianDigits(t.biometrics?.weightKg || 75)}kg
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Side by side profile cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-3xl bg-[var(--surface)] border-2 border-indigo-500/25 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-md">
                    {traineeA?.initials || 'ش'}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-[var(--label)] m-0">{traineeA?.name}</h4>
                    <div className="text-[11px] text-[var(--label-3)]">{traineeA?.goal}</div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 rounded-xl bg-[var(--surface-2)]/60">
                  <div className="text-[10px] text-[var(--label-3)]">وزن</div>
                  <div className="font-black text-[var(--label)] mt-0.5">{toPersianDigits(statsA.weight)}kg</div>
                </div>
                <div className="p-2 rounded-xl bg-[var(--surface-2)]/60">
                  <div className="text-[10px] text-[var(--label-3)]">حجم تمرین</div>
                  <div className="font-black text-[var(--label)] mt-0.5">{toPersianDigits(statsA.totalSets)} ست</div>
                </div>
                <div className="p-2 rounded-xl bg-[var(--surface-2)]/60">
                  <div className="text-[10px] text-[var(--label-3)]">کالری</div>
                  <div className="font-black text-[var(--label)] mt-0.5">{toPersianDigits(statsA.calories)} kcal</div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-3xl bg-[var(--surface)] border-2 border-purple-500/25 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black text-sm flex items-center justify-center shadow-md">
                    {traineeB?.initials || 'ش'}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-[var(--label)] m-0">{traineeB?.name}</h4>
                    <div className="text-[11px] text-[var(--label-3)]">{traineeB?.goal}</div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 rounded-xl bg-[var(--surface-2)]/60">
                  <div className="text-[10px] text-[var(--label-3)]">وزن</div>
                  <div className="font-black text-[var(--label)] mt-0.5">{toPersianDigits(statsB.weight)}kg</div>
                </div>
                <div className="p-2 rounded-xl bg-[var(--surface-2)]/60">
                  <div className="text-[10px] text-[var(--label-3)]">حجم تمرین</div>
                  <div className="font-black text-[var(--label)] mt-0.5">{toPersianDigits(statsB.totalSets)} ست</div>
                </div>
                <div className="p-2 rounded-xl bg-[var(--surface-2)]/60">
                  <div className="text-[10px] text-[var(--label-3)]">کالری</div>
                  <div className="font-black text-[var(--label)] mt-0.5">{toPersianDigits(statsB.calories)} kcal</div>
                </div>
              </div>
            </div>
          </div>

          {/* Diagnostic Insights */}
          {diagnosticInsights.length > 0 && (
            <div className="p-4 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-2.5">
              <div className="flex items-center gap-2">
                <Icon name="sparkles" size={16} className="text-amber-500" />
                <span className="text-xs font-black text-[var(--label)]">بینش‌های تشخیصی خودکار مربی:</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {diagnosticInsights.map((item, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-[var(--surface-2)]/70 text-xs space-y-0.5">
                    <div className="font-black text-[var(--label)] flex items-center gap-1.5">
                      <Icon name={item.icon || 'activity'} size={12} className="text-indigo-500" />
                      <span>{item.title}</span>
                    </div>
                    <p className="m-0 text-[11px] text-[var(--label-2)] leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: Longitudinal Trainee History */}
      {comparisonMode === 'trainee_history' && (
        <div className="space-y-4">
          {/* Trainee & Period Selector Header */}
          <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 text-white flex items-center justify-center text-lg shadow-md">
                  <Icon name="clock" size={20} />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                    آنالیز سیر زمانی و مقایسه تاریخی ماتریس بدنی شاگرد
                  </h3>
                  <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                    بررسی تغییرات عضلانی، کاهش چربی، پیشرفت حجم تمرین و تطابق تغذیه نسبت به ماه‌های قبل
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyHistoricalReport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-[var(--sep)] cursor-pointer"
              >
                <Icon name="clipboard" size={13} />
                <span>کپی گزارش پیشرفت تاریخی</span>
              </button>
            </div>

            {/* Trainee Select & Timeline Pills */}
            <div className="p-3 rounded-2xl bg-[var(--surface-2)]/70 border border-[var(--sep)] flex flex-col md:flex-row items-center justify-between gap-3">
              <div className="w-full md:w-72 flex items-center gap-2">
                <span className="text-xs font-bold text-[var(--label-3)] shrink-0">شاگرد:</span>
                <select
                  value={historyTraineeId}
                  onChange={e => setHistoryTraineeId(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs font-black text-[var(--label)] cursor-pointer focus:outline-none focus:border-indigo-500"
                >
                  {traineesList.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.goal})
                    </option>
                  ))}
                </select>
              </div>

              {/* Timeline selector */}
              <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto">
                {[
                  { id: '1m', label: '۱ ماه قبل', date: '۱۴۰۴/۱۲' },
                  { id: '2m', label: '۲ ماه قبل', date: '۱۴۰۴/۱۱' },
                  { id: '3m', label: '۳ ماه قبل', date: '۱۴۰۴/۱۰' },
                  { id: 'baseline', label: 'روز ارزیابی اولیه', date: 'شروع دوره' },
                ].map(p => {
                  const isActive = selectedPeriod === p.id
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPeriod(p.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                        isActive
                          ? 'bg-indigo-600 text-white font-black shadow-xs'
                          : 'bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)] border border-[var(--sep)]'
                      }`}
                    >
                      <span>{p.label}</span>
                      <span className="text-[10px] opacity-75">({p.date})</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Delta KPI Matrix Cards */}
          {deltas && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* Weight Delta */}
              <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-1">
                <div className="text-[11px] text-[var(--label-3)] font-bold flex items-center justify-between">
                  <span>تغییر وزن کل</span>
                  <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-md ${
                    deltas.dWeight < 0 ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                  }`}>
                    {deltas.dWeight > 0 ? `+${toPersianDigits(deltas.dWeight)}` : toPersianDigits(deltas.dWeight)}kg
                  </span>
                </div>
                <div className="text-sm sm:text-base font-black text-[var(--label)]">
                  {toPersianDigits(currentHistoryStats.weight)} <span className="text-xs text-[var(--label-3)] font-normal">از {toPersianDigits(activePastSnapshot.biometrics?.weightKg)}kg</span>
                </div>
              </div>

              {/* Body Fat Delta */}
              <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-1">
                <div className="text-[11px] text-[var(--label-3)] font-bold flex items-center justify-between">
                  <span>درصد چربی بدنی</span>
                  <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-md ${
                    deltas.dBfp < 0 ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  }`}>
                    {deltas.dBfp > 0 ? `+${toPersianDigits(deltas.dBfp)}` : toPersianDigits(deltas.dBfp)}%
                  </span>
                </div>
                <div className="text-sm sm:text-base font-black text-[var(--label)]">
                  {toPersianDigits(currentHistoryStats.bodyFatPct)}% <span className="text-xs text-[var(--label-3)] font-normal">از {toPersianDigits(activePastSnapshot.biometrics?.bodyFatPct)}%</span>
                </div>
              </div>

              {/* Muscle Mass Delta */}
              <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-1">
                <div className="text-[11px] text-[var(--label-3)] font-bold flex items-center justify-between">
                  <span>توده عضلانی (SMM)</span>
                  <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-md ${
                    deltas.dMuscle >= 0 ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  }`}>
                    {deltas.dMuscle > 0 ? `+${toPersianDigits(deltas.dMuscle)}` : toPersianDigits(deltas.dMuscle)}kg
                  </span>
                </div>
                <div className="text-sm sm:text-base font-black text-[var(--label)]">
                  {toPersianDigits(currentHistoryStats.muscleMassKg)}kg <span className="text-xs text-[var(--label-3)] font-normal">از {toPersianDigits(activePastSnapshot.biometrics?.muscleMassKg)}kg</span>
                </div>
              </div>

              {/* Volume Delta */}
              <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-1">
                <div className="text-[11px] text-[var(--label-3)] font-bold flex items-center justify-between">
                  <span>حجم تمرین هفتگی</span>
                  <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-md ${
                    deltas.dSets >= 0 ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400' : 'bg-zinc-500/15 text-zinc-500'
                  }`}>
                    {deltas.dSets > 0 ? `+${toPersianDigits(deltas.dSets)}` : toPersianDigits(deltas.dSets)} ست
                  </span>
                </div>
                <div className="text-sm sm:text-base font-black text-[var(--label)]">
                  {toPersianDigits(currentHistoryStats.totalSets)} ست <span className="text-xs text-[var(--label-3)] font-normal">از {toPersianDigits(activePastSnapshot.workout?.totalSets)} ست</span>
                </div>
              </div>
            </div>
          )}

          {/* Longitudinal AI Insights */}
          {longitudinalInsights.length > 0 && (
            <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-2.5">
              <div className="flex items-center gap-2">
                <Icon name="sparkles" size={16} className="text-amber-500" />
                <h4 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
                  بینش‌های تطبیقی پیشرفت زمانی مربی (Longitudinal Clinical Insights)
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {longitudinalInsights.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-2xl border text-xs space-y-1 ${
                      item.type === 'success'
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-800 dark:text-emerald-300'
                        : 'bg-indigo-500/10 border-indigo-500/25 text-indigo-800 dark:text-indigo-300'
                    }`}
                  >
                    <div className="font-black flex items-center gap-1.5">
                      <Icon name={item.icon} size={13} />
                      <span>{item.title}</span>
                    </div>
                    <p className="m-0 text-[11px] leading-relaxed opacity-90">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Side by side comparison: Current Month vs Past Snapshot */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {/* CURRENT MONTH */}
            <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border-2 border-indigo-500/30 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--sep)]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse" />
                  <span className="text-xs sm:text-sm font-black text-[var(--label)]">وضعیت و برنامه فعلی شاگرد (ماه جاری)</span>
                </div>
                <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold">
                  اکنون
                </span>
              </div>

              {/* Current Metrics */}
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
                  <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                    <Icon name="dumbbell" size={13} className="text-amber-500" />
                    <span>برنامه تمرین: {historyTrainee.split || 'اسپلیت جاری'}</span>
                  </div>
                  <div className="text-[11px] text-[var(--label-2)]">
                    {toPersianDigits(currentHistoryStats.daysCount)} روز در هفته • {toPersianDigits(currentHistoryStats.totalSets)} ست کاری هفتگی
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
                  <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                    <Icon name="apple" size={13} className="text-emerald-500" />
                    <span>رژیم تغذیه: {toPersianDigits(currentHistoryStats.calories)} kcal روزانه</span>
                  </div>
                  <div className="text-[11px] text-[var(--label-2)]">
                    پروتئین: {toPersianDigits(currentHistoryStats.protein)}g ({toPersianDigits(currentHistoryStats.proteinPerKg)}g/kg) • کربو: {toPersianDigits(currentHistoryStats.carbs)}g
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
                  <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                    <Icon name="bolt" size={13} className="text-purple-500" />
                    <span>مکمل‌ها: {toPersianDigits(currentHistoryStats.supplementsCount)} مکمل فعال</span>
                  </div>
                  <div className="text-[11px] text-[var(--label-2)]">
                    {currentHistoryStats.supplements.map(s => s.name).join('، ') || 'مکملی ثبت نشده'}
                  </div>
                </div>
              </div>
            </div>

            {/* PAST PERIOD */}
            <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[var(--sep)]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-400" />
                  <span className="text-xs sm:text-sm font-black text-[var(--label)]">
                    دوره گذشته: {activePastSnapshot.label}
                  </span>
                </div>
                <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--label-3)] font-bold">
                  {activePastSnapshot.jalaliDate}
                </span>
              </div>

              {/* Past Metrics */}
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
                  <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                    <Icon name="dumbbell" size={13} className="text-amber-500" />
                    <span>برنامه تمرین: {activePastSnapshot.workout?.split}</span>
                  </div>
                  <div className="text-[11px] text-[var(--label-2)]">
                    {toPersianDigits(activePastSnapshot.workout?.daysCount)} روز در هفته • {toPersianDigits(activePastSnapshot.workout?.totalSets)} ست کاری
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
                  <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                    <Icon name="apple" size={13} className="text-emerald-500" />
                    <span>رژیم تغذیه: {toPersianDigits(activePastSnapshot.nutrition?.calories)} kcal روزانه</span>
                  </div>
                  <div className="text-[11px] text-[var(--label-2)]">
                    پروتئین: {toPersianDigits(activePastSnapshot.nutrition?.protein)}g • کربو: {toPersianDigits(activePastSnapshot.nutrition?.carbs)}g
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[var(--surface-2)]/60 space-y-1.5">
                  <div className="text-[11px] font-black text-[var(--label)] flex items-center gap-1.5">
                    <Icon name="bolt" size={13} className="text-purple-500" />
                    <span>مکمل‌ها: {toPersianDigits((activePastSnapshot.supplements || []).length)} مکمل</span>
                  </div>
                  <div className="text-[11px] text-[var(--label-2)]">
                    {(activePastSnapshot.supplements || []).map(s => s.name).join('، ') || 'مکملی ثبت نشده بود'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
