import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { shareAchievementOf } from '@shared/ui/stat-widgets/widget-tiers.js'
import { getPlanAchievement } from './plan-achievements.js'

const setsOfItem = (item) => {
  if (!item) return 0
  if (Array.isArray(item.sets)) return item.sets.length
  if (typeof item.sets === 'number') return item.sets
  if (typeof item.s === 'number') return item.s
  const parsed = parseInt(item.sets, 10)
  return Number.isNaN(parsed) ? 1 : parsed
}

export function planVolumeStats(routines = []) {
  let exTotal = 0
  let setsTotal = 0
  const perRoutine = []
  for (const r of routines) {
    const items = r?.ex || []
    exTotal += items.length
    const sets = items.reduce((acc, item) => acc + setsOfItem(item), 0)
    setsTotal += sets
    perRoutine.push({ name: r?.name || '', sets })
  }
  return {
    routinesCount: routines.length,
    exTotal,
    setsTotal,
    estHours: Math.round(((setsTotal * 2.5) / 60) * 10) / 10,
    perRoutine,
  }
}

/** The program an athlete designed, as a card worth posting. */
export function buildPlanShareCard({ routines = [], isFa = true, coachName = '' } = {}) {
  const stats = planVolumeStats(routines)
  const num = (n) => (isFa ? toPersianDigits(n) : String(n))
  const achievement = getPlanAchievement({ statKey: 'sets', stats, isFa })
  const avgSets = stats.exTotal > 0 ? Math.round((stats.setsTotal / stats.exTotal) * 10) / 10 : 0

  return {
    kind: 'plan',
    scope: 'plan',
    statKey: 'sets',
    isFa,
    eyebrow: isFa ? 'کارنامهٔ برنامه تمرینی' : 'Training program report',
    title: isFa ? 'برنامهٔ تمرینی من' : 'My training program',
    subtitle: coachName ? (isFa ? `طراحی: ${coachName}` : `Coached by ${coachName}`) : '',
    hero: {
      label: isFa ? 'ست‌های کاری در هفته' : 'Working sets per week',
      value: num(stats.setsTotal),
      unit: isFa ? 'ست' : 'sets',
      caption: isFa
        ? `${num(stats.exTotal)} حرکت در ${num(stats.routinesCount)} روز تمرین`
        : `${stats.exTotal} movements across ${stats.routinesCount} training days`,
      trend: stats.setsTotal > 0 ? 'up' : 'flat',
    },
    metrics: [
      { label: isFa ? 'روز تمرین' : 'Training days', value: num(stats.routinesCount), sub: isFa ? 'در هفته' : 'per week', tone: 'accent' },
      { label: isFa ? 'حرکات' : 'Movements', value: num(stats.exTotal), sub: isFa ? 'حرکت' : 'exercises', tone: 'accent2' },
      { label: isFa ? 'میانگین ست' : 'Sets per lift', value: num(avgSets), sub: isFa ? 'برای هر حرکت' : 'per movement', tone: 'accent3' },
      { label: isFa ? 'زمان تخمینی' : 'Estimated time', value: num(stats.estHours), sub: isFa ? 'ساعت در هفته' : 'hours weekly', tone: 'info' },
    ],
    chart: stats.perRoutine.length > 1
      ? {
        type: 'bars',
        points: stats.perRoutine.map((r, i) => ({ x: i, y: r.sets, label: r.name })),
        caption: isFa ? 'ست‌های هر روز تمرین' : 'Sets per training day',
      }
      : null,
    achievement: shareAchievementOf(achievement),
    basis: achievement.basis,
    quote: isFa
      ? 'برنامهٔ خوب، حدس نیست؛ حجم قابل اندازه‌گیری است.'
      : 'A good program is not a guess — it is measurable volume.',
    hashtags: isFa ? ['#بیوپاد', '#برنامه_تمرینی', '#هایپرتروفی'] : ['#BioPad', '#TrainingProgram', '#Hypertrophy'],
    themeId: 'plasma',
    formatId: 'story',
  }
}