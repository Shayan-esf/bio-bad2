import { describe, expect, it } from 'vitest'
import { quickSwapAlternative, quickSwapContext } from './quick-swap.js'

const today = '2026-11-29'
const routine = { id: 'r', name: 'Push day', ex: [{ id: '0025' }, { id: '0308' }] }

describe('grounded quick exercise swaps', () => {
  it('uses the actual live cursor and its routine, never another exercise in the plan', () => {
    const state = { routines: [routine], active: { id: 'session', cur: 1,
      entries: [{ id: '0308', rid: 'r' }, { id: '0025', rid: 'r' }],
    } }
    const context = quickSwapContext(state, today)
    expect(context.current.exercise.id).toBe('0025')
    expect(context.current.routineName).toBe(routine.name)
    expect(quickSwapContext({ ...state, active: { ...state.active, cur: 0 } }, today).activeKey)
      .not.toBe(context.activeKey)
  })

  it('offers the actual scheduled moves for selection and leaves rest days empty', () => {
    const state = { routines: [routine], dayPlan: { [today]: 'r' } }
    expect(quickSwapContext(state, today).current).toBeNull()
    expect(quickSwapContext(state, today).options.map(option => option.exercise.id)).toEqual(['0025', '0308'])
    expect(quickSwapContext({ ...state, dayPlan: { [today]: 'rest' } }, today).options).toEqual([])
  })

  it('returns a real alternative with the same target muscle and different equipment', () => {
    const state = { routines: [routine], dayPlan: { [today]: 'r' } }
    const original = quickSwapContext(state, today).options[0].exercise
    const alternative = quickSwapAlternative(state, original)
    expect(alternative?.tg).toBe(original.tg)
    expect(alternative?.id).not.toBe(original.id)
    expect(alternative?.eq).not.toBe(original.eq)
  })
})
