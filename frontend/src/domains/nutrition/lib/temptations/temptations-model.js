/**
 * Pure domain logic for Temptations Resistance Tracker (خوشمزه‌های وسوسه‌انگیز).
 * Manages 8 temptation categories, daily score limits (max 60 points/day), and statistics.
 */

export const DAILY_MAX_SCORE = 60
export const POINTS_PER_RESISTANCE = 15

export const TEMPTATION_TRIGGERS = Object.freeze([
  { id: 'stress', label: 'استرس یا فشار', icon: '⚡' },
  { id: 'fatigue', label: 'خستگی یا کم‌خوابی', icon: '🌙' },
  { id: 'boredom', label: 'بی‌حوصلگی', icon: '💭' },
  { id: 'social', label: 'مهمانی یا جمع', icon: '👥' },
  { id: 'hunger', label: 'گرسنگی واقعی', icon: '🍽️' },
])

export const TEMPTATION_ITEMS = Object.freeze([
  {
    id: 'fast_food',
    label: 'فست‌فود یا پیتزا',
    color: '#f43f5e',
    points: POINTS_PER_RESISTANCE,
    estimatedKcal: 420,
    healthySwap: 'ساندویچ فیله مرغ گریل یا املت سبزیجات پُرپروتئین',
    dotClass: 'bg-rose-500',
    ringClass: 'ring-rose-500/30',
    bgClass: 'bg-rose-50 dark:bg-rose-950/20',
    borderClass: 'border-rose-200 dark:border-rose-900/30',
  },
  {
    id: 'greasy_food',
    label: 'غذای چرب',
    color: '#f59e0b',
    points: POINTS_PER_RESISTANCE,
    estimatedKcal: 360,
    healthySwap: 'خوراک تنوری یا ماست چکیده با سبزیجات معطر',
    dotClass: 'bg-amber-500',
    ringClass: 'ring-amber-500/30',
    bgClass: 'bg-amber-50 dark:bg-amber-950/20',
    borderClass: 'border-amber-200 dark:border-amber-900/30',
  },
  {
    id: 'sweets',
    label: 'شیرینی یا دسر',
    color: '#a855f7',
    points: POINTS_PER_RESISTANCE,
    estimatedKcal: 280,
    healthySwap: 'یک فنجان چای دارچین + ۲ عدد خرما یا ماست یونانی با توت',
    dotClass: 'bg-purple-500',
    ringClass: 'ring-purple-500/30',
    bgClass: 'bg-purple-50 dark:bg-purple-950/20',
    borderClass: 'border-purple-200 dark:border-purple-900/30',
  },
  {
    id: 'snacks',
    label: 'تنقلات ناسالم',
    color: '#3b82f6',
    points: POINTS_PER_RESISTANCE,
    estimatedKcal: 260,
    healthySwap: 'پاپ‌کورن خانگی کم‌نمک، خیار و هویج یا ۱۰ عدد بادام خام',
    dotClass: 'bg-blue-500',
    ringClass: 'ring-blue-500/30',
    bgClass: 'bg-blue-50 dark:bg-blue-950/20',
    borderClass: 'border-blue-200 dark:border-blue-900/30',
  },
  {
    id: 'salty_food',
    label: 'نمک یا غذای شور',
    color: '#14b8a6',
    points: POINTS_PER_RESISTANCE,
    estimatedKcal: 180,
    healthySwap: 'لیموترش تازه، سماق یا ماست و خیار با نعنا خشک',
    dotClass: 'bg-teal-500',
    ringClass: 'ring-teal-500/30',
    bgClass: 'bg-teal-50 dark:bg-teal-950/20',
    borderClass: 'border-teal-200 dark:border-teal-900/30',
  },
  {
    id: 'smoking',
    label: 'سیگار یا قلیان',
    color: '#ef4444',
    points: POINTS_PER_RESISTANCE,
    estimatedKcal: 0,
    healthySwap: '۳ دقیقه تنفس عمیق ۴-۴-۴ + یک لیوان آب خنک یا آدامس بدون قند',
    dotClass: 'bg-red-500',
    ringClass: 'ring-red-500/30',
    bgClass: 'bg-red-50 dark:bg-red-950/20',
    borderClass: 'border-red-200 dark:border-red-900/30',
  },
  {
    id: 'overeating',
    label: 'پرخوری',
    color: '#10b981',
    points: POINTS_PER_RESISTANCE,
    estimatedKcal: 350,
    healthySwap: 'یک لیوان آب قبل از ادامه + ۱۰ دقیقه مکث برای رسیدن سیگنال سیری',
    dotClass: 'bg-emerald-500',
    ringClass: 'ring-emerald-500/30',
    bgClass: 'bg-emerald-50 dark:bg-emerald-950/20',
    borderClass: 'border-emerald-200 dark:border-emerald-900/30',
  },
  {
    id: 'no_refusal',
    label: 'امروز به چیزی «نه» نگفتم',
    color: '#fb7185',
    points: 0,
    estimatedKcal: 0,
    healthySwap: 'بدون سرزنش، از وعدهٔ بعدی یا پروتکل دور برگردان به مسیر برگرد',
    dotClass: 'bg-rose-400',
    ringClass: 'ring-rose-400/30',
    bgClass: 'bg-rose-50/50 dark:bg-rose-950/10',
    borderClass: 'border-rose-200/80 dark:border-rose-900/20',
  },
])

