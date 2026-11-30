import { isoOf, SATURDAY, startOfWeek } from '@shared/lib/i18n/format.js'

export const HEALTH_WEEKDAYS_FA = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']

export const HEALTH_WEEK_TICKS_FA = HEALTH_WEEKDAYS_FA.map((label, hour) => ({ label, hour }))
export const HEALTH_WEEK_AXIS = { start: 0, end: 6 }

export function healthWeekDates(iso, weekStart = SATURDAY) {
  const first = startOfWeek(iso, weekStart)
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(first)
    date.setDate(first.getDate() + index)
    return isoOf(date)
  })
}
