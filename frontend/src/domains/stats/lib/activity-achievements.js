import { t } from '@shared/lib/i18n/i18n-core.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { buildWidgetAchievement } from '@shared/ui/stat-widgets/widget-tiers.js'

// Stage thresholds for the activity metrics. The numbers follow the physiology the insight copy
// already cites: 10 sessions locks the habit in, 12-16 a month is the anabolic sweet spot.
export const ACTIVITY_LADDERS = {
  total: {
    unitFa: 'جلسه',
    unitEn: 'sessions',
    stages: [
      { id: 'total-iron', tier: 'iron', min: 0, epithetFa: 'پایه‌ریزی عادت', epithetEn: 'Habit foundation' },
      { id: 'total-bronze', tier: 'bronze', min: 10, epithetFa: 'سازگاری عصبی-عضلانی', epithetEn: 'Neuromuscular adaptation' },
      { id: 'total-silver', tier: 'silver', min: 30, epithetFa: 'انباشت حجم تمرین', epithetEn: 'Volume accumulation' },
      { id: 'total-gold', tier: 'gold', min: 60, epithetFa: 'بلوغ تمرینی', epithetEn: 'Training maturity' },
      { id: 'total-diamond', tier: 'diamond', min: 120, epithetFa: 'سابقه ماندگار', epithetEn: 'Lasting track record' },
    ],
  },
  month: {
    unitFa: 'جلسه',
    unitEn: 'sessions',
    stages: [
      { id: 'month-iron', tier: 'iron', min: 0, epithetFa: 'راه‌اندازی ماه', epithetEn: 'Month ramp-up' },
      { id: 'month-bronze', tier: 'bronze', min: 4, epithetFa: 'ریتم پایه', epithetEn: 'Baseline rhythm' },
      { id: 'month-silver', tier: 'silver', min: 8, epithetFa: 'ریتم پایدار', epithetEn: 'Steady rhythm' },
      { id: 'month-gold', tier: 'gold', min: 12, epithetFa: 'شتاب طلایی', epithetEn: 'Golden momentum' },
      { id: 'month-diamond', tier: 'diamond', min: 16, epithetFa: 'چگالی الماسی', epithetEn: 'Diamond density' },
    ],
  },
  adherence: {
    unitFa: 'درصد وفاداری',
    unitEn: '% adherence',
    stages: [
      { id: 'adh-iron', tier: 'iron', min: 0, epithetFa: 'تنظیم واقع‌بینانه روزها', epithetEn: 'Realistic day tuning' },
      { id: 'adh-bronze', tier: 'bronze', min: 40, epithetFa: 'انضباط در حال شکل‌گیری', epithetEn: 'Discipline forming' },
      { id: 'adh-silver', tier: 'silver', min: 60, epithetFa: 'وفاداری قابل اتکا', epithetEn: 'Reliable adherence' },
      { id: 'adh-gold', tier: 'gold', min: 80, epithetFa: 'انضباط آهنین', epithetEn: 'Iron discipline' },
      { id: 'adh-diamond', tier: 'diamond', min: 95, epithetFa: 'وفاداری بی‌نقص', epithetEn: 'Flawless adherence' },
    ],
  },
  weight: {
    unitFa: 'امتیاز',
    unitEn: 'points',
    stages: [
      { id: 'weight-iron', tier: 'iron', min: 0, epithetFa: 'بدون توزین در ۳۰ روز', epithetEn: 'No weigh-ins in 30 days' },
      { id: 'weight-bronze', tier: 'bronze', min: 40, epithetFa: 'نوسان خارج از باند', epithetEn: 'Out-of-band swing' },
      { id: 'weight-silver', tier: 'silver', min: 55, epithetFa: 'تثبیت وزن', epithetEn: 'Weight stability' },
      { id: 'weight-gold', tier: 'gold', min: 75, epithetFa: 'روند پرشتاب', epithetEn: 'Fast trend' },
      { id: 'weight-diamond', tier: 'diamond', min: 95, epithetFa: 'باند بهینه ترکیب بدنی', epithetEn: 'Optimal recomposition band' },
    ],
  },
}

/**
 * A 30-day delta is not a score by itself: losing 4 kg fast is worse than losing 1 kg steadily.
 * This rates the trend against the 0.5-1.5 kg/month band the weight insight recommends.
 */
export function weightControlScore(bwDelta30) {
  if (bwDelta30 === null || bwDelta30 === undefined || !Number.isFinite(bwDelta30)) return 0
  const delta = Math.abs(bwDelta30)
  if (delta <= 0.6) return 60
  if (delta <= 1.5) return 100
  if (delta <= 3) return 80
  return 45
}

export function activityMetricValue(statKey, { workouts = [], monthW = 0, adherence = {}, bwDelta30 = null } = {}) {
  switch (statKey) {
    case 'month':
      return monthW || 0
    case 'adherence':
      return adherence?.score ?? 0
    case 'weight':
      return weightControlScore(bwDelta30)
    case 'total':
    default:
      return workouts?.length || 0
  }
}

export function getActivityAchievement({
  statKey = 'total',
  workouts = [],
  monthW = 0,
  adherence = {},
  streak = 0,
  bwDelta30 = null,
  isFa = true,
} = {}) {
  const ladder = ACTIVITY_LADDERS[statKey] || ACTIVITY_LADDERS.total
  const value = activityMetricValue(statKey, { workouts, monthW, adherence, bwDelta30 })
  const achievement = buildWidgetAchievement({
    statKey,
    value,
    stages: ladder.stages,
    unitFa: ladder.unitFa,
    unitEn: ladder.unitEn,
    isFa,
  })

  const num = (n) => (isFa ? toPersianDigits(n) : String(n))
  const score = adherence?.score ?? 0
  const target = adherence?.target ?? 0

  let basis
  if (statKey === 'weight') {
    basis = bwDelta30 === null || bwDelta30 === undefined
      ? (t("No weigh-in logged in the last 30 days"))
      : (isFa
        ? `بر پایه تغییر ${num(Math.round(bwDelta30 * 10) / 10)} در ۳۰ روز · باند بهینه ۰.۵ تا ۱.۵`
        : `From a ${Math.round(bwDelta30 * 10) / 10} change over 30 days · optimal band 0.5-1.5`)
  } else if (statKey === 'adherence') {
    basis = isFa
      ? `${num(score)}٪ تطابق در ۲۸ روز · ${num(streak)} هفته پیوسته · هدف ${num(target)} جلسه`
      : `${score}% match over 28 days · ${streak} week streak · ${target} session target`
  } else if (statKey === 'month') {
    basis = isFa
      ? `${num(monthW || 0)} جلسه ثبت‌شده در ماه جاری · هدف ${num(target)} جلسه`
      : `${monthW || 0} sessions logged this month · ${target} session target`
  } else {
    basis = isFa
      ? `${num(workouts?.length || 0)} جلسه کامل‌شده از آغاز برنامه`
      : `${workouts?.length || 0} sessions completed since you started`
  }

  return { ...achievement, basis }
}