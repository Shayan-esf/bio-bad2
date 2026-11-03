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