const ITEM_BY_ID = Object.fromEntries(TEMPTATION_ITEMS.map(item => [item.id, item]))
const TRIGGER_BY_ID = Object.fromEntries(TEMPTATION_TRIGGERS.map(t => [t.id, t]))

/**
 * Filter logs matching a given ISO date string (YYYY-MM-DD).
 */
export function getTodayTemptationLogs(logs, todayIso) {
  if (!Array.isArray(logs) || !todayIso) return []
  return logs.filter(log => log.date === todayIso)
}

/**
 * Calculates total score earned on today's logs, capped at DAILY_MAX_SCORE (60).
 */
export function calcTodayScore(todayLogs) {
  if (!Array.isArray(todayLogs) || todayLogs.length === 0) return 0
  const sum = todayLogs.reduce((acc, log) => acc + (Number(log?.points) || 0), 0)
  return Math.min(DAILY_MAX_SCORE, Math.max(0, sum))
}

/**
 * Calculates cumulative count per item and grand total across all logs.
 */
export function calcTotalCounts(allLogs) {
  const counts = { totalCount: 0 }
  for (const item of TEMPTATION_ITEMS) {
    counts[item.id] = 0
  }

  if (Array.isArray(allLogs)) {
    for (const log of allLogs) {
      if (log?.itemId && Object.prototype.hasOwnProperty.call(counts, log.itemId)) {
        counts[log.itemId] = (counts[log.itemId] || 0) + 1
        counts.totalCount += 1
      }
    }
  }

  return counts
}

/**
 * Creates a structured temptation log entry.
 */
export function createTemptationLog(itemId, dateIso, timestamp = Date.now(), options = {}) {
  const item = ITEM_BY_ID[itemId]
  const d = new Date(timestamp)
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const time = `${hours}:${minutes}`
  const triggerId = options?.triggerId && TRIGGER_BY_ID[options.triggerId] ? options.triggerId : null

  return {
    id: `tm_${timestamp}_${Math.random().toString(36).slice(2, 7)}`,
    date: dateIso,
    time,
    timestamp,
    itemId,
    points: item ? item.points : 0,
    calories: item ? item.estimatedKcal : 0,
    label: item ? item.label : itemId,
    ...(triggerId ? { triggerId, triggerLabel: TRIGGER_BY_ID[triggerId].label } : {}),
  }
}

/**
 * Estimates saved calories across resistance logs (excluding no_refusal).
 */
export function calcSavedCalories(logs) {
  if (!Array.isArray(logs) || logs.length === 0) return 0
  return Math.round(
    logs.reduce((sum, log) => {
      if (!log || log.itemId === 'no_refusal') return sum
      const item = ITEM_BY_ID[log.itemId]
      const kcal = Number(log.calories ?? log.kcal ?? item?.estimatedKcal ?? 0)
      return sum + (Number.isFinite(kcal) ? Math.max(0, kcal) : 0)
    }, 0)
  )
}

function shiftIsoDate(isoDate, offsetDays) {
  const [y, m, d] = String(isoDate).split('-').map(Number)
  if (!y || !m || !d) return ''
  const dt = new Date(Date.UTC(y, m - 1, d + offsetDays))
  return dt.toISOString().split('T')[0]
}

const FA_WEEKDAYS_SHORT = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش']

