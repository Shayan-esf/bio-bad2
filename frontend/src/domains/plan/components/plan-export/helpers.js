import { estimateRoutineBurn } from '@domains/workout/lib/mets-burn.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { WEEKDAY_NAMES } from './constants.js'

export const DENSITY_CONFIG = {
  compact: {
    padding: '',
    fontSize: 'text-[10px]',
    titleSize: 'text-sm sm:text-base',
    tableCellPadding: 'py-1 px-2',
    gap: 'space-y-3.5',
  },
  standard: {
    padding: '',
    fontSize: 'text-[11px]',
    titleSize: 'text-base sm:text-lg',
    tableCellPadding: 'py-2 px-3',
    gap: 'space-y-5',
  },
  spacious: {
    padding: '',
    fontSize: 'text-xs',
    titleSize: 'text-lg sm:text-xl',
    tableCellPadding: 'py-2.5 px-3.5',
    gap: 'space-y-6',
  },
}

export function normalizeSupplements(supplements, nutrition, dietPlan) {
  if (Array.isArray(supplements) && supplements.length > 0) return supplements
  if (nutrition?.supplements?.length > 0) return nutrition.supplements
  if (nutrition?.prescribedSupplements?.length > 0) return nutrition.prescribedSupplements
  if (dietPlan?.supplements?.length > 0) return dietPlan.supplements
  return []
}

export function normalizeRoutines(routines, selectedTrainee) {
  if (Array.isArray(routines) && routines.length > 0) return routines
  if (selectedTrainee?.planDays?.length > 0) return selectedTrainee.planDays
  return []
}

export function computeWeeklyEnergySummary(effectiveRoutines, targetPerson, nutrition, dietPlan) {
  if (!effectiveRoutines.length) return null
  const profile = {
    weightKg: targetPerson?.weightKg ?? targetPerson?.weight ?? null,
    heightCm: targetPerson?.heightCm ?? targetPerson?.height ?? null,
    age: targetPerson?.age ?? null,
    sex: targetPerson?.gender ?? targetPerson?.sex ?? null,
  }
  let weeklyGrossKcal = 0
  let weeklyNetActiveKcal = 0
  let totalMinutes = 0
  let weightedMet = 0
  const perRoutine = {}

  effectiveRoutines.forEach((routine, idx) => {
    const ex = routine?.exercises || routine?.ex || []
    if (!ex.length) return
    const burn = estimateRoutineBurn({ ...routine, ex }, { calories: { profile } })
    if (!burn) return
    weeklyGrossKcal += burn.grossKcal
    weeklyNetActiveKcal += burn.netActiveKcal
    totalMinutes += burn.estimatedMinutes || burn.durationMin
    weightedMet += burn.effectiveAvgMet * (burn.estimatedMinutes || burn.durationMin)
    perRoutine[idx] = {
      grossKcal: burn.grossKcal,
      netActiveKcal: burn.netActiveKcal,
      avgMet: burn.effectiveAvgMet,
      minutes: burn.estimatedMinutes || Math.round(burn.durationMin),
    }
  })

  if (weeklyGrossKcal <= 0) return null
  const avgMet = totalMinutes > 0 ? Number((weightedMet / totalMinutes).toFixed(2)) : 0
  const dietTargetKcal = Number(nutrition?.targetCalories || dietPlan?.targetKcal || 0) || null
  return {
    weeklyGrossKcal: Math.round(weeklyGrossKcal),
    weeklyNetActiveKcal: Math.round(weeklyNetActiveKcal),
    dailyActiveAvg: Math.round(weeklyNetActiveKcal / 7),
    totalMinutes: Math.round(totalMinutes),
    avgMet,
    dietTargetKcal,
    perRoutine,
  }
}

export function computeMuscleVolumeSummary(effectiveRoutines) {
  const counts = {
    سینه: 0,
    زیربغل_و_پشت: 0,
    سرشانه: 0,
    چهارسر_ران: 0,
    همسترینگ_و_باسن: 0,
    بازوها: 0,
    شکم_و_مرکزی: 0,
    ساق_پا: 0,
  }

  effectiveRoutines.forEach(r => {
    const list = r.exercises || r.ex || []
    list.forEach(e => {
      const sets = Number(e.sets) || 3
      const name = (e.name || '').toLowerCase()
      const sec = (e.secondaryMuscle || e.bp || '').toLowerCase()

      if (name.includes('سینه') || sec.includes('chest')) counts.سینه += sets
      else if (name.includes('زیربغل') || name.includes('لت') || sec.includes('back')) counts.زیربغل_و_پشت += sets
      else if (name.includes('سرشانه') || name.includes('نشر') || sec.includes('deltoids')) counts.سرشانه += sets
      else if (name.includes('اسکوات') || name.includes('جلو ران') || sec.includes('quad')) counts.چهارسر_ران += sets
      else if (name.includes('ددلیفت') || name.includes('پشت ران') || sec.includes('hamstring') || sec.includes('glute')) counts.همسترینگ_و_باسن += sets
      else if (name.includes('جلو بازو') || name.includes('پشت بازو') || sec.includes('biceps') || sec.includes('triceps')) counts.بازوها += sets
      else if (name.includes('شکم') || name.includes('پلانک') || sec.includes('abs') || sec.includes('core')) counts.شکم_و_مرکزی += sets
      else if (name.includes('ساق') || sec.includes('calves')) counts.ساق_پا += sets
      else counts.سینه += Math.round(sets / 2)
    })
  })

  return Object.entries(counts).filter(([, sets]) => sets > 0)
}

