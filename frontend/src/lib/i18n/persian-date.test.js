import { describe, expect, it } from 'vitest'
import {
  getPersianDate,
  formatPersianDateLong,
  formatPersianDateShort,
  toPersianDigits,
  PERSIAN_MONTHS,
} from './persian-date.js'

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
  })

  it('contains all 12 Persian months', () => {
    expect(PERSIAN_MONTHS).toHaveLength(12)
    expect(PERSIAN_MONTHS[0]).toBe('فروردین')
    expect(PERSIAN_MONTHS[11]).toBe('اسفند')
  })
})
