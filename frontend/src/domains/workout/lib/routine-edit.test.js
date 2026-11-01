import { describe, expect, it } from 'vitest'
import { reorderRoutineUnit } from './routine-edit.js'

const rows = (...ids) => ids.map(id => ({ id }))

describe('reorderRoutineUnit', () => {
  it('moves a plain exercise to the requested slot', () => {
    const ex = rows('a', 'b', 'c')
    expect(reorderRoutineUnit(ex, 0, 2)).toBe(true)
    expect(ex.map(e => e.id)).toEqual(['b', 'c', 'a'])
  })

  it('moves a superset as one unit, never splitting it', () => {
    const ex = [
      { id: 'a' },
      { id: 'b', sg: 's1' },
      { id: 'c', sg: 's1' },
      { id: 'd' },
    ]
    expect(reorderRoutineUnit(ex, 3, 0)).toBe(true)
    expect(ex.map(e => e.id)).toEqual(['d', 'a', 'b', 'c'])
    expect(ex[2].sg).toBe('s1')
    expect(ex[3].sg).toBe('s1')
  })

  it('reports no-op moves and unknown sources as false', () => {
    const ex = rows('a', 'b')
    expect(reorderRoutineUnit(ex, 0, 0)).toBe(false)
    expect(reorderRoutineUnit(ex, 9, 0)).toBe(false)
    expect(reorderRoutineUnit([], 0, 0)).toBe(false)
    expect(reorderRoutineUnit(null, 0, 0)).toBe(false)
  })

  it('clamps an out-of-range target into the list', () => {
    const ex = rows('a', 'b', 'c')
    expect(reorderRoutineUnit(ex, 0, 99)).toBe(true)
    expect(ex.map(e => e.id)).toEqual(['b', 'c', 'a'])
  })
})
