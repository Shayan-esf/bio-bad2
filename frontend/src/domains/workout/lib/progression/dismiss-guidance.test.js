import { expect, it } from 'vitest'
import { dismissGuidance } from './dismiss-guidance.js'

it('reverts only untouched suggested weights to the previous session', () => {
  const entry = {
    id: '0025', target: { mode: 'reps', weight: 62.5, sets: 3, reps: 5 },
    plan: { kind: 'up', weight: 62.5 },
    sets: [{ w: 62.5, r: 5 }, { w: 62.5, r: 5, done: true }, { w: 70, r: 5, weightOrigin: 'manual' }],
  }
  const state = { workouts: [{ d: '2026-01-01', entries: [{ id: '0025', target: { mode: 'reps', reps: 5, sets: 1 }, sets: [{ w: 60, r: 5, done: true }] }] }] }
  dismissGuidance(state, entry)
  expect(entry.sets.map(row => row.w)).toEqual([60, 62.5, 70])
  expect(entry.target.weight).toBe(60)
  expect(entry.hideGuide).toBe(true)
})
