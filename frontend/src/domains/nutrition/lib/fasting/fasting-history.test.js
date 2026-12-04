import { describe, expect, it } from 'vitest'
import { fastingHistoryEntries, fastingHistoryReport } from './fasting-history.js'

const hour = 3600000
const now = new Date(2026, 11, 3, 12).getTime()
const entry = (day, length, protocol) => {
  const endMs = new Date(2026, 11, day, 9).getTime()
  return { startMs: endMs - length * hour, endMs, protocol }
}

describe('fasting history report', () => {
  it('uses each session goal and separates current and previous periods by local end date', () => {
    const entries = fastingHistoryEntries([
      entry(3, 14, '14_10'),
      entry(3, 16, '18_6'),
      entry(1, 15, 'unknown'),
      entry(-4, 12, '14_10'),
      entry(4, 16, '16_8'),
      null,
    ])
    const report = fastingHistoryReport(entries, 7, now)
    expect(report).toMatchObject({ count: 3, average: 15 * hour, goalCount: 1, knownGoals: 2 })
    expect(report.previous).toMatchObject({ count: 1, average: 12 * hour })
    expect(report.buckets.at(-1)).toMatchObject({ count: 2, average: 15 * hour, goalCount: 1 })
    expect(report.buckets.at(-2)).toMatchObject({ count: 0, average: null })
  })

  it('covers the entire period in every chart range', () => {
    for (const days of [7, 30, 90]) {
      const oldest = entry(4 - days, 16, '16_8')
      const outside = entry(3 - days, 16, '16_8')
      const report = fastingHistoryReport(fastingHistoryEntries([oldest, outside]), days, now)
      expect(report.count).toBe(1)
      expect(report.buckets[0].count).toBe(1)
      expect(report.previous.count).toBe(1)
    }
  })
})
