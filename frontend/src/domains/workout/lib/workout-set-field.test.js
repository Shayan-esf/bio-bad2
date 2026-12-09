import { describe, it, expect } from 'vitest'
import { applyAddWarmup } from './workout-set-field.js'
import { isWarmupRow, makeSideSet } from './workout-model.js'

const S_KG = { unit: 'kg', barWeights: {} }

describe('applyAddWarmup (smart warm-up ramp)', () => {
  it('adds two progressive non-fatiguing warm-up sets for heavy weighted exercises', () => {
    const entry = {
      id: 'custom-press',
      target: { mode: 'reps', reps: 20, weight: 40 },
      sets: [{ w: 40, r: 20, done: false }],
    }
    applyAddWarmup(entry, S_KG)
    const warmups = entry.sets.filter(isWarmupRow)
    expect(warmups).toHaveLength(2)
    expect(warmups[0]).toMatchObject({ w: 20, r: 8, phase: 'warmup' })
    expect(warmups[1]).toMatchObject({ w: 30, r: 5, phase: 'warmup' })
  })

  it('adds one warm-up set for light weighted exercises', () => {
    const entry = {
      id: 'custom-lateral',
      target: { mode: 'reps', reps: 15, weight: 10 },
      sets: [{ w: 10, r: 15, done: false }],
    }
    applyAddWarmup(entry, S_KG)
    const warmups = entry.sets.filter(isWarmupRow)
    expect(warmups).toHaveLength(1)
    expect(warmups[0]).toMatchObject({ w: 5, r: 8, phase: 'warmup' })
  })

  it('adds one non-fatiguing warm-up set for bodyweight exercises', () => {
    const entry = {
      id: 'custom-pushup',
      target: { mode: 'reps', reps: 20, weight: 0 },
      sets: [{ w: 0, r: 20, done: false }],
    }
    applyAddWarmup(entry, S_KG)
    const warmups = entry.sets.filter(isWarmupRow)
    expect(warmups).toHaveLength(1)
    expect(warmups[0]).toMatchObject({ w: 0, r: 8, phase: 'warmup' })
  })

  it('splits reps cleanly per side on unilateral heavy exercises', () => {
    const entry = {
      id: 'custom-one-arm-row',
      target: { mode: 'reps', side: true, reps: 20, weight: 24 },
      sets: [makeSideSet({ w: 24, r: 20, done: false })],
    }
    applyAddWarmup(entry, S_KG)
    const warmups = entry.sets.filter(isWarmupRow)
    expect(warmups).toHaveLength(2)
    expect(warmups[0].sides.L.r).toBe(8)
    expect(warmups[0].sides.R.r).toBe(8)
    expect(warmups[1].sides.L.r).toBe(5)
    expect(warmups[1].sides.R.r).toBe(5)
  })

  it('keeps cardio and timed warm-ups at one set', () => {
    const cardio = {
      id: 'custom-run',
      target: { mode: 'cardio', min: 20, speed: 10 },
      sets: [{ min: 20, speed: 10, done: false }],
    }
    applyAddWarmup(cardio, S_KG)
    expect(cardio.sets.filter(isWarmupRow)).toHaveLength(1)
  })
})
