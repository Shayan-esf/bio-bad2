// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest'
import {
  calculateCyclePhase,
  calculateDaysToPeriod,
  getCycleTips,
  generateBodySignalsTrend,
  generateCycleHistory,
  DEFAULT_WOMENS_MODULES,
  loadWomensModulesConfig,
  saveWomensModulesConfig,
  BLOOD_COLORS,
  SYMPTOM_GROUPS,
  PHASE_PROTOCOLS,
  PHASE_ADVICE,
  LUTEAL_PREP_ITEMS,
  PMS_INTENSITY_LEVELS,
  PROTECTION_METHODS,
  UPCOMING_MILESTONES,
  PREGNANCY_WEEKS_BRIEF,
  cycleCardFor,
  cyclePersianDate
} from './womens-model.js'

describe('womens-model domain calculations', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('correctly calculates phases on 28-day standard cycle', () => {
    expect(calculateCyclePhase(1, 28)).toBe('period')
    expect(calculateCyclePhase(5, 28)).toBe('period')
    expect(calculateCyclePhase(8, 28)).toBe('follicular')
    expect(calculateCyclePhase(14, 28)).toBe('ovulation')
    expect(calculateCyclePhase(16, 28)).toBe('ovulation')
    expect(calculateCyclePhase(19, 28)).toBe('luteal')
    expect(calculateCyclePhase(23, 28)).toBe('luteal')
    expect(calculateCyclePhase(27, 28)).toBe('pms')
  })

  it('handles custom cycle length by scaling', () => {
    expect(calculateCyclePhase(16, 32)).toBe('ovulation')
    expect(calculateCyclePhase(3, 32)).toBe('period')
  })

  it('calculates remaining days to next period correctly', () => {
    expect(calculateDaysToPeriod(14, 28)).toBe(14)
    expect(calculateDaysToPeriod(25, 28)).toBe(3)
    expect(calculateDaysToPeriod(28, 28)).toBe(0)
  })

  it('provides phase-specific tips', () => {
    const tipsOvulation = getCycleTips(14, 28)
    expect(tipsOvulation.length).toBeGreaterThan(0)
    expect(tipsOvulation[0]).toContain('عصبی-عضلانی')
  })

  it('generates body signals trend with temperature shift in luteal phase', () => {
    const trend = generateBodySignalsTrend(28, 14)
    expect(trend).toHaveLength(28)
    const day6 = trend.find((p) => p.day === 6)
    const day20 = trend.find((p) => p.day === 20)
    expect(day20.temp).toBeGreaterThan(day6.temp)
    expect(day6.hrv).toBeGreaterThan(day20.hrv)
  })

  it('verifies cycle history dataset length and structure', () => {
    const history = generateCycleHistory()
    expect(history.length).toBe(6)
    expect(history[history.length - 1].days).toBe(28)
  })

  it('loads default non-AI modules configuration and persists custom overrides', () => {
    const config = loadWomensModulesConfig()
    expect(DEFAULT_WOMENS_MODULES.womens_hero).toBeUndefined()
    expect(config.womens_ring).toBe(true)
    expect(config.womens_calendar).toBe(true)
    expect(config.womens_care).toBe(true)
    expect(config.womens_sharing).toBe(true)

    const customConfig = { ...config, womens_calendar: false }
    saveWomensModulesConfig(customConfig)
    expect(loadWomensModulesConfig().womens_calendar).toBe(false)
  })

  it('derives Delband summary card state and Persian dates cleanly', () => {
    const periodCard = cycleCardFor(2, { cycleLength: 28, periodLength: 5 })
    expect(periodCard.title).toBe('روز دوم پریود')
    expect(periodCard.ringNote).toBe('۴ روز مانده')
    expect(periodCard.tags).toHaveLength(3)
    expect(cyclePersianDate(2)).toBe('۲۱ مرداد')
    expect(cyclePersianDate(24)).toBe('۱۲ شهریور')
  })

  it('validates Delband catalogues exist and contain data', () => {
    expect(BLOOD_COLORS.length).toBe(4)
    expect(SYMPTOM_GROUPS.length).toBe(9)
    expect(PHASE_PROTOCOLS.period).toBeDefined()
    expect(PHASE_ADVICE.ovulation).toBeDefined()
    expect(LUTEAL_PREP_ITEMS.length).toBeGreaterThan(3)
    expect(PMS_INTENSITY_LEVELS.length).toBe(5)
    expect(PROTECTION_METHODS.length).toBe(5)
    expect(UPCOMING_MILESTONES.length).toBeGreaterThanOrEqual(5)
    expect(PREGNANCY_WEEKS_BRIEF[22]).toBeDefined()
  })
})
