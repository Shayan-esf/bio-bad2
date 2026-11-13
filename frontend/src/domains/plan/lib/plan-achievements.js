import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { buildWidgetAchievement } from '@shared/ui/stat-widgets/widget-tiers.js'

// Stage thresholds for the program metrics, keyed to the volume landmarks the plan insight cites:
// 10-20 weekly sets per muscle group, 45-70 minute sessions, 3-5 training days.
export const PLAN_LADDERS = {
  routines: {
    unitFa: 'برنامه',
    unitEn: 'routines',
    stages: [
      { id: 'routines-iron', tier: 'iron', min: 0, epithetFa: 'برنامه واحد', epithetEn: 'Single routine' },
      { id: 'routines-bronze', tier: 'bronze', min: 2, epithetFa: 'فول‌بادی فشرده', epithetEn: 'Compact full-body' },
      { id: 'routines-silver', tier: 'silver', min: 4, epithetFa: 'اسپلیت پایه', epithetEn: 'Base split' },
      { id: 'routines-gold', tier: 'gold', min: 6, epithetFa: 'اسپلیت کامل', epithetEn: 'Complete split' },
      { id: 'routines-diamond', tier: 'diamond', min: 9, epithetFa: 'چرخش پیشرفته', epithetEn: 'Advanced rotation' },
    ],
  },
  exercises: {
    unitFa: 'حرکت',
    unitEn: 'exercises',
    stages: [
      { id: 'exercises-iron', tier: 'iron', min: 0, epithetFa: 'حرکات پایه', epithetEn: 'Base movements' },
      { id: 'exercises-bronze', tier: 'bronze', min: 20, epithetFa: 'پوشش چندمفصلی', epithetEn: 'Compound coverage' },
      { id: 'exercises-silver', tier: 'silver', min: 35, epithetFa: 'زوایای عضلانی', epithetEn: 'Muscle angles' },
      { id: 'exercises-gold', tier: 'gold', min: 50, epithetFa: 'تنوع کامل', epithetEn: 'Full variety' },
      { id: 'exercises-diamond', tier: 'diamond', min: 70, epithetFa: 'کتابخانه حرفه‌ای', epithetEn: 'Pro exercise library' },
    ],
  },
  sets: {
    unitFa: 'ست',
    unitEn: 'sets',
    stages: [
      { id: 'sets-iron', tier: 'iron', min: 0, epithetFa: 'حجم نگهدارنده', epithetEn: 'Maintenance volume' },
      { id: 'sets-bronze', tier: 'bronze', min: 60, epithetFa: 'حجم محرک', epithetEn: 'Stimulating volume' },
      { id: 'sets-silver', tier: 'silver', min: 110, epithetFa: 'باند هایپرتروفی', epithetEn: 'Hypertrophy band' },
      { id: 'sets-gold', tier: 'gold', min: 160, epithetFa: 'حجم پیشرفته', epithetEn: 'Advanced volume' },
      { id: 'sets-diamond', tier: 'diamond', min: 210, epithetFa: 'حجم حرفه‌ای', epithetEn: 'Pro volume' },
    ],
  },
  duration: {
    unitFa: 'ساعت',
    unitEn: 'hours',
    stages: [
      { id: 'duration-iron', tier: 'iron', min: 0, epithetFa: 'جلسات فشرده', epithetEn: 'Time-efficient sessions' },
      { id: 'duration-bronze', tier: 'bronze', min: 3, epithetFa: 'زمان پایه', epithetEn: 'Baseline time' },
      { id: 'duration-silver', tier: 'silver', min: 5, epithetFa: 'تعادل تمرین', epithetEn: 'Balanced training' },
      { id: 'duration-gold', tier: 'gold', min: 7, epithetFa: 'تعهد بالا', epithetEn: 'High commitment' },
      { id: 'duration-diamond', tier: 'diamond', min: 9, epithetFa: 'تعهد حرفه‌ای', epithetEn: 'Pro commitment' },
    ],
  },
}

export function planMetricValue(statKey, stats = {}) {
  switch (statKey) {
    case 'exercises':
      return stats.exTotal || 0
    case 'sets':
      return stats.setsTotal || 0
    case 'duration':
      return stats.estHours || 0
    case 'routines':
    default:
      return stats.routinesCount || 0
  }
}

export function getPlanAchievement({ statKey = 'routines', stats = {}, isFa = true } = {}) {
  const ladder = PLAN_LADDERS[statKey] || PLAN_LADDERS.routines
  const value = planMetricValue(statKey, stats)
  const achievement = buildWidgetAchievement({
    statKey,
    value,
    stages: ladder.stages,
    unitFa: ladder.unitFa,
    unitEn: ladder.unitEn,
    isFa,
  })

  const num = (n) => (isFa ? toPersianDigits(n) : String(n))
  const routinesCount = stats.routinesCount || 0
  const exTotal = stats.exTotal || 0
  const setsTotal = stats.setsTotal || 0
  const avgSets = exTotal > 0 ? Math.round((setsTotal / exTotal) * 10) / 10 : 0
  const sessionMin = routinesCount > 0 ? Math.round((setsTotal * 2.5) / routinesCount) : 0

  let basis
  if (statKey === 'exercises') {
    basis = isFa
      ? `${num(exTotal)} حرکت در ${num(routinesCount)} برنامه · میانگین ${num(routinesCount ? Math.round(exTotal / routinesCount) : 0)} حرکت در هر جلسه`
      : `${exTotal} movements across ${routinesCount} routines · ${routinesCount ? Math.round(exTotal / routinesCount) : 0} per session`
  } else if (statKey === 'sets') {
    basis = isFa
      ? `${num(setsTotal)} ست کاری در هفته · میانگین ${num(avgSets)} ست برای هر حرکت`
      : `${setsTotal} working sets weekly · ${avgSets} sets per movement`
  } else if (statKey === 'duration') {
    basis = isFa
      ? `بر پایه ۲.۵ دقیقه برای هر ست · حدود ${num(sessionMin)} دقیقه در هر جلسه`
      : `At 2.5 min per set · about ${sessionMin} min per session`
  } else {
    basis = isFa
      ? `${num(routinesCount)} روز تمرین در چرخه هفتگی برنامه`
      : `${routinesCount} training days in the weekly cycle`
  }

  return { ...achievement, basis }
}