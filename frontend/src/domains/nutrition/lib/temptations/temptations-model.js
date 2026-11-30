/**
 * Pure domain logic for Temptations Resistance Tracker (خوشمزه‌های وسوسه‌انگیز).
 * Manages 8 temptation categories, daily score limits (max 60 points/day), and statistics.
 */

export const DAILY_MAX_SCORE = 60
export const POINTS_PER_RESISTANCE = 15

export const TEMPTATION_ITEMS = Object.freeze([
  {
    id: 'fast_food',
    label: 'فست‌فود یا پیتزا',
    color: '#f43f5e',
    points: POINTS_PER_RESISTANCE,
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
    dotClass: 'bg-rose-400',
    ringClass: 'ring-rose-400/30',
    bgClass: 'bg-rose-50/50 dark:bg-rose-950/10',
    borderClass: 'border-rose-200/80 dark:border-rose-900/20',
  },
])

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
export function createTemptationLog(itemId, dateIso, timestamp = Date.now()) {
  const item = TEMPTATION_ITEMS.find(i => i.id === itemId)
  const d = new Date(timestamp)
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const time = `${hours}:${minutes}`

  return {
    id: `tm_${timestamp}_${Math.random().toString(36).slice(2, 7)}`,
    date: dateIso,
    time,
    timestamp,
    itemId,
    points: item ? item.points : 0,
    label: item ? item.label : itemId,
  }
}
