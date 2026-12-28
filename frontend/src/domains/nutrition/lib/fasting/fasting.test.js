import { afterEach, beforeEach, describe, it, expect } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import {
  FASTING_ADDON_ID,
  FASTING_PROTOCOLS,
  DEFAULT_FASTING_STATE,
  normalizeFasting,
  fastingEnabled,
  isDietStyleFasting,
  protocolById,
  parseHHmm,
  startTimeForTodayAt,
  fastingWindow,
  formatClock,
  fmtHMS,
  fmtHM,
  getAutophagyPhase,
} from './fasting.js'

const at = (...args) => new Date(...args).getTime()
// Monday 2026-05-11, local time.
const NOW = at(2026, 4, 11, 22, 30)

beforeEach(() => { _setLangState('fa', null, null, null) })
afterEach(() => { _setLangState('en', null, null, null) })

describe('fasting protocols', () => {
  it('offers seven protocols, each a full 24-hour day', () => {
    expect(FASTING_PROTOCOLS).toHaveLength(7)
    for (const p of FASTING_PROTOCOLS) {
      expect(p.fastHours + p.eatHours).toBe(24)
      expect(p.fastHours).toBeGreaterThan(0)
      expect(p.durationDays).toBe(30)
    }
    expect(new Set(FASTING_PROTOCOLS.map(p => p.id)).size).toBe(7)
  })

  it('falls back to the standard protocol for an unknown id', () => {
    expect(protocolById('bogus').id).toBe('16_8_no_breakfast')
    expect(protocolById('18_6').fastHours).toBe(18)
  })
})

describe('normalizeFasting', () => {
  it('fills defaults for an empty or missing blob', () => {
    expect(normalizeFasting()).toEqual(DEFAULT_FASTING_STATE)
    expect(normalizeFasting(null)).toEqual(DEFAULT_FASTING_STATE)
    expect(normalizeFasting({})).toEqual(DEFAULT_FASTING_STATE)
  })

  it('keeps the legacy { protocol, isFasting, startTime } blob', () => {
    expect(normalizeFasting({ protocol: '18_6', isFasting: false, startTime: 1000 })).toEqual({
      protocol: '18_6',
      isFasting: false,
      startTime: 1000,
      reminder: false,
      history: [],
      plan: {},
    })
  })

  it('rejects a bogus protocol and a non-numeric start', () => {
    expect(normalizeFasting({ protocol: 'bogus', startTime: 'x' })).toEqual(DEFAULT_FASTING_STATE)
    expect(normalizeFasting({ startTime: -5 }).startTime).toBeNull()
  })
})

describe('fastingEnabled', () => {
  it('is on when the addon is active, even with no diet style', () => {
    expect(fastingEnabled({ addons: { [FASTING_ADDON_ID]: 'active' } }, null)).toBe(true)
  })

  it('lets an explicit disable win over the legacy diet style', () => {
    expect(
      fastingEnabled({ addons: { [FASTING_ADDON_ID]: 'disabled' }, profile: { dietaryStyle: 'fasting' } })
    ).toBe(false)
    expect(
      fastingEnabled({ addons: { [FASTING_ADDON_ID]: 'removed' }, profile: { dietaryStyle: 'fasting' } })
    ).toBe(false)
  })

  it('keeps the legacy dietary-style gate when the addon was never touched', () => {
    expect(fastingEnabled({}, { dietaryStyle: 'fasting' })).toBe(true)
    expect(fastingEnabled({ profile: { dietaryStyle: 'fasting' } })).toBe(true)
    expect(fastingEnabled({ dietPlan: { style: 'fasting' } })).toBe(true)
    expect(isDietStyleFasting({ dietStyle: 'fasting' }, {})).toBe(true)
  })

  it('is off when neither the addon nor a diet style says fasting', () => {
    expect(fastingEnabled({})).toBe(false)
    expect(fastingEnabled(undefined)).toBe(false)
    expect(fastingEnabled({ profile: { dietaryStyle: 'balanced' } }, { dietaryStyle: 'keto' })).toBe(false)
  })
})

describe('parseHHmm', () => {
  it('parses 24-hour strings', () => {
    expect(parseHHmm('20:00')).toBe(20 * 60)
    expect(parseHHmm('7:05')).toBe(7 * 60 + 5)
    expect(parseHHmm('24:00')).toBeNull()
    expect(parseHHmm('9:75')).toBeNull()
    expect(parseHHmm('nope')).toBeNull()
  })
})

describe('startTimeForTodayAt', () => {
  it('uses today when the clock time has already passed', () => {
    expect(startTimeForTodayAt(20 * 60, NOW)).toBe(at(2026, 4, 11, 20, 0))
  })

  it('uses yesterday when the clock time has not arrived', () => {
    expect(startTimeForTodayAt(23 * 60, NOW)).toBe(at(2026, 4, 10, 23, 0))
  })

  it('clamps a time inside the tolerance to now', () => {
    expect(startTimeForTodayAt(22 * 60 + 32, NOW)).toBe(NOW)
  })
})

