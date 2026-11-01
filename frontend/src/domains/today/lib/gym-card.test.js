import { describe, expect, it } from 'vitest'
import { moveGymCard } from './gym-card.js'

const cards = (...ids) => ids.map(id => ({ id }))
const ids = list => list.map(c => c.id)

describe('moveGymCard', () => {
  it('moves a card forward and backward', () => {
    expect(ids(moveGymCard(cards('a', 'b', 'c', 'd'), 0, 2))).toEqual(['b', 'c', 'a', 'd'])
    expect(ids(moveGymCard(cards('a', 'b', 'c', 'd'), 3, 1))).toEqual(['a', 'd', 'b', 'c'])
  })

  it('clamps the destination into range', () => {
    expect(ids(moveGymCard(cards('a', 'b', 'c'), 2, 99))).toEqual(['a', 'b', 'c'])
  })

  it('leaves the input array alone', () => {
    const before = cards('a', 'b', 'c')
    const after = moveGymCard(before, 0, 2)

    expect(ids(before)).toEqual(['a', 'b', 'c'])
    expect(ids(after)).toEqual(['b', 'c', 'a'])
    expect(after).not.toBe(before)
  })

  it('returns an unchanged copy for no-op and out-of-range moves', () => {
    expect(ids(moveGymCard(cards('a', 'b'), 1, 1))).toEqual(['a', 'b'])
    expect(ids(moveGymCard(cards('a', 'b'), 5, 0))).toEqual(['a', 'b'])
    expect(ids(moveGymCard([], 0, 0))).toEqual([])
  })
})