function getShortDayLabel(isoDate) {
  const [y, m, d] = String(isoDate).split('-').map(Number)
  if (!y || !m || !d) return ''
  const dt = new Date(Date.UTC(y, m - 1, d))
  return FA_WEEKDAYS_SHORT[dt.getUTCDay()] || ''
}

/**
 * Calculates current consecutive-day resistance streak ending today (or yesterday if today is not logged yet).
 */
export function calcResistanceStreak(logs, todayIso) {
  if (!Array.isArray(logs) || !todayIso) return { currentStreak: 0, hasToday: false }
  const activeDates = new Set(
    logs
      .filter(log => log && log.date && log.itemId !== 'no_refusal')
      .map(log => log.date)
  )
  const hasToday = activeDates.has(todayIso)
  let offset = hasToday ? 0 : -1
  let streak = 0
  while (streak < 365) {
    const checkIso = shiftIsoDate(todayIso, offset)
    if (!checkIso || !activeDates.has(checkIso)) break
    streak += 1
    offset -= 1
  }
  return { currentStreak: streak, hasToday }
}

/**
 * Builds a 7-day trend ending on todayIso (oldest -> newest).
 */
export function buildWeeklyTemptationTrend(logs, todayIso, days = 7) {
  const safeLogs = Array.isArray(logs) ? logs : []
  const byDate = new Map()
  for (const log of safeLogs) {
    if (!log?.date) continue
    if (!byDate.has(log.date)) byDate.set(log.date, [])
    byDate.get(log.date).push(log)
  }

  const series = []
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = shiftIsoDate(todayIso, -i)
    const dayLogs = byDate.get(date) || []
    const score = calcTodayScore(dayLogs)
    const count = dayLogs.filter(l => l.itemId !== 'no_refusal').length
    series.push({
      date,
      label: getShortDayLabel(date),
      isToday: i === 0,
      score,
      count,
      pct: Math.min(100, Math.round((score / DAILY_MAX_SCORE) * 100)),
    })
  }
  return series
}

function formatTimeWindow(hour) {
  if (hour >= 5 && hour < 12) return 'صبح (۵ تا ۱۲)'
  if (hour >= 12 && hour < 17) return 'ظهر و عصر (۱۲ تا ۱۷)'
  if (hour >= 17 && hour < 21) return 'غروب (۱۷ تا ۲۱)'
  return 'شب (۲۱ تا ۵)'
}

/**
 * Derives behavioral pattern insights from resistance logs.
 */
export function calcTemptationInsights(logs) {
  const resisted = Array.isArray(logs)
    ? logs.filter(log => log && log.itemId && log.itemId !== 'no_refusal')
    : []

  if (resisted.length === 0) {
    return {
      totalResistedCount: 0,
      totalSavedKcal: 0,
      topItem: null,
      topTrigger: null,
      peakWindowLabel: null,
    }
  }

  const itemCounts = {}
  const triggerCounts = {}
  const windowCounts = {}

  for (const log of resisted) {
    itemCounts[log.itemId] = (itemCounts[log.itemId] || 0) + 1
    if (log.triggerId && TRIGGER_BY_ID[log.triggerId]) {
      triggerCounts[log.triggerId] = (triggerCounts[log.triggerId] || 0) + 1
    }
    const hourStr = typeof log.time === 'string' ? log.time.split(':')[0] : null
    const hour = hourStr !== null ? Number(hourStr) : NaN
    if (Number.isFinite(hour) && hour >= 0 && hour <= 23) {
      const win = formatTimeWindow(hour)
      windowCounts[win] = (windowCounts[win] || 0) + 1
    }
  }

  const topItemEntry = Object.entries(itemCounts).sort((a, b) => b[1] - a[1])[0]
  const topTriggerEntry = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1])[0]
  const peakWindowEntry = Object.entries(windowCounts).sort((a, b) => b[1] - a[1])[0]

  return {
    totalResistedCount: resisted.length,
    totalSavedKcal: calcSavedCalories(resisted),
    topItem: topItemEntry
      ? { id: topItemEntry[0], label: ITEM_BY_ID[topItemEntry[0]]?.label || topItemEntry[0], count: topItemEntry[1] }
      : null,
    topTrigger: topTriggerEntry
      ? { id: topTriggerEntry[0], label: TRIGGER_BY_ID[topTriggerEntry[0]]?.label || topTriggerEntry[0], count: topTriggerEntry[1] }
      : null,
    peakWindowLabel: peakWindowEntry ? peakWindowEntry[0] : null,
  }
}
