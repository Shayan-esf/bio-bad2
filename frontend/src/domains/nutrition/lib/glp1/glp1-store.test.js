import { describe, it, expect } from 'vitest'
import {
  initialGlp1State,
  addGlp1Injection,
  addGlp1MealLog,
  getAggregatedProteinToday,
} from './glp1-store.js'

describe('glp1-store', () => {
  it('creates default initial state with safe defaults', () => {
    const s = initialGlp1State()
    expect(s.protocol.drugId).toBe('semaglutide')
    expect(s.injections).toEqual([])
    expect(s.mealLogs).toEqual([])
  })

  it('aggregates protein from all sources for the target date', () => {
    const mockState = {
      glp1: {
        mealLogs: [{ date: '2026-11-30', proteinEstimateGrams: 30 }],
      },
      calories: {
        days: {
          '2026-11-30': {
            lunch: [{ protein: 40 }],
          },
        },
      },
      nutrition: {
        logs: { '2026-11-30': { protein: 25 } },
      },
    }
    const total = getAggregatedProteinToday(mockState, '2026-11-30')
    expect(total).toBe(95) // 30 + 40 + 25
  })

  it('adds an injection and tracks the latest site', () => {
    const state = initialGlp1State()
    const updated = addGlp1Injection(state, {
      date: '2026-11-30T10:00:00Z',
      doseMg: 0.5,
      site: 'thigh_right',
      drugId: 'semaglutide',
    })
    expect(updated.injections).toHaveLength(1)
    expect(updated.protocol.lastSite).toBe('thigh_right')
  })
})
