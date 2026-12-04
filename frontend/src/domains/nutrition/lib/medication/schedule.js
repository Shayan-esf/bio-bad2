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

/** `Date#getDay()` for an ISO date (`YYYY-MM-DD`), read at local noon so DST cannot shift it. */
export function weekdayOf(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null
  const day = new Date(iso + 'T12:00:00').getDay()
  return Number.isInteger(day) ? day : null
}

/** Whether a reminder belongs on the given calendar date. A time-less row is always shown. */
export function scheduledOn(row, iso) {
  if (!row?.time) return true
  const day = weekdayOf(iso)
  return day === null ? true : reminderDays(row).includes(day)
}

/** True when the reminder repeats every day (or carries no explicit days). */
export const everyDay = row => reminderDays(row).length === 7
