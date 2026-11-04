// Persian (fa) presentation helpers, pure and dependency-free so they can be unit-tested without
// a network or a DOM. The calendar work matches frontend/src/shared/lib/i18n/persian-date.js: the
// Intl Persian calendar, not a hand-rolled Jalali algorithm, so a date the app shows and a date the
// bot shows are the same day.

export const PERSIAN_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد',
  'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر',
  'دی', 'بهمن', 'اسفند'
]

// index === Date#getDay(): 0 is Sunday.
export const PERSIAN_WEEKDAYS = [
  'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'
]

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

/** Every ASCII digit in `value` becomes its Persian counterpart. */
export const toPersianDigits = value => String(value ?? '').replace(/\d/g, d => PERSIAN_DIGITS[d])

/** Persian and Arabic digits back to ASCII, so a stored '۱۸:۳۰' can be parsed. */
export function toLatinDigits(value) {
  let s = String(value ?? '')
  for (let i = 0; i < 10; i++) {
    s = s.replaceAll(PERSIAN_DIGITS[i], String(i)).replaceAll(ARABIC_DIGITS[i], String(i))
  }
  return s
}

/**
 * Jalali components for a Date or an ISO date string (`YYYY-MM-DD`, read at local noon so a
 * timezone shift cannot move it a day).
 */
export function jalaliOf(input) {
  const d = typeof input === 'string' ? new Date(input + 'T12:00:00') : new Date(input)
  try {
    const parts = new Intl.DateTimeFormat('en-US-u-ca-persian', {
      year: 'numeric', month: 'numeric', day: 'numeric'
    }).formatToParts(d)
    let year = 0
    let month = 0
    let day = 0
    for (const p of parts) {
      if (p.type === 'year') year = parseInt(p.value, 10)
      if (p.type === 'month') month = parseInt(p.value, 10)
      if (p.type === 'day') day = parseInt(p.value, 10)
    }
    return { year, month, day, monthName: PERSIAN_MONTHS[month - 1] || '', dayOfWeek: d.getDay() }
  } catch {
    return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), monthName: '', dayOfWeek: d.getDay() }
  }
}

/** "شنبه، ۱۸ مهر ۱۴۰۵" */
export function formatJalaliLong(input) {
  const p = jalaliOf(input)
  const weekday = PERSIAN_WEEKDAYS[p.dayOfWeek] || ''
  return `${weekday}، ${toPersianDigits(p.day)} ${p.monthName} ${toPersianDigits(p.year)}`.trim()
}

/** "۱۸ مهر ۱۴۰۵" */
export function formatJalaliShort(input) {
  const p = jalaliOf(input)
  return `${toPersianDigits(p.day)} ${p.monthName}`.trim()
}

/** The weekday name alone: "شنبه" */
export const weekdayName = input => PERSIAN_WEEKDAYS[jalaliOf(input).dayOfWeek] || ''

/**
 * "۶۰ دقیقه دیگر" style countdown, used by the class reminder. Kept plain: a rounded number of
 * minutes reads better in a notification than a clock time the athlete has to compare.
 */
export function minutesLabel(minutes) {
  if (!Number.isFinite(minutes) || minutes < 0) return ''
  if (minutes < 60) return `${toPersianDigits(minutes)} دقیقه`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  const h = `${toPersianDigits(hours)} ساعت`
  return rest ? `${h} و ${toPersianDigits(rest)} دقیقه` : h
}