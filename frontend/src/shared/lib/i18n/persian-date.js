// Iranian Solar Hijri (شمسی / جلالی) calendar utilities
import { baseLang, getLang } from './i18n-core.js'

export const isFaLang = () => baseLang(getLang()) === 'fa'

export const PERSIAN_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد',
  'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر',
  'دی', 'بهمن', 'اسفند',
]

export const PERSIAN_WEEKDAYS = [
  'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه',
]

// Single-letter abbreviated day names for mobile view
export const PERSIAN_WEEKDAYS_SHORT = [
  'ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش',
]

// 2-3 letter day abbreviations
export const PERSIAN_WEEKDAYS_MEDIUM = [
  'یک', 'دو', 'سه', 'چه', 'پنج', 'جم', 'شن',
]

export const toPersianDigits = n => String(n ?? '').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d])

export const toAsciiDigits = value => String(value ?? '')
  .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
  .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))

/**
 * Converts a JS Date or ISO string into Persian Solar Hijri components
 */
export function getPersianDate(input) {
  const d = typeof input === 'string' ? new Date(input + 'T12:00:00') : new Date(input)
  try {
    const parts = new Intl.DateTimeFormat('en-US-u-ca-persian', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(d)
    let year = 1405, month = 1, day = 1
    for (const p of parts) {
      if (p.type === 'year') year = parseInt(p.value, 10)
      if (p.type === 'month') month = parseInt(p.value, 10)
      if (p.type === 'day') day = parseInt(p.value, 10)
    }
    const dayOfWeek = d.getDay()
    return {
      year,
      month,
      day,
      monthName: PERSIAN_MONTHS[month - 1] || '',
      weekdayName: PERSIAN_WEEKDAYS[dayOfWeek] || '',
      dayOfWeek,
    }
  } catch {
    return {
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      day: d.getDate(),
      monthName: '',
      weekdayName: '',
      dayOfWeek: d.getDay(),
    }
  }
}

/**
 * Format full date in Persian: e.g. "شنبه، ۱۸ مهر ۱۴۰۵"
 */
export function formatPersianDateLong(input) {
  const p = getPersianDate(input)
  return `${p.weekdayName}، ${toPersianDigits(p.day)} ${p.monthName} ${toPersianDigits(p.year)}`
}

/**
 * Format short date in Persian: e.g. "۱۸ مهر"
 */
export function formatPersianDateShort(input) {
  const p = getPersianDate(input)
  return `${toPersianDigits(p.day)} ${p.monthName}`
}

/**
 * Format date as numeric Jalali: e.g. "۱۴۰۵/۰۲/۱۵"
 */
export function formatJalaliNumeric(input) {
  if (!input) return ''
  const p = getPersianDate(input)
  return toPersianDigits(`${p.year}/${String(p.month).padStart(2, '0')}/${String(p.day).padStart(2, '0')}`)
}

/**
 * Format date to standard Jalali string: e.g. "۱۸ مهر ۱۴۰۵"
 */
export function toJalaliDate(input) {
  if (!input) return ''
  const p = getPersianDate(input)
  return `${toPersianDigits(p.day)} ${p.monthName} ${toPersianDigits(p.year)}`
}

/**
 * Astronomical Jalali leap year check
 */
export function isJalaliLeapYear(jy) {
  const breaks = [
    -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097,
    2192, 2262, 2324, 2394, 2456, 3178,
  ]
  const bl = breaks.length
  let jp = breaks[0]
  let jm = 0
  let jump = 0
  for (let i = 1; i < bl; i += 1) {
    jm = breaks[i]
    jump = jm - jp
    if (jy < jm) break
    jp = jm
  }
  let n = jy - jp
  if (jump - n < 6) n = n - jump + ((jump + 4) / 33 | 0) * 33
  let leap = (((n + 1) % 33) - 1) % 4
  if (leap === -1) leap = 4
  return leap === 0
}

/**
 * Number of days in a specific Jalali month
 */
export function getDaysInJalaliMonth(year, month) {
  const m = Number(month)
  const y = Number(year)
  if (m >= 1 && m <= 6) return 31
  if (m >= 7 && m <= 11) return 30
  if (m === 12) return isJalaliLeapYear(y) ? 30 : 29
  return 30
}

/**
 * Calculates exact age from Jalali birth date components
 */
export function calculateAgeFromJalali(year, month, day, today = null) {
  const now = today || getPersianDate(new Date())
  const y = Number(year)
  const m = Number(month)
  const d = Number(day)

  if (!y || isNaN(y)) return 0

  let age = now.year - y
  if (now.month < m || (now.month === m && now.day < d)) {
    age -= 1
  }
  return Math.max(0, age)
}

/**
 * Parses Jalali date string into numeric { year, month, day }
 */
export function parseJalaliDate(input) {
  if (!input || typeof input !== 'string') return null
  const ascii = toAsciiDigits(input).trim()
  const match = ascii.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/)
  if (!match) return null

  const year = parseInt(match[1], 10)
  const month = parseInt(match[2], 10)
  const day = parseInt(match[3], 10)

  if (month < 1 || month > 12) return null
  const maxDays = getDaysInJalaliMonth(year, month)
  if (day < 1 || day > maxDays) return null

  return { year, month, day }
}

/**
 * Formats Jalali numeric date parts: YYYY/MM/DD
 */
export function formatJalaliDateParts(year, month, day) {
  return `${year}/${String(month).padStart(2, '0')}/${String(day).padStart(2, '0')}`
}


