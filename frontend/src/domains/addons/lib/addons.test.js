import { describe, it, expect, vi } from 'vitest'
import {
  BIOPOD_ADDONS,
  addonById,
  addonsInGroup,
  recommendedAddons,
  ADDON_ACCESS,
  ADDON_NEEDS,
  ADDON_GROUPS,
} from './addons-data.js'
import {
  addonStatusOf,
  isAddonActive,
  isAddonOnAccount,
  activeAddonsCount,
  activateAddon,
  toggleAddon,
  removeAddon,
  canAccessAddon,
  getRequiredTierForAddon,
  ADDON_STATUS,
} from './addon-store.js'

describe('Addons Catalogue (addons-data)', () => {
  it('contains essential modules: water, caffeine, and protein', () => {
    const water = addonById('water_hydration')
    const caffeine = addonById('caffeine_window')
    const protein = addonById('protein_nutrition')

    expect(water).toBeDefined()
    expect(caffeine).toBeDefined()
    expect(protein).toBeDefined()

    expect(water.name).toContain('آب')
    expect(caffeine.name).toContain('کافئین')
    expect(protein.name).toContain('پروتئین')

    expect(water.englishName).toBe('Water & Hydration Tracker')
    expect(caffeine.englishName).toBe('Caffeine & Sleep Window')
    expect(protein.englishName).toBe('Protein & Sports Nutrition')
  })

  it('all addons have valid groups, access levels, and needs', () => {
    for (const addon of BIOPOD_ADDONS) {
      expect(addon.id).toBeTruthy()
      expect(addon.name).toBeTruthy()
      expect(addon.englishName).toBeTruthy()
      expect(addon.tagline).toBeTruthy()
      expect(ADDON_GROUPS[addon.group]).toBeDefined()
      expect(ADDON_ACCESS[addon.access]).toBeDefined()
      expect(ADDON_NEEDS[addon.needs]).toBeDefined()
      expect(Array.isArray(addon.colors)).toBe(true)
      expect(addon.colors.length).toBeGreaterThanOrEqual(2)
      expect(Array.isArray(addon.jobs)).toBe(true)
      expect(addon.jobs.length).toBeGreaterThanOrEqual(1)
    }
  })

  it('ships fasting as an opt-in module', () => {
    const fasting = addonById('fasting_protocol')
    expect(fasting).toBeDefined()
    expect(fasting.group).toBe('nutrition')
    expect(fasting.enabled).toBe(false)
    expect(fasting.route).toBe('/diet-plan')
  })

  it('filters addons by group and recommendations', () => {
    const freeSoftwareItems = addonsInGroup('freeSoftware')
    expect(freeSoftwareItems.length).toBeGreaterThanOrEqual(3)

    const recs = recommendedAddons()
    expect(recs.length).toBeGreaterThan(0)
    for (const r of recs) {
      expect(r.recommendedBecause).toBeTruthy()
    }
  })
})

