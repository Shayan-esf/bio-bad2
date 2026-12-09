import { describe, it, expect } from 'vitest'
import { applyPendingWidgetLogs } from './widgets-bridge.js'

describe('widgets-bridge pending nutrition logs', () => {
  it('applies offline +250ml water and +24g protein logs into BioPad state', () => {
    const S = {
      calories: { waterGlassesByDate: { '2026-12-09': 2 }, days: {} },
      nutrition: { logs: { '2026-12-09': { protein: 30 } } },
    }
    const applied = applyPendingWidgetLogs(S, [
      { kind: 'water', day: '2026-12-09', amount: 250 },
      { kind: 'water', day: '2026-12-09', amount: 250 },
      { kind: 'protein', day: '2026-12-09', amount: 24 },
    ], '2026-12-09')

    expect(applied).toBe(3)
    expect(S.calories.waterGlassesByDate['2026-12-09']).toBe(4)
    expect(S.nutrition.logs['2026-12-09'].protein).toBe(54)
  })

  it('returns 0 when entries list is empty', () => {
    const S = {}
    expect(applyPendingWidgetLogs(S, [])).toBe(0)
  })
})
