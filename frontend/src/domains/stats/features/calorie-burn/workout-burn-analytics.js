import { t } from '@shared/lib/i18n/i18n-core.js'
import { fmtNum, isoOf } from '@shared/lib/i18n/format.js'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { workoutDay } from '@domains/workout/lib/history/history.js'
import {
  estimateWorkoutBurnLocal,
  resolveMetMultiplier,
  resolveUserMetProfile,
} from '@domains/workout/lib/mets-burn.js'

export const WORKOUT_BURN_RANGES = [4, 8, 12]

const CATEGORY_META = {
  compound: {
    id: 'compound',
    labelFa: 'حرکات مرکب و سنگین',
    labelEn: 'Heavy Compound',
    color: '#f97316',
    bgClass: 'bg-orange-500',
  },
  isolation: {
    id: 'isolation',
    labelFa: 'قدرتی و تک‌مفصلی',
    labelEn: 'Strength & Isolation',
    color: '#f59e0b',
    bgClass: 'bg-amber-500',
  },
  cardio: {
    id: 'cardio',
    labelFa: 'هوازی و کاردیو',
    labelEn: 'Cardio & HIIT',
    color: '#ef4444',
    bgClass: 'bg-rose-500',
  },
  mobility: {
    id: 'mobility',
    labelFa: 'کششی و موبیلیتی',
    labelEn: 'Mobility & Stretch',
    color: '#fb923c',
    bgClass: 'bg-orange-400',
  },
  recovery: {
    id: 'recovery',
    labelFa: 'استراحت بین ست‌ها',
    labelEn: 'Between-Set Recovery',
    color: '#a8a29e',
    bgClass: 'bg-stone-400',
  },
}

const CATEGORY_ORDER = ['compound', 'isolation', 'cardio', 'mobility', 'recovery']

export function startOfWeek(date, weekStartsOn) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12)
  const diff = (d.getDay() - weekStartsOn + 7) % 7
  d.setDate(d.getDate() - diff)
  return d
}

const PERSIAN_WEEK_ORDINALS = ['اول', 'دوم', 'سوم', 'چهارم', 'پنجم']

export function formatWeekLabel(startDate, isFa, isCurrent) {
  if (isCurrent) return t("This wk")
  if (isFa) {
    // Use mid-week so a week starting on the 29th/30th maps to the month where most of its days fall.
    const mid = new Date(startDate)
    mid.setDate(mid.getDate() + 3)
    const p = getPersianDate(mid)
    const weekIdx = Math.min(4, Math.max(0, Math.floor((p.day - 1) / 7)))
    return `هفته ${PERSIAN_WEEK_ORDINALS[weekIdx]} ${p.monthName}`
  }
  return startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function buildBurnInsight({ totalSessions, wowDeltaPct, avgMet, activePct, isFa }) {
  const num = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))
  if (!totalSessions) {
    return isFa
      ? 'در این بازه جلسه‌ای ثبت نشده؛ با ثبت تمرین، روند مصرف انرژی و شدت متابولیک محاسبه می‌شود.'
      : 'No sessions logged in this period yet. Log a workout to track energy burn and MET intensity.'
  }

  if (wowDeltaPct != null && wowDeltaPct >= 15) {
    return isFa
      ? `انرژی مصرفی این هفته ${num(wowDeltaPct)}٪ بیشتر از هفته قبل است؛ به ریکاوری و تغذیه پس از تمرین توجه کن.`
      : `Burn is up ${wowDeltaPct}% vs last week — prioritize recovery and post-workout fueling.`
  }

  if (wowDeltaPct != null && wowDeltaPct <= -20) {
    return isFa
      ? `کالری‌سوزی این هفته ${num(Math.abs(wowDeltaPct))}٪ کمتر از هفته قبل بوده؛ اگر هفته دیلود نیست، یک جلسه دیگر اضافه کن.`
      : `Burn is down ${Math.abs(wowDeltaPct)}% vs last week — add a session unless this is a deload week.`
  }

  if (avgMet >= 5.0) {
    return isFa
      ? `میانگین شدت ${num(avgMet)} MET نشان‌دهنده تمرینات پرفشار و متابولیک است.`
      : `Average intensity of ${avgMet} MET reflects high metabolic training demand.`
  }

  if (activePct > 0 && activePct < 35) {
    return isFa
      ? `سهم زمان فعال ${num(activePct)}٪ است؛ کوتاه‌تر کردن استراحت بین ست‌های سبک می‌تواند تراکم تمرین را بالا ببرد.`
      : `Active work ratio is ${activePct}% — tightening rest on lighter sets can raise training density.`
  }

  return isFa
    ? `روند کالری‌سوزی با میانگین شدت ${num(avgMet)} MET و ${num(totalSessions)} جلسه پایدار است.`
    : `Steady energy output across ${totalSessions} sessions at ${avgMet} avg MET.`
}

/**
 * Compute weekly buckets, metabolic KPIs, category breakdown, and session list
 * for workout calorie burn analytics.
 */