export function normalizeWeeklyDays(dietPlan, nutrition) {
  if (dietPlan?.weeklyDays && typeof dietPlan.weeklyDays === 'object') {
    return Object.entries(dietPlan.weeklyDays).map(([idx, day]) => ({
      dayIndex: Number(idx),
      dayName: day.dayName || WEEKDAY_NAMES[Number(idx)] || `روز ${toPersianDigits(Number(idx) + 1)}`,
      targetKcal: day.targetKcal || day.targetCalories || 2000,
      proteinGrams: day.proteinGrams || 140,
      carbsGrams: day.carbsGrams || 220,
      fatGrams: day.fatGrams || day.fatsGrams || 55,
      isRestDay: Boolean(day.isRestDay),
      meals: day.meals || {},
      notes: day.notes || '',
    }))
  }
  if (dietPlan?.meals || nutrition?.meals) {
    const singleMeals = dietPlan?.meals || nutrition?.meals || {}
    return [{
      dayIndex: 0,
      dayName: 'برنامه غذایی روزانه',
      targetKcal: nutrition?.targetCalories || 2200,
      proteinGrams: nutrition?.proteinGrams || 150,
      carbsGrams: nutrition?.carbsGrams || 240,
      fatGrams: nutrition?.fatsGrams || 60,
      isRestDay: false,
      meals: singleMeals,
      notes: '',
    }]
  }
  return []
}

export function buildPlanShareText({
  docGymName,
  docCoachName,
  targetPerson,
  todayJalali,
  docCode,
  includeWorkouts,
  effectiveRoutines,
  includeDiet,
  nutrition,
  normalizedWeeklyDays,
  includeSupplements,
  effectiveSupplements,
}) {
  let text = `برنامه رسمی ورزشی و تغذیه BioPod\n`
  text += `باشگاه: ${docGymName}\n`
  text += `مربی / صادرکننده: ${docCoachName}\n`
  text += `ورزشکار: ${targetPerson?.name || 'ورزشکار'}\n`
  text += `تاریخ صدور: ${todayJalali}\n`
  text += `کد پرونده: ${docCode}\n\n`

  if (includeWorkouts && effectiveRoutines.length > 0) {
    text += `──────── تمرینات ورزشی ────────\n`
    effectiveRoutines.forEach((r, idx) => {
      text += `\n${toPersianDigits(idx + 1)}. ${r.name || `جلسه ${toPersianDigits(idx + 1)}`}:\n`
      const exList = r.exercises || r.ex || []
      exList.forEach((e, eIdx) => {
        const ss = e.supersetGroup || e.sg ? ` [سوپرست ${e.supersetGroup || e.sg}]` : ''
        text += `  ${toPersianDigits(eIdx + 1)}) ${e.name}${ss} | ${toPersianDigits(e.sets || 3)} ست × ${toPersianDigits(e.reps || 10)} تکرار | استراحت: ${toPersianDigits(e.restSec || 60)} ثانیه | RPE: ${toPersianDigits(e.rpe || 8)}\n`
      })
    })
  }

  if (includeDiet && (nutrition || normalizedWeeklyDays.length > 0)) {
    text += `\n──────── اهداف تغذیه ────────\n`
    const cal = nutrition?.targetCalories || normalizedWeeklyDays[0]?.targetKcal || 2200
    const prot = nutrition?.proteinGrams || normalizedWeeklyDays[0]?.proteinGrams || 150
    const carb = nutrition?.carbsGrams || normalizedWeeklyDays[0]?.carbsGrams || 240
    const fat = nutrition?.fatsGrams || normalizedWeeklyDays[0]?.fatGrams || 60
    text += `کالری کل: ${toPersianDigits(cal)} kcal\n`
    text += `پروتئین: ${toPersianDigits(prot)}g | کربوهیدرات: ${toPersianDigits(carb)}g | چربی: ${toPersianDigits(fat)}g\n`
  }

  if (includeSupplements && effectiveSupplements.length > 0) {
    text += `\n──────── پروتکل مکمل‌ها ────────\n`
    effectiveSupplements.forEach((s, sIdx) => {
      text += `  ${toPersianDigits(sIdx + 1)}) ${s.name} (${s.dosage || s.dose || 'استاندارد'}) - ${s.timing || ''} - ${s.method || ''}\n`
    })
  }

  text += `\nیادداشت: گرم‌کردن پیش از تمرین و کنترل فاز منفی ضروری است.`
  return text
}
