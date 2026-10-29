import { describe, it, expect } from 'vitest'
import {
  parseTimeToMinutes,
  formatMinutesToTime,
  calcSleepDurationMinutes,
  formatDurationFa,
  sleepOf,
  calculateSleepNeed,
  calculateSleepScore,
  calculateSleepDebtHistory,
  calculateSleepConsistency,
  calculateReadinessWithSleep,
  withSleepLogged,
  withNapAdded,
  withSleepDeleted,
  BASE_SLEEP_NEED_MINUTES,
} from './sleep-model.js'

describe('sleep-model', () => {
  describe('time calculation helpers', () => {
    it('parses 24h time strings to minutes from midnight', () => {
      expect(parseTimeToMinutes('00:00')).toBe(0)
      expect(parseTimeToMinutes('07:30')).toBe(450)
      expect(parseTimeToMinutes('23:45')).toBe(1425)
      expect(parseTimeToMinutes(null)).toBe(0)
    })

    it('formats minutes from midnight to HH:mm string', () => {
      expect(formatMinutesToTime(0)).toBe('00:00')
      expect(formatMinutesToTime(450)).toBe('07:30')
      expect(formatMinutesToTime(1425)).toBe('23:45')
      expect(formatMinutesToTime(1440)).toBe('00:00')
    })

    it('calculates sleep duration within same day', () => {
      expect(calcSleepDurationMinutes('01:00', '08:30')).toBe(450) // 7.5h
    })

    it('calculates sleep duration crossing midnight', () => {
      expect(calcSleepDurationMinutes('23:30', '07:15')).toBe(465) // 7h 45m
      expect(calcSleepDurationMinutes('22:00', '06:00')).toBe(480) // 8h
    })

    it('formats durations to Persian natural string', () => {
      expect(formatDurationFa(450)).toContain('ساعت')
      expect(formatDurationFa(45)).toContain('دقیقه')
    })
  })

  describe('sleepOf and immutable updates', () => {
    it('returns default unrecorded template when no data exists', () => {
      const s = sleepOf({}, '2026-10-15')
      expect(s.recorded).toBe(false)
      expect(s.totalMinutes).toBe(0)
    })

    it('logs sleep with withSleepLogged', () => {
      const initialS = {}
      const next = withSleepLogged(initialS, '2026-10-15', {
        bedTime: '23:00',
        wakeTime: '07:00',
        quality: 'excellent',
        factors: ['dark_room'],
      })

      const rec = sleepOf(next, '2026-10-15')
      expect(rec.recorded).toBe(true)
      expect(rec.mainMinutes).toBe(480) // 8h
      expect(rec.totalMinutes).toBe(480)
      expect(rec.quality).toBe('excellent')
      expect(rec.factors).toContain('dark_room')
    })

    it('adds nap duration with withNapAdded', () => {
      const initialS = withSleepLogged({}, '2026-10-15', {
        bedTime: '00:00',
        wakeTime: '07:00', // 7h = 420m
      })

      const withNap = withNapAdded(initialS, '2026-10-15', 30)
      const rec = sleepOf(withNap, '2026-10-15')
      expect(rec.napMinutes).toBe(30)
      expect(rec.totalMinutes).toBe(450) // 420 + 30 = 450
    })

    it('deletes sleep record with withSleepDeleted', () => {
      const logged = withSleepLogged({}, '2026-10-15', { bedTime: '23:00', wakeTime: '07:00' })
      const cleaned = withSleepDeleted(logged, '2026-10-15')
      expect(sleepOf(cleaned, '2026-10-15').recorded).toBe(false)
    })
  })

  describe('calculateSleepNeed (Strain Adaptive)', () => {
    it('returns baseline 450m when no workouts exist', () => {
      const res = calculateSleepNeed({}, '2026-10-15')
      expect(res.needMinutes).toBe(BASE_SLEEP_NEED_MINUTES)
    })

    it('increases sleep need when previous day had a heavy workout', () => {
      const S = {
        workouts: [
          {
            d: '2026-10-14',
            vol: 18000, // Heavy volume > 15,000kg
            ex: [{ sets: Array(12).fill({ rpe: 9 }) }], // High RPE
          },
        ],
      }

      const res = calculateSleepNeed(S, '2026-10-15')
      // Base (450) + Volume (>15k -> +45) + CNS high RPE (+15) = 510m (8.5 hours)
      expect(res.needMinutes).toBeGreaterThanOrEqual(510)
      expect(res.reasons.length).toBeGreaterThan(1)
    })
  })

  describe('calculateSleepScore', () => {
    it('returns score 0 for unrecorded entries', () => {
      expect(calculateSleepScore(null).score).toBe(0)
    })

    it('gives score >= 90 for full duration and excellent quality', () => {
      const entry = {
        mainMinutes: 480, // 8h
        napMinutes: 20,
        totalMinutes: 500,
        quality: 'excellent',
      }
      const evalRes = calculateSleepScore(entry, 480)
      expect(evalRes.score).toBeGreaterThanOrEqual(90)
      expect(evalRes.category).toBe('excellent')
    })

    it('gives lower score and poor category for severe sleep deficit', () => {
      const entry = {
        mainMinutes: 240, // 4 hours
        napMinutes: 0,
        totalMinutes: 240,
        quality: 'poor',
      }
      const evalRes = calculateSleepScore(entry, 480) // 50% of need
      expect(evalRes.score).toBeLessThan(60)
      expect(evalRes.category).toBe('poor')
    })
  })

  describe('calculateSleepDebtHistory', () => {
    it('evaluates cumulative debt across 7 days', () => {
      const S = {
        sleep: {
          '2026-10-13': { mainMinutes: 360, totalMinutes: 360, bedTime: '01:00', wakeTime: '07:00' }, // 90m debt
          '2026-10-14': { mainMinutes: 390, totalMinutes: 390, bedTime: '00:30', wakeTime: '07:00' }, // 60m debt
          '2026-10-15': { mainMinutes: 450, totalMinutes: 450, bedTime: '23:30', wakeTime: '07:00' },
        },
      }

      const history = calculateSleepDebtHistory(S, '2026-10-15', 7)
      expect(history.days.length).toBe(7)
      expect(history.totalRecordedDays).toBe(3)
      expect(history.cumulativeDebtMinutes).toBeGreaterThan(100)
    })
  })

  describe('calculateReadinessWithSleep (Deep Sync)', () => {
    it('promotes high readiness when sleep is optimal and restful', () => {
      const S = {
        sleep: {
          '2026-10-15': {
            mainMinutes: 510,
            napMinutes: 0,
            totalMinutes: 510,
            quality: 'excellent',
            bedTime: '23:00',
            wakeTime: '07:30',
          },
        },
      }

      const readiness = calculateReadinessWithSleep(S, '2026-10-15')
      expect(readiness.hasSleep).toBe(true)
      expect(readiness.score).toBeGreaterThanOrEqual(90)
      expect(readiness.tone).toBe('#10B981')
    })

    it('drops readiness score and warns about CNS deficit on poor sleep', () => {
      const S = {
        sleep: {
          '2026-10-15': {
            mainMinutes: 270, // 4.5 hours
            napMinutes: 0,
            totalMinutes: 270,
            quality: 'terrible',
            bedTime: '02:30',
            wakeTime: '07:00',
          },
        },
      }

      const readiness = calculateReadinessWithSleep(S, '2026-10-15')
      expect(readiness.hasSleep).toBe(true)
      expect(readiness.score).toBeLessThanOrEqual(68)
      expect(readiness.tone).toBe('#EF4444')
      expect(readiness.desc).toContain('کسری')
    })
  })
})
