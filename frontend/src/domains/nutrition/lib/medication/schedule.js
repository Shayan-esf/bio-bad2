/**
 * Weekly schedule for a medication reminder.
 *
 * Days use `Date#getDay()` indices (0 = Sunday … 6 = Saturday) so they line up with the
 * rest of the app's weekday helpers (`weekOrder`, `getWeekdayLabels`) without a second
 * numbering to translate. A reminder without `days` (older rows, or one with no time at
 * all) is treated as every day, which keeps the previous "daily reminder" behaviour.
 */
export const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6]

export function validDays(days) {
  if (!Array.isArray(days)) return [...ALL_DAYS]
  const unique = [...new Set(days.filter(day => Number.isInteger(day) && day >= 0 && day <= 6))].sort((a, b) => a - b)
  return unique.length ? unique : [...ALL_DAYS]
}

/** The days a reminder fires on, defaulting to all seven. */
export const reminderDays = row => validDays(row?.days)

export const validTime = value => typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)

/** Deduplicate, validate, sort and cap multi-dose HH:MM times (max 6 per day). */
export function normalizeTimes(times, fallbackTime = null) {
  const raw = Array.isArray(times) ? times : (validTime(fallbackTime) ? [fallbackTime] : [])
  const unique = [...new Set(raw.filter(validTime))].sort()
  return unique.slice(0, 6)
}

/** All scheduled HH:MM dose times for a reminder row (backward-compatible with single `time`). */
export function reminderTimes(row) {
  if (Array.isArray(row?.times) && row.times.length > 0) {
    return normalizeTimes(row.times)
  }
  return validTime(row?.time) ? [row.time] : []
}

/** `Date#getDay()` for an ISO date (`YYYY-MM-DD`), read at local noon so DST cannot shift it. */
export function weekdayOf(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null
  const day = new Date(iso + 'T12:00:00').getDay()
  return Number.isInteger(day) ? day : null
}

/**
 * Build a finite medication course window (`{ days, startDate, endDate }`) from a start ISO date.
 */
export function buildCourseWindow(days, startIso) {
  const n = Math.round(Number(days))
  if (!Number.isFinite(n) || n < 1 || n > 365) return null
  const start = typeof startIso === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(startIso)
    ? startIso
    : new Date().toISOString().slice(0, 10)
  const d = new Date(start + 'T12:00:00')
  d.setDate(d.getDate() + n - 1)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return { days: n, startDate: start, endDate: `${y}-${m}-${day}` }
}

/**
 * Returns course progress `{ day, total, remaining, finished }` for a given ISO date, or null if permanent.
 */
export function courseProgress(row, iso) {
  const c = row?.course
  if (!c || !c.startDate || !c.endDate || !c.days) return null
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null
  const startMs = Date.parse(c.startDate + 'T12:00:00')
  const curMs = Date.parse(iso + 'T12:00:00')
  const day = Math.floor((curMs - startMs) / 86400000) + 1
  const total = Number(c.days) || 1
  return {
    day: Math.max(1, Math.min(total, day)),
    total,
    remaining: Math.max(0, total - Math.max(0, day)),
    finished: iso > c.endDate,
    notStarted: iso < c.startDate,
  }
}

/** Whether a reminder belongs on the given calendar date. Respects optional finite course dates. */
export function scheduledOn(row, iso) {
  if (row?.course?.startDate && typeof iso === 'string' && iso < row.course.startDate) return false
  if (row?.course?.endDate && typeof iso === 'string' && iso > row.course.endDate) return false
  if (!row?.time) return true
  const day = weekdayOf(iso)
  return day === null ? true : reminderDays(row).includes(day)
}

/** True when the reminder repeats every day (or carries no explicit days). */
export const everyDay = row => reminderDays(row).length === 7
