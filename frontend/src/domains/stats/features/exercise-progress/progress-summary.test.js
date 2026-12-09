import { describe, expect, it } from 'vitest'
import { exerciseRecordsOf } from '../../lib/history-records.js'
import { chartPointsInRange, recentStrengthInsights, strengthBalanceSummary, weightedPersonalRecords, workoutWeekSummary } from './progress-summary.js'

const set = (w, overrides = {}) => ({ w, r: 5, mode: 'reps', done: true, ...overrides })
const entry = (id, ...sets) => ({ id, sets })
const workout = (d, ...entries) => ({ d, entries })

describe('exercise progress summary', () => {
  it('uses the Saturday week and compares the best estimates in two 28-day periods', () => {
    const state = {
      unit: 'kg',
      workouts: [
        workout('2026-10-14', entry('0025', set(160))),
        workout('2026-11-10', entry('0025', set(80))),
        workout('2026-12-05', entry('0025', set(88), set(120, { phase: 'warmup' }), set(120, { done: false }))),
        workout('2026-12-08', entry('0652', set(0))),
        workout('2026-12-10', entry('0025', set(150))),
      ],
    }
    const summary = workoutWeekSummary(state.workouts, '2026-12-09', 6, 0)
    expect(summary.days.map(day => day.sets)).toEqual([1, 0, 0, 1, 0, 0, 0])
    expect(summary.total).toBe(2)
    expect(summary.sessions).toBe(2)
    const insights = recentStrengthInsights(state, exerciseRecordsOf(state, state.workouts), '2026-12-09')
    expect([insights.push, insights.pull]).toEqual([1, 1])
    expect(insights.gain).toMatchObject({ id: '0025', percent: 10 })
  })

  it('only compares elapsed weekdays this week and allows review of a full past week', () => {
    const workouts = [
      workout('2026-11-28', entry('0025', set(50))),
      workout('2026-12-03', entry('0025', set(55), set(55))),
      workout('2026-12-05', entry('0025', set(60))),
    ]
    expect(workoutWeekSummary(workouts, '2026-12-09', 6, 0)).toMatchObject({ total: 1, priorSets: 1, hasOlderWeeks: true })
    expect(workoutWeekSummary(workouts, '2026-12-09', 6, 1)).toMatchObject({ total: 3, priorSets: 0, hasOlderWeeks: false })
  })

  it('includes both boundaries of the selected date range', () => {
    const points = ['2026-11-09', '2026-11-10', '2026-12-09', '2026-12-10'].map(d => ({ d }))
    expect(chartPointsInRange(points, 30, '2026-12-09')).toEqual(points.slice(1, 3))
    expect(chartPointsInRange(points, 0, '2026-12-09')).toBe(points)
  })

  it('compares benchmark lifts in profile units and leaves a missing anchor unscored', () => {
    const state = {
      unit: 'lb',
      balanceTemplate: 'thibaudeauPowerlifting',
      workouts: [workout('2026-12-05', entry('0043', set(200, { r: 1 })), entry('0025', set(140, { r: 1 })))],
    }
    const summary = strengthBalanceSummary(state)
    expect(summary.assessed).toBe(1)
    expect(summary.rows[0]).toMatchObject({ roleId: 'bench', difference: -10, measure: 'weight' })
    expect(strengthBalanceSummary({ ...state, workouts: [workout('2026-12-05', entry('0025', set(140)))] }).assessed).toBe(0)
  })

  it('ranks completed and legacy load records while ignoring assistance and warm-ups', () => {
    const state = {
      unit: 'kg',
      workouts: [workout('2026-12-05',
        entry('0025', set(60), set(110, { phase: 'warmup' }), set(130, { done: false })),
        entry('0043', set(80)),
        entry('0017', set(150)),
        { id: '0032', topW: 100, sets: [] },
      ), workout('2026-12-01', entry('0043', set(80)))],
    }
    const ranked = weightedPersonalRecords(state, exerciseRecordsOf(state, state.workouts))
    expect(ranked.map(record => [record.id, record.load])).toEqual([['0032', 100], ['0043', 80], ['0025', 60]])
    expect(ranked[1].recordDate).toBe('2026-12-01')
  })
})
