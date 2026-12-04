import { describe, it, expect } from 'vitest'
import { BIOPOD_ADDONS, ADDON_GROUPS } from './addons-data.js'
import {
  ADDON_GROUP_ORDER,
  sortAddonsForMarket,
  sortGroupsForMarket,
  marketRank,
} from './addons-market.js'

describe('Addon market ordering', () => {
  it('ranks every catalogue add-on exactly once', () => {
    const ids = BIOPOD_ADDONS.map(addon => addon.id)
    const ranked = sortAddonsForMarket(BIOPOD_ADDONS).map(addon => addon.id)
    expect(ranked).toHaveLength(ids.length)
    expect(new Set(ranked).size).toBe(ids.length)
    expect(ranked).toEqual(expect.arrayContaining(ids))
  })

  it('opens with the opt-in phone modules before the always-on basics', () => {
    const ranked = sortAddonsForMarket(BIOPOD_ADDONS).map(addon => addon.id)
    expect(ranked[0]).toBe('water_hydration')
    expect(ranked.indexOf('caffeine_window')).toBeLessThan(ranked.indexOf('protein_nutrition'))
    expect(ranked.indexOf('sleep_recovery')).toBeLessThan(ranked.indexOf('weight_trend'))
  })

  it('sorts by installs and rating when asked', () => {
    const popular = sortAddonsForMarket(BIOPOD_ADDONS, 'popular')
    for (let i = 1; i < popular.length; i += 1) {
      expect(Number(popular[i - 1].installs ?? 0)).toBeGreaterThanOrEqual(Number(popular[i].installs ?? 0))
    }

    const rated = sortAddonsForMarket(BIOPOD_ADDONS, 'rating')
    for (let i = 1; i < rated.length; i += 1) {
      expect(Number(rated[i - 1].rating ?? 0)).toBeGreaterThanOrEqual(Number(rated[i].rating ?? 0))
    }
  })

  it('puts unknown ids at the end of the curated order', () => {
    expect(marketRank({ id: 'not-in-catalogue' })).toBeGreaterThan(marketRank({ id: 'ai_coach' }))
  })

  it('orders every canonical market group', () => {
    const canonical = ADDON_GROUP_ORDER.filter(id => ADDON_GROUPS[id])
    expect(sortGroupsForMarket([...canonical].reverse())).toEqual(canonical)
  })
})
