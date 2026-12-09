import { fmtNum, isoOf, todayISO } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { buildWidgetAchievement, shareAchievementOf } from '@shared/ui/stat-widgets/widget-tiers.js'
import { streakWeeks, workoutAt, workoutDay, workoutDuration, workoutVolume } from '@domains/workout/lib/history/history.js'
import { MUSCLE_NAME, levelsOf } from '@domains/exercises/lib/muscles.js'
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

export const WEIGHT_LADDER = [
  { id: 'w-iron', tier: 'iron', min: 0, epithetFa: 'اولین وزن‌کشی', epithetEn: 'First weigh-in' },
  { id: 'w-bronze', tier: 'bronze', min: 3, epithetFa: 'شروع پایش وزن', epithetEn: 'Trend started' },
  { id: 'w-silver', tier: 'silver', min: 10, epithetFa: 'پایش مداوم', epithetEn: 'Consistent tracking' },
  { id: 'w-gold', tier: 'gold', min: 25, epithetFa: 'تعهد به هدف', epithetEn: 'Target commitment' },
  { id: 'w-diamond', tier: 'diamond', min: 50, epithetFa: 'تسلط بر ترکیب بدن', epithetEn: 'Mastery of weight' },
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

export function buildMuscleBalanceShareCard({
  load = {},
  isFa = true,
  win = 7,
  view = 'balance',
  body = 'male',
  totalSets = null,
  fatigueSummary = null,
  sessionsCount = null,
  streak = null,
} = {}) {
  const num = (n) => (isFa ? toPersianDigits(fmtNum(Number(n))) : fmtNum(Number(n)))
  const labelOf = (slug) => {
    const key = MUSCLE_NAME[slug] || slug
    return isFa ? t(key) : key
  }

  const worked = Object.entries(load)
    .filter(([, s]) => Number(s) > 0)
    .sort((a, b) => b[1] - a[1])

  const calculatedSets = totalSets != null
    ? totalSets
    : worked.reduce((acc, [, s]) => acc + (Number(s) || 0), 0)

  const maxLoad = worked.length ? Number(worked[0][1]) || 1 : 1
  const topMuscleNames = worked.slice(0, 3).map(([slug]) => labelOf(slug))
  const primaryMuscle = topMuscleNames[0] || (isFa ? 'کل بدن' : 'Full body')

  const points = worked.slice(0, 7).map(([slug, s], i) => ({
    x: i,
    y: Math.round(Number(s) * 10) / 10,
    label: labelOf(slug),
  }))

  const topMuscles = worked.slice(0, 4).map(([slug, s]) => {
    const val = Math.round(Number(s) * 10) / 10
    return {
      slug,
      label: labelOf(slug),
      sets: val,
      pct: Math.min(100, Math.round((val / maxLoad) * 100)),
    }
  })

  const fatigueThresholds = [
    { at: 0, level: 0 },
    { at: 0.15, level: 1 },
    { at: 0.25, level: 2 },
    { at: 0.4, level: 3 },
    { at: 0.55, level: 4, exclusive: true },
  ]
  const strengthThresholds = [
    { at: 0.5, level: 0 },
    { at: 0.625, level: 1 },
    { at: 0.75, level: 2 },
    { at: 0.875, level: 3 },
    { at: 1, level: 4 },
  ]
  const levels = levelsOf(
    load,
    view === 'fatigue' ? fatigueThresholds : view === 'strength' ? strengthThresholds : undefined,
  )

  const isFatigue = view === 'fatigue'
  const isStrength = view === 'strength'
  const winLabelFa = win === 7 ? '۷ روز اخیر' : `${toPersianDigits(win)} روز اخیر`

  const chart = {
    type: 'bodymap',
    body: body === 'female' ? 'female' : 'male',
    mode: view,
    levels,
    topMuscles,
    points,
    unit: isFa ? 'ست' : 'sets',
    caption: '',
  }

  const achievementRaw = buildWidgetAchievement({
    statKey: 'sets',
    value: Math.round(calculatedSets),
    unitFa: 'ست تمرینی',
    unitEn: 'work sets',
    stages: BALANCE_LADDER,
    isFa,
  })
  const achievement = shareAchievementOf(achievementRaw)

  const readyPct = fatigueSummary
    ? Math.round((fatigueSummary.ready / Math.max(1, fatigueSummary.ready + fatigueSummary.recovering + fatigueSummary.fatigued)) * 100)
    : null

  const metrics = sessionsCount != null || streak != null
    ? [
      { label: isFa ? 'جلسات' : 'SESSIONS', value: num(sessionsCount ?? 0), tone: 'accent' },
      { label: isFa ? 'ست‌ها' : 'SETS', value: num(Math.round(calculatedSets)), tone: 'info' },
      { label: isFa ? 'هفته پیوستگی' : 'WEEK STREAK', value: num(streak ?? 0), tone: 'accent2' },
    ]
    : [
      { label: isFa ? 'عضلهٔ لیدر' : 'Lead Muscle', value: primaryMuscle, tone: 'accent' },
      { label: isFa ? 'گروه‌های فعال' : 'Active Groups', value: num(worked.length), tone: 'info' },
      { label: isFa ? 'پوشش بدن' : 'Coverage', value: num(worked.length ? Math.min(100, Math.round((worked.length / 8) * 100)) : 0) + (isFa ? '٪' : '%'), tone: 'accent2' },
    ]

  return {
    kind: 'muscle_balance',
    scope: 'muscle_balance',
    statKey: 'sets',
    isFa,
    eyebrow: isFa ? `بیوپاد · ${winLabelFa}` : `BioPad · Last ${win} days`,
    title: isFa
      ? (isFatigue ? 'نقشه ریکاوری عضلات من' : isStrength ? 'نقشه حفظ قدرت من' : 'تقارن و تفکیک عضلات من')
      : (isFatigue ? 'Muscle recovery' : isStrength ? 'Muscle strength' : 'Muscles worked'),
    subtitle: '',
    hero: isFatigue && readyPct != null ? {
      label: isFa ? 'آمادگی کل بدن' : 'Body readiness',
      value: num(readyPct),
      unit: isFa ? '٪' : '%',
      caption: '',
      trend: readyPct >= 75 ? 'up' : 'flat',
    } : {
      label: isFa ? 'ست‌های ثبت‌شده' : 'Work sets',
      value: num(Math.round(calculatedSets)),
      unit: isFa ? 'ست' : 'sets',
      caption: '',
      trend: calculatedSets >= 12 ? 'up' : 'flat',
    },
    metrics,
    chart,
    achievement,
    quote: isFa
      ? 'تقارن عضلانی و بالانس ساختاری، ضامن ماندگاری و پیشگیری از آسیب است.'
      : 'Structural balance and muscular symmetry are the greatest shields against injury.',
    basis: '',
    hashtags: isFa ? ['#بیوپاد', '#نقشه_عضلات', '#BioPad'] : ['#BioPad', '#MuscleMap'],
    handle: '@biopad.app',
    footer: isFa ? 'ثبت‌شده در بیوپاد' : 'Logged in BioPad',
    themeId: 'performance',
    formatId: 'post',
    show: {
      achievement: false,
      chart: true,
      metrics: true,
      quote: false,
      hashtags: false,
    },
  }
}

export function buildConsistencyShareCard({
  workouts = [],
  streak = 0,
  unit = 'kg',
  isFa = true,
} = {}) {
  const num = (n) => (isFa ? toPersianDigits(fmtNum(Number(n))) : fmtNum(Number(n)))
  const list = workouts || []
  const cols = 16
  const rows = 7
  const totalDays = cols * rows
  const countsByDay = new Map()
  let totalMinutes = 0
  let totalVolume = 0

  for (const w of list) {
    const day = workoutDay(w)
    if (day) countsByDay.set(day, (countsByDay.get(day) || 0) + 1)
    totalMinutes += workoutDuration(w) || 0
    totalVolume += workoutVolume(w) || 0
  }

  const today = new Date(`${todayISO()}T12:00:00`)
  const cells = []
  for (let offset = totalDays - 1; offset >= 0; offset -= 1) {
    const d = new Date(today)
    d.setDate(today.getDate() - offset)
    const count = countsByDay.get(isoOf(d)) || 0
    cells.push(count === 0 ? 0 : count === 1 ? 3 : 4)
  }

  const hours = Math.round((totalMinutes / 60) * 10) / 10
  const tons = Math.round((totalVolume / 1000) * 10) / 10
  const volText = tons >= 1
    ? (isFa ? `${num(tons)} تن` : `${fmtNum(tons)}t`)
    : (isFa ? `${num(Math.round(totalVolume))} ${unit === 'lb' ? 'پوند' : 'ک‌گ'}` : `${fmtNum(Math.round(totalVolume))} ${unit}`)

  const activeDays16w = cells.filter(v => v > 0).length
  const activeDays28 = cells.slice(-28).filter(v => v > 0).length
  const weeklyAvg = Math.round((activeDays16w / cols) * 10) / 10

  return {
    kind: 'consistency',
    scope: 'activity',
    statKey: 'streak',
    isFa,
    eyebrow: isFa ? 'پیوستگی تمرین' : 'CONSISTENCY',
    title: isFa ? 'پیوستگی و استریک' : 'Streak & consistency',
    subtitle: '',
    hero: {
      label: isFa ? 'روند پیوسته' : 'Consistency',
      value: num(streak),
      unit: isFa ? 'هفته پیوستگی' : 'week streak',
      caption: '',
      trend: streak >= 2 ? 'up' : 'flat',
    },
    chart: {
      type: 'heatmap',
      cols,
      rows,
      cells,
      summary: [
        { label: isFa ? 'روز فعال (۱۶ هفته)' : 'Active (16w)', value: num(activeDays16w) },
        { label: isFa ? '۲۸ روز اخیر' : 'Last 28d', value: num(activeDays28) },
        { label: isFa ? 'میانگین هفتگی' : 'Weekly avg', value: num(weeklyAvg) },
      ],
      caption: '',
    },
    metrics: [
      { label: isFa ? 'جلسات' : 'SESSIONS', value: num(list.length), tone: 'accent' },
      { label: isFa ? 'زمان تمرین' : 'TRAINED', value: isFa ? `${num(hours)} ساعت` : `${fmtNum(hours)}h`, tone: 'info' },
      { label: isFa ? 'حجم کل' : 'VOLUME', value: volText, tone: 'accent2' },
    ],
    hashtags: isFa ? ['#بیوپاد', '#پیوستگی', '#BioPad'] : ['#BioPad', '#Consistency'],
    handle: '@biopad.app',
    footer: isFa ? 'ثبت‌شده در بیوپاد' : 'Logged in BioPad',
    themeId: 'performance',
    formatId: 'post',
    show: {
      achievement: false,
      chart: true,
      metrics: true,
      quote: false,
      hashtags: false,
    },
  }
}

export function buildFatBurnShareCard({
  z2Mins = 0,
  dailyTargetMins = 45,
  weekZ2Mins = 0,
  weeklyTargetMins = 180,
  todayKcal = 0,
  isFa = true,
} = {}) {
  const num = (n) => (isFa ? toPersianDigits(fmtNum(Number(n))) : fmtNum(Number(n)))
  const displayMins = z2Mins > 0 ? z2Mins : weekZ2Mins
  const isWeekly = z2Mins === 0 && weekZ2Mins > 0
  const target = isWeekly ? weeklyTargetMins : dailyTargetMins
  const pct = target > 0 ? Math.min(100, Math.round((displayMins / target) * 100)) : 100

  return {
    kind: 'fat_burn',
    scope: 'fat_burn',
    statKey: 'cardio',
    isFa,
    eyebrow: isFa ? 'کارنامهٔ چربی‌سوزی هوازی بیوپاد' : 'BioPad Aerobic Fat Burn Report',
    title: isFa ? 'پایش زون ۲ و مصرف انرژی' : 'Zone 2 & Metabolic Tracking',
    subtitle: isFa ? (isWeekly ? 'عملکرد چربی‌سوزی این هفته' : 'فعالیت هوازی امروز') : (isWeekly ? 'Weekly Fat Burn' : "Today's Cardio"),
    hero: {
      label: isFa ? (isWeekly ? 'دقایق زون ۲ هفته' : 'دقایق زون ۲ امروز') : 'Zone 2 Minutes',
      value: num(displayMins),
      unit: isFa ? 'دقیقه' : 'min',
      caption: isFa ? `${num(pct)}٪ از هدف ${num(target)} دقیقه‌ای محقق شد` : `${pct}% of ${target}m target reached`,
      trend: pct >= 80 ? 'up' : 'flat',
    },
    metrics: [
      { label: isFa ? 'کالری مصرفی' : 'Calories', value: todayKcal > 0 ? num(todayKcal) : '—', sub: isFa ? 'کیلوکالری' : 'kcal', tone: 'accent' },
      { label: isFa ? 'تحقق هدف' : 'Target Ratio', value: num(pct) + (isFa ? '٪' : '%'), tone: 'success' },
      { label: isFa ? 'زون هفتگی' : 'Weekly Total', value: num(weekZ2Mins), sub: isFa ? 'دقیقه' : 'min', tone: 'warn' },
      { label: isFa ? 'شدت متابولیک' : 'Metabolic Zone', value: isFa ? 'بهینه' : 'Optimal', tone: 'info' },
    ],
    quote: isFa
      ? 'تمرین مداوم در زون ۲ قلب، چگالی میتوکندری و ظرفیت چربی‌سوزی بدن را چند برابر می‌کند.'
      : 'Consistent Zone 2 training builds mitochondrial density and peak metabolic flexibility.',
    basis: isFa
      ? 'پایش ضربان قلب و زمان زون متابولیک در بیوپاد (BioPad)'
      : 'Heart rate and metabolic zone tracking in BioPad',
    stamp: '🔥',
    hashtags: isFa ? ['#بیوپاد', '#چربی_سوزی', '#زون۲', '#BioPad'] : ['#BioPad', '#FatBurn', '#Zone2', '#Cardio'],
    handle: '@biopad.app',
    footer: isFa ? 'ثبت‌شده در بیوپاد · پایش هوشمند عملکرد' : 'Logged in BioPad · Smart Performance Tracking',
    themeId: 'ember',
    formatId: 'story',
  }
}

export function buildExerciseProgressShareCard({
  exerciseName = '',
  oneRM = 0,
  topWeight = 0,
  unit = 'kg',
  points = [],
  isFa = true,
  gainDelta = 0,
} = {}) {
  const num = (n) => (isFa ? toPersianDigits(fmtNum(Number(n))) : fmtNum(Number(n)))
  const displayVal = oneRM > 0 ? oneRM : topWeight

  return {
    kind: 'exercise_progress',
    scope: 'exercise_progress',
    statKey: 'onerm',
    isFa,
    eyebrow: isFa ? 'کارنامهٔ پیشرفت حرکت بیوپاد' : 'BioPad Exercise Progress',
    title: exerciseName || (isFa ? 'پیشرفت رکورد قدرتی' : 'Strength Progression'),
    subtitle: isFa ? 'روند تغییرات ۱ تکرار بیشینه (1RM)' : '1RM Strength Progression Curve',
    hero: {
      label: isFa ? 'تخمین ۱ تکرار بیشینه (1RM)' : 'Estimated 1RM',
      value: num(displayVal),
      unit,
      caption: gainDelta > 0
        ? (isFa ? `+${num(gainDelta)} ${unit} رشد از شروع ثبت` : `+${gainDelta} ${unit} since start`)
        : (isFa ? 'ثبت در سامانه هوشمند بیوپاد' : 'Logged in BioPad'),
      trend: gainDelta >= 0 ? 'up' : 'flat',
    },
    metrics: [
      { label: isFa ? 'رکورد فعلی' : 'Current 1RM', value: num(displayVal), sub: unit, tone: 'accent' },
      { label: isFa ? 'رشد وزنه' : 'Weight Gain', value: gainDelta > 0 ? `+${num(gainDelta)}` : '—', sub: unit, tone: 'success' },
      { label: isFa ? 'تعداد ثبت‌ها' : 'Sessions', value: num(points.length), tone: 'warn' },
      { label: isFa ? 'سطح قدرت' : 'Strength Level', value: isFa ? 'پیشرفته' : 'Advanced', tone: 'info' },
    ],
    chart: points.length >= 2 ? {
      type: 'area',
      points,
      unit,
      caption: isFa ? 'روند افزایش بیشینه وزنه در طول زمان' : 'Strength progression over time',
    } : null,
    quote: isFa
      ? 'پیشرفت در وزنه اتفاقی نیست؛ نتیجهٔ انضباط در تکرار و ریکاوری هوشمند است.'
      : 'Progress under the bar is earned through disciplined execution and intelligent recovery.',
    basis: isFa
      ? `${exerciseName || 'حرکت'} · ثبت‌شده در بیوپاد (BioPad)`
      : `${exerciseName || 'Exercise'} · Logged in BioPad`,
    stamp: '⚡',
    hashtags: isFa ? ['#بیوپاد', '#رکورد', '#قدرت', '#BioPad'] : ['#BioPad', '#PersonalRecord', '#StrengthProgress'],
    handle: '@biopad.app',
    footer: isFa ? 'ثبت‌شده در بیوپاد · پایش هوشمند عملکرد' : 'Logged in BioPad · Smart Performance Tracking',
    themeId: 'plasma',
    formatId: 'story',
  }
}

export function buildWeightTrendShareCard({
  list = [],
  targetW = null,
  unit = 'kg',
  isFa = true,
} = {}) {
  const num = (n) => (isFa ? toPersianDigits(fmtNum(Number(n))) : fmtNum(Number(n)))
  const hasData = list && list.length > 0
  const latest = hasData ? list[list.length - 1] : null
  const first = hasData ? list[0] : null
  const prev = list && list.length > 1 ? list[list.length - 2] : null

  const latestW = latest ? Number(latest.w) : 0
  const deltaTotal = latest && first ? Math.round((latest.w - first.w) * 10) / 10 : null
  const deltaLast = latest && prev ? Math.round((latest.w - prev.w) * 10) / 10 : null
  const diffToTarget = targetW != null && latest ? Math.round((latest.w - Number(targetW)) * 10) / 10 : null

  const recentEntries = (list || []).slice(-10)
  const points = recentEntries.map((entry, i) => ({
    x: i,
    y: Math.round(Number(entry.w) * 10) / 10,
    label: isFa ? toPersianDigits(fmtNum(entry.w)) : fmtNum(entry.w),
  }))

  const chart = points.length >= 2 ? {
    type: 'area',
    points,
    unit,
    caption: isFa ? 'نمودار تغییرات وزن در ثبت‌های اخیر' : 'Recent weigh-in trend',
  } : null

  return {
    kind: 'weight_trend',
    scope: 'weight_trend',
    statKey: 'weight',
    isFa,
    eyebrow: isFa ? 'کارنامهٔ پایش وزن بیوپاد' : 'BioPad Weight Tracking',
    title: isFa ? 'روند تغییرات وزن بدن' : 'Body Weight Trend',
    subtitle: targetW ? (isFa ? `هدف: ${num(targetW)} ${unit}` : `Goal: ${targetW} ${unit}`) : (isFa ? 'پایش مستمر ترکیب بدنی' : 'Consistent body tracking'),
    hero: {
      label: isFa ? 'وزن کنونی' : 'Current Weight',
      value: latest ? num(latestW) : '—',
      unit,
      caption: deltaTotal != null
        ? (isFa
          ? `${deltaTotal > 0 ? '+' : ''}${num(deltaTotal)} ${unit} تغییر از اولین ثبت`
          : `${deltaTotal > 0 ? '+' : ''}${deltaTotal} ${unit} overall change`)
        : '',
      trend: deltaTotal == null || deltaTotal === 0 ? 'flat' : deltaTotal < 0 ? 'down' : 'up',
    },
    metrics: [
      deltaLast != null && {
        label: isFa ? 'تغییر آخرین نوبت' : 'Last change',
        value: `${deltaLast > 0 ? '+' : ''}${num(deltaLast)}`,
        sub: unit,
        tone: deltaLast === 0 ? 'neutral' : deltaLast < 0 ? 'success' : 'warn',
      },
      targetW != null && {
        label: isFa ? 'هدف وزنی' : 'Target Weight',
        value: num(targetW),
        sub: unit,
        tone: 'accent',
      },
      diffToTarget != null && {
        label: isFa ? 'فاصله تا هدف' : 'Distance to goal',
        value: `${diffToTarget > 0 ? '+' : ''}${num(diffToTarget)}`,
        sub: unit,
        tone: 'accent2',
      },
      {
        label: isFa ? 'دفعات ثبت' : 'Weigh-ins',
        value: num(list.length),
        sub: isFa ? 'نوبت' : 'logs',
        tone: 'accent3',
      },
    ].filter(Boolean),
    chart,
    achievement: ladderOf(WEIGHT_LADDER, list.length, 'ثبت وزن', 'weigh-ins', isFa, 'weight'),
    quote: isFa
      ? 'پایش منظم وزن، آینه‌ای از انضباط در تمرین و هوشمندی در تغذیه است.'
      : 'Regular weigh-ins reflect disciplined training and smart nutrition.',
    basis: isFa
      ? `${num(list.length)} نوبت وزن‌کشی در بیوپاد (BioPad)`
      : `${list.length} weigh-ins logged in BioPad`,
    hashtags: isFa ? ['#بیوپاد', '#روند_وزن', '#تناسب_اندام', '#BioPad'] : ['#BioPad', '#WeightTrend', '#Fitness'],
    handle: '@biopad.app',
    footer: isFa ? 'ثبت‌شده در بیوپاد · پایش هوشمند عملکرد' : 'Logged in BioPad · Smart Performance Tracking',
    themeId: 'ember',
    formatId: 'story',
  }
}