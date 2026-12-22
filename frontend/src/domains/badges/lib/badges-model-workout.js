import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { bestWeightFor } from '../../workout/lib/history/history.js'

// -----------------------------------------------------------------------------
// Workout PR & Strength Record Badges
// -----------------------------------------------------------------------------
export function evaluateWorkoutPrBadges(S) {
  const workouts = S?.workouts || []
  const totalWorkouts = workouts.length

  // Total PR counts across exercises
  const exWeights = S?.exWeights || {}
  const exercisesWithWeight = Object.keys(exWeights).length

  // Core Big 3 lifts checks
  const squatWeight = Number(bestWeightFor(S, 'barbell-squat') || bestWeightFor(S, 'squat') || 0)
  const benchWeight = Number(bestWeightFor(S, 'barbell-bench-press') || bestWeightFor(S, 'bench-press') || 0)
  const deadliftWeight = Number(bestWeightFor(S, 'barbell-deadlift') || bestWeightFor(S, 'deadlift') || 0)

  // Lifetime volume roughly calculated
  const totalTonnageKg = workouts.reduce((sum, w) => sum + (Number(w.vol) || 0), 0)
  const totalTonnageTons = Math.round(totalTonnageKg / 1000)

  const milestoneBadges = [
    {
      id: 'pr_first_recorded',
      title: 'اولین رکورد شخصی (PR)',
      requirement: 'ثبت نخستین وزنه بیشینه در تمرین',
      detail: 'آغاز نقطه مبنای اضافه بار تدریجی (Progressive Overload).',
      icon: 'medal',
      color: '#F97316',
      progress: totalWorkouts > 0 ? 1 : 0,
      earned: totalWorkouts > 0,
      earnedAt: totalWorkouts > 0 ? 'کسب شد' : null,
    },
    {
      id: 'pr_10_exercises',
      title: 'کلوب ۱۰ حرکت رکورددار',
      requirement: 'ثبت رکورد در ۱۰ تمرین مختلف',
      detail: 'توسعه همه‌جانبه زنجیره‌های حرکتی قدامی و خلفی بدن.',
      icon: 'dumbbell',
      color: '#0284C7',
      progress: Math.min(1, exercisesWithWeight / 10),
      earned: exercisesWithWeight >= 10,
      earnedAt: exercisesWithWeight >= 10 ? `${toPersianDigits(exercisesWithWeight)} حرکت` : null,
      currentValue: exercisesWithWeight,
      targetValue: 10,
      unit: 'حرکت',
    },
    {
      id: 'tonnage_10_tons',
      title: 'کلوب ۱۰ تن جابجایی',
      requirement: 'جابجایی ۱۰ تن بار تمرینی در سوابق',
      detail: 'انباشت حجم مکانیکی لازم برای تقویت لیگامان‌ها و چگالی استخوان.',
      icon: 'flame',
      color: '#8B5CF6',
      progress: Math.min(1, totalTonnageTons / 10),
      earned: totalTonnageTons >= 10,
      earnedAt: totalTonnageTons >= 10 ? `${toPersianDigits(totalTonnageTons)} تن` : null,
      currentValue: totalTonnageTons,
      targetValue: 10,
      unit: 'تن',
    },
    {
      id: 'pr_5_exercises',
      title: 'تنوع قدرتی (۵ حرکت)',
      requirement: 'ثبت رکورد وزنه در ۵ حرکت تمرینی مختلف',
      detail: 'ایجاد تعادل اولیه در الگوهای حرکتی کششی و فشاری بالا و پایین‌تنه.',
      icon: 'target',
      color: '#10B981',
      progress: Math.min(1, exercisesWithWeight / 5),
      earned: exercisesWithWeight >= 5,
      earnedAt: exercisesWithWeight >= 5 ? `${toPersianDigits(exercisesWithWeight)} حرکت` : null,
      currentValue: exercisesWithWeight,
      targetValue: 5,
      unit: 'حرکت',
    },
    {
      id: 'tonnage_25_tons',
      title: 'ماشین تناژ (۲۵ تن جابجایی)',
      requirement: 'جابجایی ۲۵ تن بار تمرینی در سوابق',
      detail: 'سازگاری فیبرهای تند-انقباض و تقویت چشمگیر چگالی استخوان‌ها.',
      icon: 'chartLine',
      color: '#06B6D4',
      progress: Math.min(1, totalTonnageTons / 25),
      earned: totalTonnageTons >= 25,
      earnedAt: totalTonnageTons >= 25 ? `${toPersianDigits(totalTonnageTons)} تن` : null,
      currentValue: totalTonnageTons,
      targetValue: 25,
      unit: 'تن',
    },
    {
      id: 'workouts_total_25',
      title: 'تعهد باشگاهی (۲۵ جلسه تمرین)',
      requirement: 'ثبت و تکمیل ۲۵ جلسه تمرین در تاریخچه',
      detail: 'تبدیل نظم و اراده تمرینی به هویت پایدار یک ورزشکار متعهد.',
      icon: 'shield',
      color: '#EC4899',
      progress: Math.min(1, totalWorkouts / 25),
      earned: totalWorkouts >= 25,
      earnedAt: totalWorkouts >= 25 ? `${toPersianDigits(totalWorkouts)} جلسه` : null,
      currentValue: totalWorkouts,
      targetValue: 25,
      unit: 'جلسه',
    },
  ]

  const eliteBadges = [
    {
      id: 'club_bench_100',
      title: 'کلوب ۱۰۰ کیلو پرس سینه',
      requirement: 'رسیدن به رکورد ۱۰۰ کیلو پرس سینه',
      detail: 'نقطه عطف قدرت پرسینگ بالاتنه و ثبات مفاصل شانه و کتف.',
      icon: 'crown',
      color: '#EAB308',
      progress: Math.min(1, benchWeight / 100),
      earned: benchWeight >= 100,
      earnedAt: benchWeight >= 100 ? `${toPersianDigits(benchWeight)} kg` : null,
      currentValue: benchWeight,
      targetValue: 100,
      unit: 'kg',
    },
    {
      id: 'club_squat_140',
      title: 'کلوب ۱۴۰ کیلو اسکوات',
      requirement: 'رسیدن به رکورد ۱۴۰ کیلو اسکوات',
      detail: 'اوج توان تولید نیرو در عضلات چهارسر ران، سرینی و میان‌تنه.',
      icon: 'trophy',
      color: '#10B981',
      progress: Math.min(1, squatWeight / 140),
      earned: squatWeight >= 140,
      earnedAt: squatWeight >= 140 ? `${toPersianDigits(squatWeight)} kg` : null,
      currentValue: squatWeight,
      targetValue: 140,
      unit: 'kg',
    },
    {
      id: 'tonnage_50_tons',
      title: 'غول تناژ (۵۰ تن جابجایی)',
      requirement: '۵۰ تن تناژ کل تمرینات در کارنامه',
      detail: 'وفاداری خارق‌العاده به تمرین سنگین و ساخت فیزیک بدنی مستحکم.',
      icon: 'sparkles',
      color: '#EC4899',
      progress: Math.min(1, totalTonnageTons / 50),
      earned: totalTonnageTons >= 50,
      earnedAt: totalTonnageTons >= 50 ? `${toPersianDigits(totalTonnageTons)} تن` : null,
      currentValue: totalTonnageTons,
      targetValue: 50,
      unit: 'تن',
    },
    {
      id: 'club_deadlift_160',
      title: 'کلوب ۱۶۰ کیلو ددلیفت',
      requirement: 'رسیدن به رکورد ۱۶۰ کیلو ددلیفت',
      detail: 'نقطه کمال قدرت زنجیره خلفی بدن شامل همسترینگ، باسن و فیله‌های کمری.',
      icon: 'bolt',
      color: '#F97316',
      progress: Math.min(1, deadliftWeight / 160),
      earned: deadliftWeight >= 160,
      earnedAt: deadliftWeight >= 160 ? `${toPersianDigits(deadliftWeight)} kg` : null,
      currentValue: deadliftWeight,
      targetValue: 160,
      unit: 'kg',
    },
    {
      id: 'club_big3_350',
      title: 'کلوب ۳۵۰ کیلو سه‌گانه قدرت',
      requirement: 'مجموع رکورد اسکوات، پرس و ددلیفت به ۳۵۰ کیلو',
      detail: 'ورود به جمع نخبگان قدرتی با توازن کامل توان در حرکات بنیادین.',
      icon: 'medal',
      color: '#8B5CF6',
      progress: Math.min(1, (benchWeight + squatWeight + deadliftWeight) / 350),
      earned: (benchWeight + squatWeight + deadliftWeight) >= 350,
      earnedAt: (benchWeight + squatWeight + deadliftWeight) >= 350 ? `${toPersianDigits(benchWeight + squatWeight + deadliftWeight)} kg` : null,
      currentValue: benchWeight + squatWeight + deadliftWeight,
      targetValue: 350,
      unit: 'kg',
    },
    {
      id: 'tonnage_100_tons',
      title: 'افسانه صد تنی (۱۰۰ تن تناژ)',
      requirement: 'جابجایی ۱۰۰ تن بار کل در کارنامه تمرینی',
      detail: 'ورود به تالار افتخار تناژ با اراده پولادین و پایبندی تمام‌عیار به پولاد سرد.',
      icon: 'crown',
      color: '#F43F5E',
      progress: Math.min(1, totalTonnageTons / 100),
      earned: totalTonnageTons >= 100,
      earnedAt: totalTonnageTons >= 100 ? `${toPersianDigits(totalTonnageTons)} تن` : null,
      currentValue: totalTonnageTons,
      targetValue: 100,
      unit: 'تن',
    },
  ]

  return [
    { label: 'نقاط عطف رکورد', badges: milestoneBadges },
    { label: 'کلوب‌های پولادین', badges: eliteBadges },
  ]
}

