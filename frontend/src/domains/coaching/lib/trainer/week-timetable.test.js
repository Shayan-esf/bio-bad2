import { describe, expect, it } from 'vitest'
import {
  buildWeeklyTimetable,
  parseClassDays,
  parseClassTime,
} from './week-timetable.js'

describe('parseClassDays', () => {
  it('reads explicit Persian weekday names', () => {
    expect(parseClassDays({ days: ['شنبه', 'سه‌شنبه'] })).toEqual(['sat', 'tue'])
    expect(parseClassDays({ days: ['یکشنبه', 'دوشنبه', 'چهارشنبه'] })).toEqual([
      'sun',
      'mon',
      'wed',
    ])
  })

  it('expands even/odd day groups from the schedule text', () => {
    expect(parseClassDays({ schedule: 'روزهای زوج • ۱۸:۳۰ الی ۲۰:۰۰' })).toEqual([
      'sat',
      'mon',
      'wed',
    ])
    expect(parseClassDays({ schedule: 'فردها ۱۰:۰۰' })).toEqual(['sun', 'tue'])
  })

  it('does not turn پنجشنبه into a weekend شنبه', () => {
    expect(parseClassDays({ days: ['پنجشنبه'] })).toEqual(['thu'])
  })
})

describe('parseClassTime', () => {
  it('reads a start and end range in Persian digits', () => {
    expect(parseClassTime({ schedule: 'روزهای فرد • ساعت ۱۸:۳۰ الی ۲۰:۰۰' })).toEqual({
      startMin: 18 * 60 + 30,
      endMin: 20 * 60,
    })
  })

  it('assumes a 90 minute session when only the start is known', () => {
    expect(parseClassTime({ schedule: 'زوج‌ها ۱۸:۳۰' })).toEqual({
      startMin: 18 * 60 + 30,
      endMin: 20 * 60,
    })
  })

  it('returns null without any time', () => {
    expect(parseClassTime({ title: 'بدون ساعت' })).toBeNull()
  })
})

describe('buildWeeklyTimetable', () => {
  const classes = [
    {
      id: 'c1',
      title: 'سانس هایپرتروفی',
      days: ['شنبه', 'دوشنبه', 'چهارشنبه'],
      time: '۰۸:۰۰ الی ۰۹:۳۰',
      capacity: 6,
      booked: 4,
    },
    {
      id: 'c2',
      title: 'کراس‌فیت عصر',
      schedule: '۱۷:۰۰ الی ۱۸:۳۰ • یکشنبه، سه‌شنبه',
      capacity: 8,
      booked: 8,
    },
  ]

  it('fills day cells and sorts rows by start time', () => {
    const { rows, todayId, stats } = buildWeeklyTimetable(classes, {
      now: new Date(2026, 10, 7), // 2026-11-07 is a Saturday
    })

    expect(todayId).toBe('sat')
    expect(rows).toHaveLength(2)
    expect(rows[0].startMin).toBe(8 * 60)
    expect(rows[0].cells.sat.map(item => item.id)).toEqual(['c1'])
    expect(rows[1].cells.sun.map(item => item.id)).toEqual(['c2'])
    expect(stats.weeklySessions).toBe(5)
    expect(stats.conflicts).toBe(0)
  })

  it('flags overlapping sessions and unparseable classes', () => {
    const { rows, stats, unscheduled } = buildWeeklyTimetable([
      { id: 'a', title: 'کلاس الف', days: ['شنبه'], time: '۱۰:۰۰ الی ۱۱:۰۰' },
      { id: 'b', title: 'کلاس ب', days: ['شنبه'], time: '۱۰:۰۰ الی ۱۱:۰۰' },
      { id: 'c', title: 'بدون زمان' },
    ])

    expect(rows).toHaveLength(1)
    expect(stats.conflicts).toBe(1)
    expect(unscheduled).toHaveLength(1)
  })
})
