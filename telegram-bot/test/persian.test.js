import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  toPersianDigits, toLatinDigits, jalaliOf, formatJalaliLong, formatJalaliShort,
  weekdayName, minutesLabel, PERSIAN_MONTHS, PERSIAN_WEEKDAYS
} from '../lib/persian.js'

test('Persian and ASCII digits round-trip', () => {
  assert.equal(toPersianDigits('0123456789'), '۰۱۲۳۴۵۶۷۸۹')
  assert.equal(toLatinDigits('۰۱۲۳۴۵۶۷۸۹'), '0123456789')
  assert.equal(toLatinDigits('٠١٢٣٤٥٦٧٨٩'), '0123456789')
  assert.equal(toLatinDigits('۱۸:۳۰'), '18:30')
  assert.equal(toPersianDigits('18:30'), '۱۸:۳۰')
  assert.equal(toPersianDigits(null), '')
  assert.equal(toPersianDigits(0), '۰')
})

test('Jalali conversion matches the app for a known date', () => {
  // 2026-10-10 is 18 Mehr 1405 in the Solar Hijri calendar.
  const p = jalaliOf('2026-10-10')
  assert.equal(p.year, 1405)
  assert.equal(p.month, 7)
  assert.equal(p.day, 18)
  assert.equal(p.monthName, PERSIAN_MONTHS[6])
})

test('Nowruz lands on 1 Farvardin', () => {
  const p = jalaliOf('2026-03-21')
  assert.deepEqual([p.year, p.month, p.day], [1405, 1, 1])
})

test('2026-10-10 is a Saturday', () => {
  assert.equal(jalaliOf('2026-10-10').dayOfWeek, 6)
  assert.equal(weekdayName('2026-10-10'), PERSIAN_WEEKDAYS[6])
})

test('long and short Jalali formatting', () => {
  assert.equal(formatJalaliShort('2026-10-10'), '۱۸ مهر')
  assert.match(formatJalaliLong('2026-10-10'), /^شنبه، ۱۸ مهر ۱۴۰۵$/)
})

test('a date is read at local noon, so no timezone can move it a day', () => {
  // The same calendar day regardless of the runner's zone — the 'T12:00:00' read is the guard.
  assert.equal(formatJalaliShort('2026-01-01'), '۱۱ دی')
})

test('minutesLabel reads naturally at both scales', () => {
  assert.equal(minutesLabel(45), '۴۵ دقیقه')
  assert.equal(minutesLabel(60), '۱ ساعت')
  assert.equal(minutesLabel(75), '۱ ساعت و ۱۵ دقیقه')
  assert.equal(minutesLabel(-5), '')
  assert.equal(minutesLabel(NaN), '')
  assert.equal(minutesLabel(0), '۰ دقیقه')
})