/**
 * Long-term lifetime consistency awards (sets, sessions, training hours).
 */
export function evaluateLifetimeAwards(S) {
  const workouts = S?.workouts || []
  const totalWorkouts = workouts.length
  const totalSets = workouts.reduce(
    (sum, w) => sum + (w.entries || []).reduce((es, e) => es + (e.sets || []).filter(s => s.done).length, 0),
    0,
  )
  const totalHours = Math.floor(workouts.reduce((sum, w) => sum + (Number(w.dur) || 0), 0) / 3600)

  return [
    {
      id: 'sets_total_1000',
      title: 'هزار ست پولادین',
      requirement: 'تکمیل ۱۰۰۰ ست تمرینی در کارنامه',
      detail: 'هزار ست متعهدانه؛ پایه و اساس استقامت عضلانی و مهارت حرکتی.',
      icon: 'flame',
      color: '#F59E0B',
      progress: Math.min(1, totalSets / 1000),
      earned: totalSets >= 1000,
      earnedAt: totalSets >= 1000 ? `${toPersianDigits(totalSets)} ست` : null,
      currentValue: totalSets,
      targetValue: 1000,
      unit: 'ست',
    },
    {
      id: 'workouts_total_100',
      title: 'صد جلسه تمرین',
      requirement: 'تکمیل ۱۰۰ جلسه تمرین ثبت‌شده',
      detail: 'ثبات سه‌رقمی؛ ورزش به بخشی جدایی‌ناپذیر از سبک زندگی شما تبدیل شده است.',
      icon: 'trophy',
      color: '#10B981',
      progress: Math.min(1, totalWorkouts / 100),
      earned: totalWorkouts >= 100,
      earnedAt: totalWorkouts >= 100 ? `${toPersianDigits(totalWorkouts)} جلسه` : null,
      currentValue: totalWorkouts,
      targetValue: 100,
      unit: 'جلسه',
    },
    {
      id: 'hours_total_100',
      title: 'صد ساعت باشگاه',
      requirement: 'ثبت ۱۰۰ ساعت زمان خالص تمرین',
      detail: 'صد ساعت سرمایه‌گذاری مستقیم روی قدرت، سلامت قلب و متابولیسم.',
      icon: 'clock',
      color: '#0EA5E9',
      progress: Math.min(1, totalHours / 100),
      earned: totalHours >= 100,
      earnedAt: totalHours >= 100 ? `${toPersianDigits(totalHours)} ساعت` : null,
      currentValue: totalHours,
      targetValue: 100,
      unit: 'ساعت',
    },
    {
      id: 'workouts_total_365',
      title: 'قهرمان ۳۶۵ روزه',
      requirement: 'تکمیل ۳۶۵ جلسه تمرین در تاریخچه',
      detail: 'یک سال کاملِ تمرین؛ نشانِ نهایی تعهد و استمرار ورزشی.',
      icon: 'crown',
      color: '#EAB308',
      progress: Math.min(1, totalWorkouts / 365),
      earned: totalWorkouts >= 365,
      earnedAt: totalWorkouts >= 365 ? `${toPersianDigits(totalWorkouts)} جلسه` : null,
      currentValue: totalWorkouts,
      targetValue: 365,
      unit: 'جلسه',
    },
  ]
}