describe('fastingWindow', () => {
  it('returns idle without a start time', () => {
    const w = fastingWindow({ protocol: '16_8', isFasting: true }, NOW)
    expect(w.status).toBe('idle')
    expect(w.phase).toBeNull()
    expect(w.elapsedMs).toBe(0)
    expect(w.remainingMs).toBe(0)
  })

  it('treats eating mode with no start time as idle, not as a running window', () => {
    expect(fastingWindow({ isFasting: false }, NOW).status).toBe('idle')
  })

  it('computes a fasting window across midnight', () => {
    const start = at(2026, 4, 10, 20, 0)
    const w = fastingWindow({ protocol: '16_8', isFasting: true, startTime: start }, at(2026, 4, 10, 22, 0))
    expect(w.phase).toBe('fast')
    expect(w.status).toBe('fasting')
    expect(w.elapsedMs).toBe(2 * 3600000)
    expect(w.remainingMs).toBe(14 * 3600000)
    expect(w.endMs).toBe(at(2026, 4, 11, 12, 0))
    expect(w.eatEndMs).toBe(at(2026, 4, 11, 20, 0))
    expect(w.pct).toBe(13)
    expect(w.goalReached).toBe(false)
    expect(w.isStale).toBe(false)
  })

  it('reaches the goal once the target hours have passed', () => {
    const start = at(2026, 4, 10, 20, 0)
    const w = fastingWindow({ protocol: '16_8', isFasting: true, startTime: start }, at(2026, 4, 11, 13, 0))
    expect(w.status).toBe('goal')
    expect(w.goalReached).toBe(true)
    expect(w.remainingMs).toBe(0)
    expect(w.pct).toBe(100)
    expect(w.overtimeMs).toBe(3600000)
    expect(w.isStale).toBe(false)
  })

  it('flags a fast left open for more than 26 hours', () => {
    const w = fastingWindow({ protocol: '16_8', isFasting: true, startTime: at(2026, 4, 8, 20, 0) }, NOW)
    expect(w.status).toBe('stale')
    expect(w.isStale).toBe(true)
    expect(w.pct).toBe(100)
  })

  it('counts the eating window from when the fast was ended', () => {
    const start = at(2026, 4, 11, 12, 0)
    const w = fastingWindow({ protocol: '16_8', isFasting: false, startTime: start }, at(2026, 4, 11, 18, 0))
    expect(w.phase).toBe('eat')
    expect(w.status).toBe('eating')
    expect(w.remainingMs).toBe(2 * 3600000)
    expect(w.eatEndMs).toBe(at(2026, 4, 11, 20, 0))
  })

  it('marks the eating window over when it has passed', () => {
    const w = fastingWindow(
      { protocol: '16_8', isFasting: false, startTime: at(2026, 4, 11, 12, 0) },
      at(2026, 4, 11, 21, 0)
    )
    expect(w.status).toBe('eatingOver')
    expect(w.goalReached).toBe(true)
    expect(w.pct).toBe(100)
  })
})

describe('clock formatting', () => {
  it('labels the next calendar day as tomorrow', () => {
    const c = formatClock(at(2026, 4, 12, 12, 0), { nowMs: NOW })
    expect(c).toEqual({ time: '۱۲:۰۰', dayOffset: 1, dayLabel: 'فردا', text: '۱۲:۰۰ فردا' })
  })

  it('labels the previous calendar day as yesterday', () => {
    const c = formatClock(at(2026, 4, 10, 20, 0), { nowMs: NOW })
    expect(c.dayOffset).toBe(-1)
    expect(c.dayLabel).toBe('دیروز')
    expect(c.text).toBe('۲۰:۰۰ دیروز')
  })

  it('omits the label for the same day and uses latin digits in English', () => {
    expect(formatClock(at(2026, 4, 11, 8, 5), { nowMs: NOW }).text).toBe('۰۸:۰۵')
    expect(formatClock(at(2026, 4, 11, 8, 5), { nowMs: NOW }).dayLabel).toBe('')
    _setLangState('en', null, null, null)
    expect(formatClock(at(2026, 4, 12, 12, 0), { nowMs: NOW, isFa: false }).text).toBe('12:00 Tomorrow')
  })

  it('formats durations', () => {
    expect(fmtHMS(2 * 3600000 + 5 * 60000 + 7000)).toBe('۰۲:۰۵:۰۷')
    expect(fmtHMS(2 * 3600000 + 5 * 60000 + 7000, false)).toBe('02:05:07')
    expect(fmtHM(14 * 3600000 + 30 * 60000)).toBe('۱۴:۳۰')
  })
})

describe('autophagy phases', () => {
  it('moves through five phases as the fast lengthens', () => {
    expect(getAutophagyPhase(1).phase).toBe(1)
    expect(getAutophagyPhase(5).phase).toBe(2)
    expect(getAutophagyPhase(10).phase).toBe(3)
    expect(getAutophagyPhase(14).phase).toBe(4)
    expect(getAutophagyPhase(20).phase).toBe(5)
  })
})
