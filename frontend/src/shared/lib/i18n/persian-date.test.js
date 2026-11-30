import { describe, expect, it } from 'vitest'
import {
  getPersianDate,
  formatPersianDateLong,
  formatPersianDateShort,
  toJalaliDate,
  toPersianDigits,
  PERSIAN_MONTHS,
  PERSIAN_WEEKDAYS,
  PERSIAN_WEEKDAYS_SHORT,
  PERSIAN_WEEKDAYS_MEDIUM,
  getDaysInJalaliMonth,
  calculateAgeFromJalali,
  parseJalaliDate,
  formatJalaliDateParts,
} from './persian-date.js'
import {
  getWeekdayLabels,
  effectiveWeekStart,
  SATURDAY,
  MONDAY,
  SUNDAY,
} from './format.js'

describe('persian-date utilities', () => {
  it('converts ASCII digits to Persian digits', () => {
    expect(toPersianDigits(1405)).toBe('۱۴۰۵')
    expect(toPersianDigits('2026-10-10')).toBe('۲۰۲۶-۱۰-۱۰')
  })

  it('accurately converts Nowruz 1405 date', () => {
    const p = getPersianDate('2026-03-21')
    expect(p.year).toBe(1405)
    expect(p.month).toBe(1)
    expect(p.day).toBe(1)
    expect(p.monthName).toBe('فروردین')
    expect(p.weekdayName).toBe('شنبه')
  })

  it('formats long and short Persian dates', () => {
    const long = formatPersianDateLong('2026-03-21')
    expect(long).toBe('شنبه، ۱ فروردین ۱۴۰۵')

    const short = formatPersianDateShort('2026-03-21')
    expect(short).toBe('۱ فروردین')

    const jalali = toJalaliDate('2026-03-21')
    expect(jalali).toBe('۱ فروردین ۱۴۰۵')
  })

  it('contains all 12 Persian months', () => {
    expect(PERSIAN_MONTHS).toHaveLength(12)
    expect(PERSIAN_MONTHS[0]).toBe('فروردین')
    expect(PERSIAN_MONTHS[11]).toBe('اسفند')
  })

  it('provides single-letter and medium Persian weekday abbreviations', () => {
    expect(PERSIAN_WEEKDAYS_SHORT).toEqual(['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'])
    expect(PERSIAN_WEEKDAYS_MEDIUM).toEqual(['یک', 'دو', 'سه', 'چه', 'پنج', 'جم', 'شن'])

    // Saturday is day index 6
    expect(PERSIAN_WEEKDAYS[6]).toBe('شنبه')
    expect(PERSIAN_WEEKDAYS_SHORT[6]).toBe('ش')
    expect(PERSIAN_WEEKDAYS_MEDIUM[6]).toBe('شن')

    // Friday is day index 5
    expect(PERSIAN_WEEKDAYS[5]).toBe('جمعه')
    expect(PERSIAN_WEEKDAYS_SHORT[5]).toBe('ج')
    expect(PERSIAN_WEEKDAYS_MEDIUM[5]).toBe('جم')
  })

  it('generates multi-lingual weekday labels with getWeekdayLabels', () => {
    // 2026-03-21 is Saturday (day 6)
    const faLabels = getWeekdayLabels('2026-03-21', 'fa')
    expect(faLabels.narrow).toBe('ش')
    expect(faLabels.short).toBe('شن')
    expect(faLabels.full).toBe('شنبه')

    const enLabels = getWeekdayLabels('2026-03-21', 'en')
    expect(enLabels.narrow).toBe('Sa')
    expect(enLabels.short).toBe('Sat')
    expect(enLabels.full).toBe('Saturday')
  })

  describe('birth date and age calculation helpers', () => {
    it('returns correct days in Jalali months', () => {
      // Months 1-6 have 31 days
      expect(getDaysInJalaliMonth(1403, 1)).toBe(31)
      expect(getDaysInJalaliMonth(1403, 6)).toBe(31)
      // Months 7-11 have 30 days
      expect(getDaysInJalaliMonth(1403, 7)).toBe(30)
      expect(getDaysInJalaliMonth(1403, 11)).toBe(30)
      // Month 12: 29 or 30 days
      expect(getDaysInJalaliMonth(1403, 12)).toBe(30) // 1403 is leap year
      expect(getDaysInJalaliMonth(1402, 12)).toBe(29) // 1402 is normal year
    })

    it('calculates age accurately based on today date', () => {
      const mockToday = { year: 1405, month: 6, day: 25 }
      // Born on the exact date 20 years ago -> 20
      expect(calculateAgeFromJalali(1385, 6, 25, mockToday)).toBe(20)
      // Birthday hasn't arrived yet this year (next month) -> 19
      expect(calculateAgeFromJalali(1385, 7, 1, mockToday)).toBe(19)
      // Birthday already passed this year (last month) -> 20
      expect(calculateAgeFromJalali(1385, 5, 20, mockToday)).toBe(20)
      // Birthday later this month -> 19
      expect(calculateAgeFromJalali(1385, 6, 26, mockToday)).toBe(19)
    })

    it('parses various Jalali date string formats', () => {
      expect(parseJalaliDate('1385/06/25')).toEqual({ year: 1385, month: 6, day: 25 })
      expect(parseJalaliDate('۱۳۸۵/۰۶/۲۵')).toEqual({ year: 1385, month: 6, day: 25 })
      expect(parseJalaliDate('1385-6-5')).toEqual({ year: 1385, month: 6, day: 5 })
      expect(parseJalaliDate('')).toBeNull()
      expect(parseJalaliDate(null)).toBeNull()
    })

    it('formats Jalali date parts into standard string', () => {
      expect(formatJalaliDateParts(1385, 6, 25)).toBe('1385/06/25')
      expect(formatJalaliDateParts(1385, 1, 5)).toBe('1385/01/05')
    })
  })

  it('determines effectiveWeekStart correctly based on settings and language', () => {
    // Default Persian starts on Saturday
    expect(effectiveWeekStart({}, 'fa')).toBe(SATURDAY)
    // Default English starts on Monday
    expect(effectiveWeekStart({}, 'en')).toBe(MONDAY)

    // User setting overrides default
    expect(effectiveWeekStart({ weekStart: SUNDAY }, 'fa')).toBe(SUNDAY)
    expect(effectiveWeekStart({ weekStart: MONDAY }, 'fa')).toBe(MONDAY)
    expect(effectiveWeekStart({ weekStart: SATURDAY }, 'en')).toBe(SATURDAY)
  })
})
