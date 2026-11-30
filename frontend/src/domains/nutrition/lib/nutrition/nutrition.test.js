import { describe, expect, it } from 'vitest'
import {
  DEFAULT_NUTRITION_TARGETS,
  DEFAULT_NUTRITION_PRESETS,
  VITAMIN_CATALOG,
  MEDICAL_SUPPLEMENTS_CATALOG,
  calcDailyProteinTarget,
  getNutritionDayLog,
  addNutritionEntry,
  removeNutritionEntry,
  toggleVitaminLog,
  toggleMedicalSupplementLog,
  toggleActiveMedicalSupplement,
  calcNutritionStats,
} from './nutrition.js'

describe('nutrition logic: presets and catalogs', () => {
  it('exports standard presets, vitamin catalog and medical supplements', () => {
    expect(DEFAULT_NUTRITION_PRESETS.length).toBeGreaterThan(0)
    expect(VITAMIN_CATALOG.length).toBeGreaterThan(0)
    expect(MEDICAL_SUPPLEMENTS_CATALOG.length).toBeGreaterThan(0)
    expect(DEFAULT_NUTRITION_TARGETS.mode).toBe('smart')
    expect(DEFAULT_NUTRITION_TARGETS.proteinPerKg).toBe(2.0)
    expect(Array.isArray(DEFAULT_NUTRITION_TARGETS.activeMedicalSupplements)).toBe(true)
  })

  it('calculates protein target in manual mode', () => {
    const S = {
      nutrition: {
        targets: { mode: 'manual', manualProtein: 175, proteinPerKg: 2.0 },
      },
    }
    expect(calcDailyProteinTarget(S)).toBe(175)
  })

  it('calculates protein target in smart mode with user bodyweight', () => {
    const S = {
      bodyweight: [{ d: '2026-10-14', w: 80 }],
      nutrition: {
        targets: { mode: 'smart', proteinPerKg: 2.2 },
      },
    }
    // 80 * 2.2 = 176
    expect(calcDailyProteinTarget(S)).toBe(176)
  })

  it('falls back to default target when in smart mode but no bodyweight recorded', () => {
    const S = {
      bodyweight: [],
      nutrition: {
        targets: { mode: 'smart', proteinPerKg: 2.0 },
      },
    }
    expect(calcDailyProteinTarget(S)).toBe(160)
  })
})

describe('nutrition day logs reading and writing', () => {
  it('reads empty day log with zeros and empty arrays', () => {
    const S = { nutrition: { logs: {} } }
    const log = getNutritionDayLog(S, '2026-10-15')
    expect(log).toEqual({
      protein: 0,
      creatine: 0,
      vitamins: [],
      medicalSupplements: [],
      entries: [],
    })
  })

  it('adds nutrition entries and updates daily totals', () => {
    let state = { logs: {} }
    state = addNutritionEntry(state, '2026-10-15', {
      presetId: 'whey',
      title: 'اسکوپ وی',
      proteinGrams: 24,
      creatineGrams: 0,
      type: 'protein',
    })

    let log = state.logs['2026-10-15']
    expect(log.protein).toBe(24)
    expect(log.creatine).toBe(0)
    expect(log.entries).toHaveLength(1)
    expect(log.entries[0].title).toBe('اسکوپ وی')

    // Add creatine entry
    state = addNutritionEntry(state, '2026-10-15', {
      presetId: 'creatine',
      title: 'یک اسکوپ کراتین',
      proteinGrams: 0,
      creatineGrams: 5,
      type: 'creatine',
    })

    log = state.logs['2026-10-15']
    expect(log.protein).toBe(24)
    expect(log.creatine).toBe(5)
    expect(log.entries).toHaveLength(2)
  })

  it('removes nutrition entry and recalculates totals correctly', () => {
    let state = { logs: {} }
    state = addNutritionEntry(state, '2026-10-15', {
      id: 'ent-1',
      title: 'مرغ',
      proteinGrams: 40,
    })
    state = addNutritionEntry(state, '2026-10-15', {
      id: 'ent-2',
      title: 'تخم مرغ',
      proteinGrams: 18,
    })

    expect(state.logs['2026-10-15'].protein).toBe(58)

    state = removeNutritionEntry(state, '2026-10-15', 'ent-1')
    expect(state.logs['2026-10-15'].protein).toBe(18)
    expect(state.logs['2026-10-15'].entries).toHaveLength(1)
  })

  it('toggles vitamins in daily log idempotently', () => {
    let state = { logs: {} }
    state = toggleVitaminLog(state, '2026-10-15', 'vit_d3')
    expect(state.logs['2026-10-15'].vitamins).toEqual(['vit_d3'])

    // Toggle off
    state = toggleVitaminLog(state, '2026-10-15', 'vit_d3')
    expect(state.logs['2026-10-15'].vitamins).toEqual([])
  })

  it('toggles medical supplements in daily log and targets', () => {
    let state = { targets: { activeMedicalSupplements: [] }, logs: {} }
    state = toggleActiveMedicalSupplement(state, 'ashwagandha')
    expect(state.targets.activeMedicalSupplements).toEqual(['ashwagandha'])

    state = toggleMedicalSupplementLog(state, '2026-10-15', 'ashwagandha')
    expect(state.logs['2026-10-15'].medicalSupplements).toEqual(['ashwagandha'])

    // Toggle off
    state = toggleMedicalSupplementLog(state, '2026-10-15', 'ashwagandha')
    expect(state.logs['2026-10-15'].medicalSupplements).toEqual([])
  })
})

describe('nutrition analytics and stats calculation', () => {
  it('counts existing routine checkmarks and removes only their contribution when unchecked', () => {
    const iso = '2026-10-15'
    let nutrition = {
      logs: { [iso]: { medicalSupplements: ['whey_isolate', 'creatine_monohydrate', 'gainer_mass'] } },
    }

    expect(getNutritionDayLog({ nutrition }, iso)).toMatchObject({ protein: 27, creatine: 5 })
    nutrition = addNutritionEntry(nutrition, iso, { title: 'Meal', proteinGrams: 20 })
    expect(calcNutritionStats(nutrition, 45, iso, 1).days[0]).toMatchObject({
      protein: 47,
      creatine: 5,
      hitTarget: true,
    })

    nutrition = toggleMedicalSupplementLog(nutrition, iso, 'whey_isolate')
    nutrition = toggleMedicalSupplementLog(nutrition, iso, 'creatine_monohydrate')
    expect(getNutritionDayLog({ nutrition }, iso)).toMatchObject({ protein: 20, creatine: 0 })
  })

  it('computes adherence rate, averages and streaks', () => {
    const logs = {
      '2026-10-10': { protein: 160, creatine: 5, vitamins: ['vit_d3'] },
      '2026-10-11': { protein: 170, creatine: 5, vitamins: ['vit_d3'] },
      '2026-10-12': { protein: 120, creatine: 0, vitamins: [] },
      '2026-10-13': { protein: 160, creatine: 5, vitamins: ['vit_d3'] },
      '2026-10-14': { protein: 165, creatine: 5, vitamins: ['vit_d3'] },
      '2026-10-15': { protein: 180, creatine: 5, vitamins: ['vit_d3'] },
    }
    const nutritionState = { logs }
    const stats = calcNutritionStats(nutritionState, 160, '2026-10-15', 7)

    expect(stats.daysCount).toBe(7)
    expect(stats.avgProtein).toBeGreaterThan(0)
    expect(stats.successDaysCount).toBeGreaterThanOrEqual(4)
    expect(stats.creatineStreak).toBeGreaterThanOrEqual(3)
  })
})
