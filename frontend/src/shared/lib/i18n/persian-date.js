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