export function computeWorkoutBurnAnalytics(
  workouts = [],
  S = {},
  { weeksCount = 4, isFa = false, now = new Date() } = {},
) {
  const weekStartsOn = isFa ? 6 : 1 // Saturday for Persian week, Monday for English
  const currentWeekStart = startOfWeek(now, weekStartsOn)

  const buckets = Array.from({ length: weeksCount }, (_, idx) => {
    const offset = weeksCount - 1 - idx
    const ws = new Date(currentWeekStart)
    ws.setDate(ws.getDate() - offset * 7)
    const we = new Date(ws)
    we.setDate(we.getDate() + 6)
    return {
      idx,
      startIso: isoOf(ws),
      endIso: isoOf(we),
      label: formatWeekLabel(ws, isFa, offset === 0),
      isCurrent: offset === 0,
      grossKcal: 0,
      netActiveKcal: 0,
      restingKcal: 0,
      durationMin: 0,
      activeWorkMin: 0,
      weightedMet: 0,
      sessions: 0,
      items: [],
    }
  })

  const firstIso = buckets[0]?.startIso || ''
  let peakBurnSession = null
  const sessionsInRange = []

  const catTotals = Object.create(null)
  for (const key of CATEGORY_ORDER) {
    catTotals[key] = { ...CATEGORY_META[key], kcal: 0, minutes: 0, sets: 0 }
  }

  for (const w of workouts) {
    if (!w) continue
    const day = workoutDay(w)
    if (!day || day < firstIso) continue
    const bucket = buckets.find(b => day >= b.startIso && day <= b.endIso)
    if (!bucket) continue

    const burn = estimateWorkoutBurnLocal(w, S)
    if (!burn) continue

    bucket.grossKcal += burn.grossKcal
    bucket.netActiveKcal += burn.netActiveKcal
    bucket.restingKcal += burn.restingKcal || 0
    bucket.durationMin += burn.durationMin
    bucket.activeWorkMin += burn.activeWorkMin
    bucket.weightedMet += burn.effectiveAvgMet * burn.durationMin
    bucket.sessions += 1

    const sessionRecord = { w, burn, day }
    bucket.items.push(sessionRecord)
    sessionsInRange.push(sessionRecord)

    if (Array.isArray(burn.breakdown)) {
      for (const part of burn.breakdown) {
        const acc = catTotals[part.id]
        if (!acc) continue
        acc.kcal += part.kcal || 0
        acc.minutes += part.minutes || 0
        acc.sets += part.sets || 0
      }
    }

    if (!peakBurnSession || burn.grossKcal > peakBurnSession.burn.grossKcal) {
      peakBurnSession = sessionRecord
    }
  }

  for (const b of buckets) {
    b.avgMet = b.durationMin > 0 ? Number((b.weightedMet / b.durationMin).toFixed(2)) : 0
    b.activePct = b.durationMin > 0 ? Math.round((b.activeWorkMin / b.durationMin) * 100) : 0
    b.durationMin = Math.round(b.durationMin)
    b.activeWorkMin = Math.round(b.activeWorkMin)
  }

  const totalGross = buckets.reduce((s, b) => s + b.grossKcal, 0)
  const totalNet = buckets.reduce((s, b) => s + b.netActiveKcal, 0)
  const totalResting = buckets.reduce((s, b) => s + b.restingKcal, 0)
  const totalMin = buckets.reduce((s, b) => s + b.durationMin, 0)
  const totalActiveMin = buckets.reduce((s, b) => s + b.activeWorkMin, 0)
  const totalSessions = buckets.reduce((s, b) => s + b.sessions, 0)
  const avgMet = totalMin > 0
    ? Number((buckets.reduce((s, b) => s + b.weightedMet, 0) / totalMin).toFixed(2))
    : 0
  const activePct = totalMin > 0 ? Math.round((totalActiveMin / totalMin) * 100) : 0
  const avgPerSession = totalSessions > 0 ? Math.round(totalGross / totalSessions) : 0
  const avgKcalPerMin = totalMin > 0 ? Number((totalGross / totalMin).toFixed(1)) : 0
  const maxWeekKcal = Math.max(100, ...buckets.map(b => b.grossKcal))

  // Week-over-week comparison (current week vs previous week)
  const curWk = buckets[buckets.length - 1]
  const prevWk = buckets[buckets.length - 2]
  let wowDeltaPct = null
  if (curWk && prevWk && prevWk.grossKcal > 0) {
    wowDeltaPct = Math.round(((curWk.grossKcal - prevWk.grossKcal) / prevWk.grossKcal) * 100)
  }

  const categoryBreakdown = CATEGORY_ORDER
    .map(key => {
      const item = catTotals[key]
      return {
        ...item,
        minutes: Math.round(item.minutes),
        sharePct: totalGross > 0 ? Math.round((item.kcal / totalGross) * 100) : 0,
      }
    })
    .filter(item => item.kcal > 0 || item.minutes > 0)
    .sort((a, b) => b.kcal - a.kcal)

  sessionsInRange.sort((a, b) => String(b.day).localeCompare(String(a.day)))

  const profileMeta = resolveMetMultiplier(resolveUserMetProfile(S))
  const insight = buildBurnInsight({ totalSessions, wowDeltaPct, avgMet, activePct, isFa })

  return {
    buckets,
    totalGross,
    totalNet,
    totalResting,
    totalMin,
    totalActiveMin,
    totalSessions,
    avgMet,
    activePct,
    avgPerSession,
    avgKcalPerMin,
    maxWeekKcal,
    wowDeltaPct,
    peakBurnSession,
    categoryBreakdown,
    sessionsInRange,
    profileMeta,
    insight,
  }
}