describe('Addon Store State Machine (addon-store)', () => {
  it('defaults essential modules to active on empty S', () => {
    const S = {}
    expect(isAddonActive(S, 'water_hydration')).toBe(false)
    expect(isAddonActive(S, 'caffeine_window')).toBe(false)
    expect(isAddonActive(S, 'sleep_recovery')).toBe(false)
    expect(isAddonActive(S, 'challenges_gamification')).toBe(false)
    expect(isAddonActive(S, 'protein_nutrition')).toBe(true)
    expect(isAddonActive(S, 'structural_balance')).toBe(false)
    expect(isAddonActive(S, 'fasting_protocol')).toBe(false)
    expect(isAddonActive(S, 'daily_journal')).toBe(false)
    expect(isAddonActive(S, 'progress_photos')).toBe(false)
    expect(isAddonActive(S, 'gym_membership')).toBe(false)
    expect(addonStatusOf(S, 'structural_balance')).toBe(ADDON_STATUS.removed)
  })

  it('activates an addon properly', () => {
    let state = { addons: {} }
    const update = fn => fn(state)
    const toast = vi.fn()

    activateAddon(update, 'structural_balance', toast, true)
    expect(state.addons.structural_balance).toBe(ADDON_STATUS.active)
    expect(isAddonActive(state, 'structural_balance')).toBe(true)
    expect(isAddonOnAccount(state, 'structural_balance')).toBe(true)
    expect(toast).toHaveBeenCalledWith(expect.stringContaining('فعال شد'))
  })

  it('toggles an addon to disabled and back to active', () => {
    let state = { addons: { water_hydration: 'active' } }
    const update = fn => fn(state)
    const toast = vi.fn()

    // Disable
    toggleAddon(update, 'water_hydration', false, toast, true)
    expect(state.addons.water_hydration).toBe(ADDON_STATUS.disabled)
    expect(isAddonActive(state, 'water_hydration')).toBe(false)
    expect(isAddonOnAccount(state, 'water_hydration')).toBe(true)
    expect(toast).toHaveBeenCalledWith(expect.stringContaining('غیرفعال'))

    // Re-enable
    toggleAddon(update, 'water_hydration', true, toast, true)
    expect(state.addons.water_hydration).toBe(ADDON_STATUS.active)
    expect(isAddonActive(state, 'water_hydration')).toBe(true)
  })

  it('removes an addon from the account', () => {
    let state = { addons: { caffeine_window: 'active' } }
    const update = fn => fn(state)
    const toast = vi.fn()

    removeAddon(update, 'caffeine_window', toast, true)
    expect(state.addons.caffeine_window).toBe(ADDON_STATUS.removed)
    expect(isAddonActive(state, 'caffeine_window')).toBe(false)
    expect(isAddonOnAccount(state, 'caffeine_window')).toBe(false)
    expect(toast).toHaveBeenCalledWith(expect.stringContaining('برداشته شد'))
  })

  it('accurately counts active addons', () => {
    const S = {
      addons: {
        water_hydration: 'active',
        caffeine_window: 'disabled',
        protein_nutrition: 'active',
        diet_regimen: 'active',
      },
    }
    const count = activeAddonsCount(S)
    // 3 active explicitly in S.addons + 10 default-enabled addons not overridden = 13
    expect(count).toBe(13)
  })

  describe('canAccessAddon & getRequiredTierForAddon', () => {
    it('grants free addons to all tiers', () => {
      const freeAddon = { access: 'free' }
      expect(canAccessAddon('basic', freeAddon)).toBe(true)
      expect(canAccessAddon('plus', freeAddon)).toBe(true)
      expect(canAccessAddon('premium', freeAddon)).toBe(true)
    })

    it('restricts plus addons to plus and premium tiers', () => {
      const plusAddon = { access: 'plus' }
      expect(canAccessAddon('basic', plusAddon)).toBe(false)
      expect(canAccessAddon('plus', plusAddon)).toBe(true)
      expect(canAccessAddon('premium', plusAddon)).toBe(true)
    })

    it('restricts pro/premium addons only to premium tier', () => {
      const proAddon = { access: 'pro' }
      expect(canAccessAddon('basic', proAddon)).toBe(false)
      expect(canAccessAddon('plus', proAddon)).toBe(false)
      expect(canAccessAddon('premium', proAddon)).toBe(true)
    })

    it('returns appropriate tier metadata', () => {
      expect(getRequiredTierForAddon({ access: 'free' }).tier).toBe('basic')
      expect(getRequiredTierForAddon({ access: 'plus' }).tier).toBe('plus')
      expect(getRequiredTierForAddon({ access: 'pro' }).tier).toBe('premium')
      expect(getRequiredTierForAddon({ access: 'premium' }).tier).toBe('premium')
    })

    it('respects admin custom moduleTiers overrides', () => {
      const mockState = {
        subscriptionPlansConfig: {
          moduleTiers: {
            water_hydration: ['premium'], // normally free, restricted to premium
            ai_trainer_live: ['basic', 'plus', 'premium'], // normally premium, granted to basic
          },
        },
      }
      expect(canAccessAddon('basic', 'water_hydration', mockState)).toBe(false)
      expect(canAccessAddon('premium', 'water_hydration', mockState)).toBe(true)
      expect(canAccessAddon('basic', 'ai_trainer_live', mockState)).toBe(true)
      expect(getRequiredTierForAddon('water_hydration', mockState).tier).toBe('premium')
      expect(getRequiredTierForAddon('ai_trainer_live', mockState).tier).toBe('basic')
    })
  })
})
