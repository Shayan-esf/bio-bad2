import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  localParts, minutesOfDay, minutesUntil, isoDaysFrom, persianWeekdayIndex,
  classDatesFrom, inWindow, DEFAULT_TZ
} from '../lib/schedule.js'

// A fixed instant: 2026-10-10T15:00:00Z is 18:30 in Tehran (UTC+03:30, no DST since 2022).
const NOW = new Date('2026-10-10T15:00:00Z')

test('localParts reports Tehran wall clock, not UTC', () => {
  const p = localParts(NOW)
  assert.equal(p.iso, '2026-10-10')
  assert.equal(p.hhmm, '18:30')
  assert.equal(p.minutes, 18 * 60 + 30)
  assert.equal(p.weekday, 6) // Saturday
})

test('localParts honours an explicit zone', () => {
  assert.equal(localParts(NOW, 'UTC').hhmm, '15:00')
  assert.equal(localParts(NOW, DEFAULT_TZ).hhmm, '18:30')
})

test('midnight is 00:00, not 24:00', () => {
  // 2026-10-10T20:30:00Z is 00:00 on the 11th in Tehran.
  const p = localParts(new Date('2026-10-10T20:30:00Z'))
  assert.equal(p.iso, '2026-10-11')
  assert.equal(p.hhmm, '00:00')
  assert.equal(p.minutes, 0)
})

test('minutesOfDay parses both digit systems and rejects nonsense', () => {
  assert.equal(minutesOfDay('18:30'), 1110)
  assert.equal(minutesOfDay('۱۸:۳۰'), 1110)
  assert.equal(minutesOfDay('09:05'), 545)
  assert.ok(Number.isNaN(minutesOfDay('25:00')))
  assert.ok(Number.isNaN(minutesOfDay('18:75')))
  assert.ok(Number.isNaN(minutesOfDay('')))
  assert.ok(Number.isNaN(minutesOfDay(null)))
})

test('minutesUntil counts down within the same day', () => {
  // Now 18:30, class at 19:30 today → 60 minutes.
  assert.equal(minutesUntil(NOW, '2026-10-10', '19:30'), 60)
  // Class already started → negative.
  assert.equal(minutesUntil(NOW, '2026-10-10', '18:00'), -30)
})

test('minutesUntil crosses midnight correctly', () => {
  // Now 18:30 on the 10th; class at 01:00 on the 11th → 6.5 h = 390 minutes.
  assert.equal(minutesUntil(NOW, '2026-10-11', '01:00'), 390)
  // The previous day is negative.
  assert.equal(minutesUntil(NOW, '2026-10-09', '20:00'), -1350)
})

test('isoDaysFrom is inclusive and contiguous', () => {
  assert.deepEqual(isoDaysFrom('2026-10-30', 3), ['2026-10-30', '2026-10-31', '2026-11-01'])
})

test('persianWeekdayIndex maps Saturday to 0, matching the gym seed', () => {
  // The seed rows use daysIdx [0,2,4] for ['شنبه','دوشنبه','چهارشنبه'].
  assert.equal(persianWeekdayIndex('2026-10-10'), 0) // Saturday
  assert.equal(persianWeekdayIndex('2026-10-12'), 2) // Monday
  assert.equal(persianWeekdayIndex('2026-10-14'), 4) // Wednesday
  assert.equal(persianWeekdayIndex('2026-10-11'), 1) // Sunday
  assert.equal(persianWeekdayIndex('2026-10-16'), 6) // Friday
})

test('persianWeekdayIndex agrees with PERSIAN_WEEKDAYS order', () => {
  // PERSIAN_WEEKDAYS is indexed by Date#getDay() (0 = Sunday). The gym index is its rotation.
  const iso = '2026-10-10' // Saturday
  assert.equal(new Date(iso + 'T12:00:00Z').getUTCDay(), 6)
  assert.equal(persianWeekdayIndex(iso), 0)
})

test('classDatesFrom finds the meeting days the seed describes', () => {
  const dates = classDatesFrom('2026-10-10', [0, 2, 4], 7)
  assert.deepEqual(dates, ['2026-10-10', '2026-10-12', '2026-10-14'])
})

test('classDatesFrom with no days is empty, not every day', () => {
  assert.deepEqual(classDatesFrom('2026-10-10', [], 7), [])
  assert.deepEqual(classDatesFrom('2026-10-10', null, 7), [])
  assert.deepEqual(classDatesFrom('2026-10-10', [9, -1], 7), [])
})

test('inWindow is inclusive on both ends and rejects NaN', () => {
  assert.equal(inWindow(60, 60, 75), true)
  assert.equal(inWindow(75, 60, 75), true)
  assert.equal(inWindow(59, 60, 75), false)
  assert.equal(inWindow(NaN, 60, 75), false)
})

test('a class across midnight is still inside its reminder window', () => {
  // Now 23:30, class at 00:30 next day → 60 minutes, inside [60, 75].
  const late = new Date('2026-10-10T20:00:00Z') // 23:30 Tehran
  const m = minutesUntil(late, '2026-10-11', '00:30')
  assert.equal(m, 60)
  assert.equal(inWindow(m, 60, 75), true)
})