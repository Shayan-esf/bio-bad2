import { fmtNum, fmtDate } from '@shared/lib/i18n/format.js'
import { buildWidgetAchievement, shareAchievementOf } from '@shared/ui/stat-widgets/widget-tiers.js'

// The weight journey is scored on the way to the goal when there is one, and on how faithfully
// the athlete keeps showing up to the scale when there is not.
export const WEIGHT_JOURNEY_STAGES = [
  { id: 'start', tier: 'iron', min: 0, epithetFa: 'شروع مسیر', epithetEn: 'The first step' },
  { id: 'shift', tier: 'bronze', min: 15, epithetFa: 'اولین تغییر', epithetEn: 'First shift' },
  { id: 'steady', tier: 'silver', min: 40, epithetFa: 'روند پایدار', epithetEn: 'Steady trend' },
  { id: 'closing', tier: 'gold', min: 70, epithetFa: 'نزدیک هدف', epithetEn: 'Closing in' },
  { id: 'goal', tier: 'diamond', min: 100, epithetFa: 'هدف فتح شد', epithetEn: 'Goal reached' },
]

export function weightJourneyScore({ goalProgressPct, weighIns = 0 }) {
  if (Number.isFinite(goalProgressPct)) return Math.max(0, Math.min(100, goalProgressPct))
  return Math.max(0, Math.min(100, weighIns * 3))
}

/** Builds the proud weight card the share studio opens with. */
export function buildWeightShareCard({
  isFa = true,
  unit = 'kg',
  points = [],
  latest = null,
  first = null,
  targetW = null,
  weekDelta = null,
  totalDelta = null,
  goalDelta = null,
  goalProgressPct = null,
  weighIns = 0,
} = {}) {
  const num = (n) => fmtNum(Number(n))
  const signed = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${num(Math.abs(n))}`
  const score = weightJourneyScore({ goalProgressPct, weighIns })
  const ladder = buildWidgetAchievement({
    statKey: 'weight',
    value: score,
    stages: WEIGHT_JOURNEY_STAGES,
    unitFa: '٪',
    unitEn: '%',
    isFa,
  })

  const metrics = [
    weekDelta != null && {
      label: isFa ? 'تغییر هفتگی' : 'Weekly change',
      value: signed(weekDelta),
      sub: unit,
      tone: weekDelta <= 0 ? 'success' : 'warn',
    },
    targetW != null && { label: isFa ? 'وزن هدف' : 'Target', value: num(targetW), sub: unit, tone: 'info' },
    goalDelta != null && {
      label: isFa ? 'فاصله تا هدف' : 'To goal',
      value: num(Math.abs(goalDelta)),
      sub: unit,
      tone: 'accent2',
    },
    weighIns > 0 && {
      label: isFa ? 'ثبت وزن' : 'Weigh-ins',
      value: num(weighIns),
      sub: isFa ? 'نوبت' : 'logged',
      tone: 'accent3',
    },
  ].filter(Boolean)

  const quote = score >= 100
    ? (isFa ? 'هدف را فتح کردی؛ حالا هنر، نگه‌داشتن آن است.' : 'Goal reached — now the art is keeping it.')
    : totalDelta != null && totalDelta < 0
      ? (isFa ? 'هر عدد روی ترازو، نتیجهٔ انتخاب‌های کوچک توست.' : 'Every number on the scale is a small choice, repeated.')
      : (isFa ? 'ثبات در ثبت، دقیق‌ترین ابزار پیشرفت است.' : 'Showing up to log is the most precise tool you own.')

  const directionTag = totalDelta == null || totalDelta === 0
    ? (isFa ? '#تناسب_اندام' : '#BodyComposition')
    : totalDelta < 0
      ? (isFa ? '#کاهش_وزن' : '#WeightLoss')
      : (isFa ? '#افزایش_وزن' : '#WeightGain')

  return {
    kind: 'weight',
    scope: 'weight',
    statKey: 'trend',
    isFa,
    eyebrow: isFa ? 'کارنامهٔ وزن' : 'Weight report',
    title: isFa ? 'سفر وزن من' : 'My weight journey',
    hero: {
      label: isFa ? 'وزن فعلی' : 'Current weight',
      value: latest != null ? num(latest) : '—',
      unit,
      caption: totalDelta != null
        ? `${signed(totalDelta)} ${unit} ${isFa ? 'از شروع مسیر' : 'since the start'}`
        : '',
      trend: totalDelta == null || totalDelta === 0 ? 'flat' : totalDelta < 0 ? 'down' : 'up',
    },
    metrics,
    chart: points.length > 1
      ? {
        type: 'area',
        points: points.map((p) => ({ x: p.t, y: p.y })),
        goal: targetW,
        unit,
        caption: isFa ? 'روند وزن روی نمودار' : 'Weight over time',
      }
      : null,
    achievement: shareAchievementOf(ladder),
    quote,
    basis: first?.d
      ? (isFa
        ? `${num(weighIns)} ثبت وزن از ${fmtDate(first.d, false, true)} تا امروز`
        : `${weighIns} weigh-ins since ${fmtDate(first.d, false, true)}`)
      : '',
    hashtags: isFa ? ['#بیوپاد', directionTag, '#سفر_وزن'] : ['#BioPad', directionTag, '#WeightJourney'],
    themeId: 'ember',
    formatId: 'story',
  }
}