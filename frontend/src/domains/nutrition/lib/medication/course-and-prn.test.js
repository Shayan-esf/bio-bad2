import { describe, it, expect } from 'vitest'
import { buildCourseWindow, courseProgress, normalizeTimes, reminderTimes, scheduledOn } from './schedule.js'
import { logPrnIntake, getPrn24hCount, removePrnEntry } from './prn-log.js'

describe('medication course window, multi-dose times & PRN 24h ceiling', () => {
  it('normalizes and deduplicates multi-dose times with single-time fallback', () => {
    expect(normalizeTimes(['16:00', '08:00', '16:00', 'bad', '00:00'])).toEqual(['00:00', '08:00', '16:00'])
    expect(reminderTimes({ times: ['20:00', '08:00'], time: '12:00' })).toEqual(['08:00', '20:00'])
    expect(reminderTimes({ time: '09:30' })).toEqual(['09:30'])
    expect(reminderTimes({})).toEqual([])
  })

  it('enforces startDate and endDate in scheduledOn and reports courseProgress', () => {
    const course = buildCourseWindow(7, '2026-12-20')
    expect(course).toEqual({ days: 7, startDate: '2026-12-20', endDate: '2026-12-26' })

    const row = { time: '08:00', days: [0, 1, 2, 3, 4, 5, 6], course }
    expect(scheduledOn(row, '2026-12-19')).toBe(false)
    expect(scheduledOn(row, '2026-12-22')).toBe(true)
    expect(scheduledOn(row, '2026-12-27')).toBe(false)

    const prog = courseProgress(row, '2026-12-22')
    expect(prog.day).toBe(3)
    expect(prog.total).toBe(7)
    expect(prog.remaining).toBe(4)
    expect(prog.finished).toBe(false)
  })

  it('tracks PRN intakes and flags 24-hour dose ceiling', () => {
    const now = Date.UTC(2026, 11, 22, 12, 0, 0)
    const preset = { presetId: 'cetirizine_10', nameFa: 'سیتریزین ۱۰', maxPer24h: 1 }

    const first = logPrnIntake(preset, now)
    expect(first.count24h).toBe(1)
    expect(first.atLimit).toBe(true)
    expect(first.overLimit).toBe(false)

    const second = logPrnIntake(preset, now + 60_000)
    expect(second.count24h).toBe(2)
    expect(second.overLimit).toBe(true)
    expect(getPrn24hCount(second.entries, 'cetirizine_10', now + 60_000)).toBe(2)

    const afterDelete = removePrnEntry(second.entries[0].id, now + 60_000)
    expect(getPrn24hCount(afterDelete, 'cetirizine_10', now + 60_000)).toBe(1)
  })
})
