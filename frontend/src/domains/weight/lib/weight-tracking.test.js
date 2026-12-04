import { describe, expect, it } from 'vitest'
import { recentWeightComparison } from './weight-tracking.js'

describe('recentWeightComparison', () => {
  it('uses two consecutive seven-day windows across a month and excludes old and future data', () => {
    const rows = [
      { d: '2026-11-20', w: 200 }, { d: '2026-11-21', w: 83 }, { d: '2026-11-27', w: 81 },
      { d: '2026-11-28', w: 80 }, { d: '2026-12-04', w: 78 }, { d: '2026-12-05', w: 200 },
    ]
    expect(recentWeightComparison(rows, '2026-12-04')).toEqual({
      current: 79, previous: 82, recentCount: 2, previousCount: 2,
    })
  })

  it('represents an empty week as missing', () => {
    expect(recentWeightComparison([{ d: '2026-12-04', w: 78 }], '2026-12-04')).toEqual({
      current: 78, previous: null, recentCount: 1, previousCount: 0,
    })
  })
})
