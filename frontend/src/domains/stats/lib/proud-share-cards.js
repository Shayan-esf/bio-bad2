import { fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { buildWidgetAchievement, shareAchievementOf } from '@shared/ui/stat-widgets/widget-tiers.js'
import { streakWeeks, workoutAt, workoutDay } from '@domains/workout/lib/history/history.js'
import { ACTIVITY_LADDERS, getActivityAchievement } from './activity-achievements.js'

// The cards an athlete would actually post: a training track record, a personal record, a body
// measurement report and a symmetry report. Each one carries its own ladder, so the stage on the
// card means something on that page rather than being a generic badge.

export const MEASUREMENT_LADDER = [
  { id: 'm-iron', tier: 'iron', min: 0, epithetFa: 'اولین اندازه‌گیری', epithetEn: 'First measurement' },
  { id: 'm-bronze', tier: 'bronze', min: 2, epithetFa: 'خط پایه ثبت شد', epithetEn: 'Baseline locked' },
  { id: 'm-silver', tier: 'silver', min: 5, epithetFa: 'روند قابل خواندن', epithetEn: 'A readable trend' },
  { id: 'm-gold', tier: 'gold', min: 10, epithetFa: 'پایش منظم بدن', epithetEn: 'Consistent tracking' },
  { id: 'm-diamond', tier: 'diamond', min: 20, epithetFa: 'آرشیو کامل ترکیب بدنی', epithetEn: 'A full body archive' },
]

export const BALANCE_LADDER = [
  { id: 'b-iron', tier: 'iron', min: 0, epithetFa: 'نقشهٔ عدم تعادل', epithetEn: 'Mapping the gaps' },
  { id: 'b-bronze', tier: 'bronze', min: 40, epithetFa: 'اولین تقارن‌ها', epithetEn: 'First symmetries' },
  { id: 'b-silver', tier: 'silver', min: 60, epithetFa: 'بدن در حال هم‌ترازی', epithetEn: 'Coming into line' },
  { id: 'b-gold', tier: 'gold', min: 80, epithetFa: 'تقارن قابل اتکا', epithetEn: 'Reliable symmetry' },
  { id: 'b-diamond', tier: 'diamond', min: 100, epithetFa: 'تعادل ساختاری کامل', epithetEn: 'Fully balanced' },
]

const ladderOf = (stages, value, unitFa, unitEn, isFa, statKey) => shareAchievementOf(
  buildWidgetAchievement({ statKey, value, stages, unitFa, unitEn, isFa })
)

/** Sessions per week for the last `weeks` weeks, oldest first. */
export function weeklySessionPoints(workouts, weeks = 8, now = Date.now()) {
  const buckets = Array.from({ length: weeks }, () => 0)
  for (const w of workouts || []) {
    const ts = workoutAt(w) || (w?.d ? new Date(w.d).getTime() : 0)
    if (!ts) continue
    const ago = Math.floor((now - ts) / (7 * 86400000))
    if (ago >= 0 && ago < weeks) buckets[weeks - 1 - ago] += 1
  }
  return buckets.map((y, i) => ({ x: i, y }))
}

export function buildActivityShareCard({ S, isFa = true } = {}) {
  const workouts = S?.workouts || []
  const thisMonth = new Date().toISOString().slice(0, 7)
  const monthW = workouts.filter((w) => (workoutDay(w) || '').slice(0, 7) === thisMonth).length
  const streak = streakWeeks(S)
  const now = Date.now()
  const recent = workouts.filter((w) => (workoutAt(w) || new Date(w?.d || 0).getTime()) >= now - 28 * 86400000)
  const plannedDays = S?.weeklyPlan?.days ? Object.values(S.weeklyPlan.days).filter(Boolean).length : 0
  const targetWeekly = plannedDays > 0 ? plannedDays : (S?.routines?.length ? Math.min(S.routines.length, 5) : 3)
  const target = targetWeekly * 4
  const score = target > 0 ? Math.min(100, Math.round((recent.length / target) * 100)) : 100
  const bw = (S?.bodyweight || []).filter((b) => (b.t || new Date(b.d).getTime()) > now - 30 * 86400000)
  const bwDelta30 = bw.length > 1 ? Math.round((bw[bw.length - 1].w - bw[0].w) * 10) / 10 : null
  const unit = S?.unit || 'kg'
  const num = (n) => (isFa ? toPersianDigits(fmtNum(Number(n))) : fmtNum(Number(n)))

  const achievement = getActivityAchievement({
    statKey: 'total', workouts, monthW, adherence: { score, target }, streak, bwDelta30, isFa,
  })

  return {
    kind: 'activity',
    scope: 'activity',
    statKey: 'total',
    isFa,
    eyebrow: isFa ? 'کارنامهٔ تمرین' : 'Training report',
    title: isFa ? 'مسیر تمرینی من' : 'My training path',
    hero: {
      label: isFa ? 'کل جلسات ثبت‌شده' : 'Sessions logged',
      value: num(workouts.length),
      unit: isFa ? 'جلسه' : 'sessions',
      caption: isFa ? `${num(monthW)} جلسه در ماه جاری` : `${monthW} sessions this month`,
      trend: monthW > 0 ? 'up' : 'flat',
    },
    metrics: [
      { label: isFa ? 'این ماه' : 'This month', value: num(monthW), sub: isFa ? 'جلسه' : 'sessions', tone: 'accent' },
      { label: isFa ? 'وفاداری' : 'Adherence', value: `${num(score)}${isFa ? '٪' : '%'}`, sub: isFa ? '۲۸ روز' : '28 days', tone: score >= 80 ? 'success' : 'warn' },
      { label: isFa ? 'پیوستگی' : 'Streak', value: num(streak), sub: isFa ? 'هفته' : 'weeks', tone: 'accent2' },
      bwDelta30 != null && {
        label: isFa ? 'وزن ۳۰ روز' : 'Weight 30d',
        value: `${bwDelta30 > 0 ? '+' : bwDelta30 < 0 ? '−' : ''}${num(Math.abs(bwDelta30))}`,
        sub: unit,
        tone: 'accent3',
      },
    ].filter(Boolean),
    chart: {
      type: 'bars',
      points: weeklySessionPoints(workouts),
      caption: isFa ? 'جلسات هر هفته · ۸ هفته اخیر' : 'Sessions per week · last 8',
    },
    achievement: shareAchievementOf(achievement),
    basis: achievement.basis,
    quote: streak >= 4
      ? (isFa ? 'پیوستگی، همان چیزی است که استعداد را شکست می‌دهد.' : 'Consistency is what beats talent.')
      : (isFa ? 'هر جلسهٔ ثبت‌شده، یک رأی به نسخهٔ قوی‌تر توست.' : 'Every logged session is a vote for a stronger you.'),
    hashtags: isFa ? ['#بیوپاد', '#تمرین_من', '#پیشرفت'] : ['#BioPad', '#MyTraining', '#Progress'],
    themeId: 'performance',
    formatId: 'story',
  }
}

export function buildHistoryShareCard({
  isFa = true, count = 0, totalSets = 0, totalVolume = 0,
  topExerciseName = '', top1RM = null, unit = 'kg', prCount = 0, points = [],
} = {}) {
  const num = (n) => (isFa ? toPersianDigits(fmtNum(Number(n))) : fmtNum(Number(n)))
  const ladder = ACTIVITY_LADDERS.total
  const achievement = buildWidgetAchievement({
    statKey: 'total', value: count, stages: ladder.stages, unitFa: ladder.unitFa, unitEn: ladder.unitEn, isFa,
  })
  const hasRecord = Number.isFinite(top1RM) && top1RM > 0

  return {
    kind: 'record',
    scope: 'history',
    statKey: 'records',
    isFa,
    eyebrow: isFa ? 'کارنامهٔ رکوردها' : 'Personal records',
    title: isFa ? 'رکوردهای تمرینی من' : 'My training records',
    hero: hasRecord
      ? {
        label: isFa ? 'بیشینهٔ یک‌تکرار (تخمینی)' : 'Estimated one-rep max',
        value: num(top1RM),
        unit,
        caption: topExerciseName,
        trend: 'up',
      }
      : {
        label: isFa ? 'جلسات ثبت‌شده' : 'Sessions logged',
        value: num(count),
        unit: isFa ? 'جلسه' : 'sessions',
        caption: '',
        trend: 'flat',
      },
    metrics: [
      { label: isFa ? 'جلسات' : 'Sessions', value: num(count), sub: isFa ? 'کامل' : 'completed', tone: 'accent' },
      { label: isFa ? 'ست‌ها' : 'Sets', value: num(totalSets), sub: isFa ? 'ست کاری' : 'working sets', tone: 'accent2' },
      totalVolume > 0 && {
        label: isFa ? 'حجم کل' : 'Total volume',
        value: num(Math.round(totalVolume)),
        sub: unit,
        tone: 'accent3',
      },
      prCount > 0 && { label: isFa ? 'رکورد پیشرفت' : 'Progress PRs', value: num(prCount), sub: isFa ? 'حرکت' : 'lifts', tone: 'success' },
    ].filter(Boolean),
    chart: points.length > 1
      ? { type: 'area', points: points.map((p, i) => ({ x: p.x ?? i, y: p.y })), unit, caption: topExerciseName }
      : null,
    achievement: shareAchievementOf(achievement),
    basis: isFa
      ? `${num(count)} جلسه · ${num(totalSets)} ست کاری ثبت‌شده در بیوپاد`
      : `${count} sessions · ${totalSets} working sets logged in BioPad`,
    quote: isFa
      ? 'رکورد، نتیجهٔ تکرار درست است؛ نه یک روز خوب.'
      : 'A record is repeated correctness, not one good day.',
    hashtags: isFa ? ['#بیوپاد', '#رکورد_شخصی', '#قدرت'] : ['#BioPad', '#PersonalRecord', '#Strength'],
    themeId: 'carbon',
    formatId: 'story',
  }
}

export function buildMeasurementsShareCard({
  isFa = true, waist = null, arm = null, chest = null, bodyFat = null,
  unit = 'cm', count = 0, waistDelta = null, points = [],
} = {}) {
  const num = (n) => (isFa ? toPersianDigits(fmtNum(Number(n))) : fmtNum(Number(n)))
  const pct = (n) => `${num(n)}${isFa ? '٪' : '%'}`

  return {
    kind: 'measurements',
    scope: 'measurements',
    statKey: 'body',
    isFa,
    eyebrow: isFa ? 'کارنامهٔ ترکیب بدنی' : 'Body composition report',
    title: isFa ? 'اندازه‌های بدن من' : 'My body measurements',
    hero: {
      label: isFa ? 'دور کمر' : 'Waist',
      value: waist != null ? num(waist) : '—',
      unit,
      caption: waistDelta != null && waistDelta !== 0
        ? `${waistDelta > 0 ? '+' : '−'}${num(Math.abs(waistDelta))} ${unit} ${isFa ? 'از اولین ثبت' : 'since the first log'}`
        : '',
      trend: waistDelta == null || waistDelta === 0 ? 'flat' : waistDelta < 0 ? 'down' : 'up',
    },
    metrics: [
      arm != null && { label: isFa ? 'دور بازو' : 'Arm', value: num(arm), sub: unit, tone: 'accent2' },
      chest != null && { label: isFa ? 'دور سینه' : 'Chest', value: num(chest), sub: unit, tone: 'accent3' },
      bodyFat != null && { label: isFa ? 'چربی بدن' : 'Body fat', value: pct(bodyFat), sub: isFa ? 'تخمینی' : 'estimate', tone: 'info' },
      count > 0 && { label: isFa ? 'ثبت اندازه' : 'Log entries', value: num(count), sub: isFa ? 'نوبت' : 'times', tone: 'accent' },
    ].filter(Boolean),
    chart: points.length > 1
      ? { type: 'area', points: points.map((p, i) => ({ x: p.x ?? i, y: p.y })), unit, caption: isFa ? 'روند دور کمر' : 'Waist over time' }
      : null,
    achievement: ladderOf(MEASUREMENT_LADDER, count, 'ثبت', 'logs', isFa, 'body'),
    basis: isFa
      ? `${num(count)} نوبت اندازه‌گیری ثبت‌شده · اندازه‌گیری با متر نواری، صبح ناشتا`
      : `${count} measurement sessions · tape measure, fasted morning`,
    quote: isFa
      ? 'متر نواری، صادق‌تر از ترازو حرف می‌زند.'
      : 'The tape measure tells a truer story than the scale.',
    hashtags: isFa ? ['#بیوپاد', '#ترکیب_بدنی', '#اندازه_گیری'] : ['#BioPad', '#BodyComposition', '#Measurements'],
    themeId: 'rose',
    formatId: 'story',
  }
}

export function buildBalanceShareCard({
  isFa = true, balanced = 0, weak = 0, borderline = 0, anchorName = '',
} = {}) {
  const num = (n) => (isFa ? toPersianDigits(n) : String(n))
  const total = balanced + weak + borderline
  const percent = total > 0 ? Math.round((balanced / total) * 100) : 0

  return {
    kind: 'balance',
    scope: 'balance',
    statKey: 'ratios',
    isFa,
    eyebrow: isFa ? 'کارنامهٔ تعادل ساختاری' : 'Structural balance report',
    title: isFa ? 'تعادل قدرت بدن من' : 'My strength balance',
    subtitle: anchorName ? (isFa ? `لنگر: ${anchorName}` : `Anchor: ${anchorName}`) : '',
    hero: {
      label: isFa ? 'نسبت‌های متعادل' : 'Balanced ratios',
      value: `${num(balanced)}/${num(total)}`,
      unit: isFa ? 'نسبت' : 'ratios',
      caption: isFa ? `${num(percent)}٪ از نسبت‌های قدرتی در باند سالم` : `${percent}% of strength ratios in the healthy band`,
      trend: percent >= 80 ? 'up' : 'flat',
    },
    metrics: [
      { label: isFa ? 'متعادل' : 'Balanced', value: num(balanced), sub: isFa ? 'نسبت' : 'ratios', tone: 'success' },
      { label: isFa ? 'مرزی' : 'Borderline', value: num(borderline), sub: isFa ? 'نسبت' : 'ratios', tone: 'warn' },
      { label: isFa ? 'نیازمند کار' : 'Needs work', value: num(weak), sub: isFa ? 'نسبت' : 'ratios', tone: 'accent3' },
    ],
    achievement: ladderOf(BALANCE_LADDER, percent, '٪', '%', isFa, 'ratios'),
    basis: isFa
      ? 'بر پایهٔ نسبت‌های قدرتی استاندارد و رکوردهای ثبت‌شدهٔ تو'
      : 'From standard strength ratios and your own logged records',
    quote: weak > 0
      ? (isFa ? 'بدن متقارن، بدنی است که دیرتر آسیب می‌بیند.' : 'A symmetrical body is a body that gets injured later.')
      : (isFa ? 'تقارن کامل؛ حالا نوبت سنگین‌تر شدن است.' : 'Full symmetry — now it is time to go heavier.'),
    hashtags: isFa ? ['#بیوپاد', '#تعادل_ساختاری', '#قدرت'] : ['#BioPad', '#StructuralBalance', '#Strength'],
    themeId: 'arctic',
    formatId: 'post',
  }
}