import { describe, it, expect } from 'vitest'
import { energyWeek, resolveEnergyDay, sampleEnergyDay } from './energy-model.js'

const date = '2026-12-17'
const S = {
  workouts: [
    { id: 'a', d: date, calories: 300 },
    { id: 'b', d: date, durationMin: 20 },
    { d: '2026-12-16', kcal: 700 },
  ],
  sessions: [
    { workoutId: 'a', date, kcal: 300 },
    { date, kcal: 50 },
  ],
  goals: { activity: { calories: 600 } },
}

describe('burned energy reporting', () => {
  it('keeps daily totals separate from sessions and steps', () => {
    const d = resolveEnergyDay({
      date,
      S,
      device: { activeCalories: 580, totalCalories: 2100, steps: 8000 },
    })
    expect(d).toMatchObject({
      source: 'device',
      active: 580,
      rest: 1520,
      total: 2100,
      workouts: 480,
      goal: 600,
    })
    expect(d.rows).toHaveLength(3)
  })
  it('uses logged and imported activity without counting duplicate IDs', () => {
    const d = resolveEnergyDay({
      date,
      S: { ...S, activities: [{ date, telemetry: { calories: 120 } }] },
    })
    expect(d).toMatchObject({ active: 600, estimated: true, source: 'app', total: null })
  })
  it('keeps zero, absent and repeated total readings distinct', () => {
    expect(resolveEnergyDay({ date }).active).toBeNull()
    expect(resolveEnergyDay({ date, device: { activeCalories: 0 } }).active).toBe(0)
    expect(
      resolveEnergyDay({ date, synced: { activeCalories: 257, totalCalories: 257 } })
    ).toMatchObject({ source: 'synced', active: 257, total: null })
  })
  it('uses steps as an estimate without adding potentially overlapping workouts', () => {
    const d = resolveEnergyDay({ date, phoneSteps: 14000, rows: [{ kcal: 40 }] })
    expect(d.active).toBe(d.stepBurn)
    expect(d.estimated).toBe(true)
  })
  it('has seven selectable sample days that include activity, goal and resting data', () => {
    const dates = energyWeek('2026-01-02')
    expect(dates[0]).toBe('2025-12-27')
    expect(dates).toHaveLength(7)
    for (const d of dates) {
      const sample = sampleEnergyDay(d, '2026-01-02', true)
      expect(sample.rows.length).toBe(2)
      expect(sample.total).toBe(sample.rest + sample.active)
    }
  })
})
