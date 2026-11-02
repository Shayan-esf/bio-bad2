import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/**
 * Normalized Steps & Mobility badge evaluator.
 * Evaluates real telemetry: todaySteps, goalSteps, hoursData, cadenceData, records, and streak.
 * Returns standard scopes array expected by AchievementBadgesCard:
 * [{ label: 'امروز', badges: [...] }, { label: 'این ماه', badges: [...] }]
 */
export function evaluateStepsBadges({
  todaySteps = 0,
  goalSteps = 10000,
  hoursData = [],
  cadenceData = [],
  records = [],
  streak = 0,
} = {}) {
  const steps = Number(todaySteps) || 0
  const target = Number(goalSteps) || 10000
  const hours = Array.isArray(hoursData) ? hoursData : []
  const cadence = Array.isArray(cadenceData) ? cadenceData : []
  const recs = Array.isArray(records) ? records : []

  // 1. Morning steps (before 8 AM)
  const morningSteps = hours
    .filter(h => h.hour < 8)
    .reduce((sum, h) => sum + (Number(h.steps) || 0), 0)
  const earlyBirdEarned = morningSteps >= 500

  // 2. Post-lunch steps (12:00 to 15:00)
  const lunchSteps = hours
    .filter(h => h.hour >= 12 && h.hour < 15)
    .reduce((sum, h) => sum + (Number(h.steps) || 0), 0)
  const lunchEarned = lunchSteps >= 400

  // 3. Brisk pace (Cadence >= 100 SPM)
  const maxSpm = cadence.length ? Math.max(...cadence) : 0
  const briskEarned = maxSpm >= 100

  // 4. Unbroken daytime activity (at least 6 hours with steps >= 120 between 09:00 and 20:00)
  const activeDayHours = hours.filter(
    h => h.hour >= 9 && h.hour < 20 && (Number(h.steps) || 0) >= 120
  ).length
  const unbrokenEarned = activeDayHours >= 6

  // 5. Daily Goal Met
  const goalEarned = steps >= target

  // 6. Beyond 120%
  const beyondTarget = Math.round(target * 1.2)
  const beyondEarned = steps >= beyondTarget

  // ---------------------------------------------------------------------------
  // Scope 1: Daily Badges (امروز)
  // ---------------------------------------------------------------------------
  const dailyBadges = [
    {
      id: 'steps_early_bird',
      title: 'سحرخیز',
      requirement: '۵۰۰ قدم پیش از ساعت ۸ صبح',
      detail: 'پیاده‌روی سبک در ساعت اول پس از بیداری، ساعت بیولوژیک مغز را با نور صبح تنظیم و از افت انرژی بعدازظهر جلوگیری می‌کند.',
      icon: 'sun',
      color: '#E8A400',
      progress: Math.min(1, morningSteps / 500),
      earned: earlyBirdEarned,
      earnedAt: earlyBirdEarned ? `${toPersianDigits(morningSteps)} قدم` : null,
      currentValue: morningSteps,
      targetValue: 500,
      unit: 'قدم',
    },
    {
      id: 'steps_after_lunch',
      title: 'ناهارگرد',
      requirement: '۴۰۰ قدم پیاده‌روی تا یک ساعت پس از ناهار',
      detail: '۱۰ دقیقه راه رفتن آرام پس از وعده غذایی با انقباض عضلات بزرگ پا، قند خون بعد از غذا را بدون ترشح انسولین مازاد جذب می‌کند.',
      icon: 'meal',
      color: '#41B0F1',
      progress: Math.min(1, lunchSteps / 400),
      earned: lunchEarned,
      earnedAt: lunchEarned ? `${toPersianDigits(lunchSteps)} قدم` : null,
      currentValue: lunchSteps,
      targetValue: 400,
      unit: 'قدم',
    },
    {
      id: 'steps_brisk',
      title: 'تندرو',
      requirement: 'رسیدن به آهنگ بالای ۱۰۰ قدم در دقیقه (SPM)',
      detail: 'ریتم بالای ۱۰۰ گام بر دقیقه، بدن را وارد زون ۲ هوازی کرده و اکسیداسیون چربی و سلامت میتوکندری‌ها را تقویت می‌نماید.',
      icon: 'bolt',
      color: '#23A26D',
      progress: Math.min(1, maxSpm / 100),
      earned: briskEarned,
      earnedAt: briskEarned ? `${toPersianDigits(maxSpm)} SPM` : null,
      currentValue: maxSpm,
      targetValue: 100,
      unit: 'SPM',
    },
    {
      id: 'steps_unbroken',
      title: 'بی‌وقفه',
      requirement: 'تحرک در دست‌کم ۶ ساعت مختلف از روز',
      detail: 'شکستن نشستن‌های طولانی و مقطعی کردن تحرک، سفتی شریانی و مقاومت به انسولین را خنثی می‌سازد.',
      icon: 'repeat',
      color: '#12A594',
      progress: Math.min(1, activeDayHours / 6),
      earned: unbrokenEarned,
      earnedAt: unbrokenEarned ? `${toPersianDigits(activeDayHours)} ساعت فعال` : null,
      currentValue: activeDayHours,
      targetValue: 6,
      unit: 'ساعت',
    },
    {
      id: 'steps_goal',
      title: 'هدف‌زن',
      requirement: `دستیابی به ۱۰۰٪ هدف روزانه (${toPersianDigits(target)} قدم)`,
      detail: 'رسیدن منظم به حدنصاب گام‌های روزانه، انطباق‌پذیری قلبی-عروقی و پایداری عادت تحرک را پایه‌ریزی می‌کند.',
      icon: 'trophy',
      color: '#8B5BE8',
      progress: target > 0 ? Math.min(1, steps / target) : 0,
      earned: goalEarned,
      earnedAt: goalEarned ? 'محقق شد' : null,
      currentValue: steps,
      targetValue: target,
      unit: 'قدم',
    },
    {
      id: 'steps_beyond',
      title: 'فراتر',
      requirement: `دستیابی به ۱۲۰٪ هدف روزانه (${toPersianDigits(beyondTarget)} قدم)`,
      detail: 'فراتر رفتن از حدنصاب استاندارد، استقامت پایه و ظرفیت مویرگ‌سازی عضلانی را به بالاترین سطح می‌رساند.',
      icon: 'flame',
      color: '#F43F5E',
      progress: beyondTarget > 0 ? Math.min(1, steps / beyondTarget) : 0,
      earned: beyondEarned,
      earnedAt: beyondEarned ? 'ثبت رکورد عالی' : null,
      currentValue: steps,
      targetValue: beyondTarget,
      unit: 'قدم',
    },
  ]

  // ---------------------------------------------------------------------------
  // Scope 2: Monthly Milestones (این ماه)
  // ---------------------------------------------------------------------------
  const totalMonthKm = recs.reduce((sum, r) => {
    if (r.distanceMeters != null) return sum + r.distanceMeters / 1000
    return sum + (Number(r.steps) || 0) * 0.00075
  }, (steps * 0.00075))
  const roundedKm = Math.round(totalMonthKm * 10) / 10

  const daysMetTarget = recs.filter(r => (Number(r.steps) || 0) >= target).length + (goalEarned ? 1 : 0)

  const peakHistoricalSteps = Math.max(
    steps,
    ...recs.map(r => Number(r.steps) || 0)
  )

  const monthlyBadges = [
    {
      id: 'steps_streak_7',
      title: 'هفته طلایی',
      requirement: '۷ روز متوالی دستیابی به هدف گام روزانه',
      detail: 'تثبیت عادت هفتگی تحرک، مقاومت انسولینی را به کمترین میزان در طول ماه می‌رساند.',
      icon: 'crown',
      color: '#E8A400',
      progress: Math.min(1, streak / 7),
      earned: streak >= 7,
      earnedAt: streak >= 7 ? `${toPersianDigits(streak)} روز پیاپی` : null,
      currentValue: streak,
      targetValue: 7,
      unit: 'روز',
    },
    {
      id: 'steps_month_100k',
      title: '۱۰۰ کیلومتر ماهانه',
      requirement: 'طی کردن ۱۰۰ کیلومتر مسافت در ماه جاری',
      detail: 'پیمایش مداوم ۱۰۰ کیلومتر در ماه، سیستم انتقال اکسیژن ریوی و استقامت قلبی را دگرگون می‌کند.',
      icon: 'route',
      color: '#41B0F1',
      progress: Math.min(1, roundedKm / 100),
      earned: roundedKm >= 100,
      earnedAt: roundedKm >= 100 ? `${toPersianDigits(roundedKm)} کیلومتر` : null,
      currentValue: roundedKm,
      targetValue: 100,
      unit: 'کیلومتر',
    },
    {
      id: 'steps_active_20_days',
      title: '۲۰ روز فعال',
      requirement: 'دستیابی به هدف گام در دست‌کم ۲۰ روز از ماه',
      detail: 'انضباط بیست‌روزه شاخص‌های گلایسمیک و فشار خون استراحتی را در وضعیت ایده‌آل تثبیت می‌کند.',
      icon: 'shield',
      color: '#23A26D',
      progress: Math.min(1, daysMetTarget / 20),
      earned: daysMetTarget >= 20,
      earnedAt: daysMetTarget >= 20 ? `${toPersianDigits(daysMetTarget)} روز` : null,
      currentValue: daysMetTarget,
      targetValue: 20,
      unit: 'روز',
    },
    {
      id: 'steps_peak_record',
      title: 'رکوردشکن',
      requirement: 'ثبت بیش از ۱۵٬۰۰۰ قدم در یک روز ماه',
      detail: 'شکستن حدنصاب ۱۵ هزار قدم توان بازسازی مویرگی و بازده میتوکندری را به اوج می‌رساند.',
      icon: 'sparkles',
      color: '#8B5BE8',
      progress: Math.min(1, peakHistoricalSteps / 15000),
      earned: peakHistoricalSteps >= 15000,
      earnedAt: peakHistoricalSteps >= 15000 ? `${toPersianDigits(peakHistoricalSteps)} قدم` : null,
      currentValue: peakHistoricalSteps,
      targetValue: 15000,
      unit: 'قدم',
    },
  ]

  return [
    { label: 'امروز', badges: dailyBadges },
    { label: 'این ماه', badges: monthlyBadges },
  ]
}
