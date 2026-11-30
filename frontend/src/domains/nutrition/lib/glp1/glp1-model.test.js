import { describe, it, expect } from 'vitest'
import {
  calculateActiveDrugLevel,
  getInjectionPhase,
  calculateGlp1ProteinTarget,
  getNextShotCountdown,
  GLP1_DRUGS,
} from './glp1-model.js'

describe('glp1-model', () => {
  it('returns safe defaults when injections list is empty', () => {
    const level = calculateActiveDrugLevel([], new Date())
    expect(level).toBe(0)
    const phase = getInjectionPhase(null, 'weekly')
    expect(phase.phase).toBe('pending_first_shot')
  })

  it('calculates weekly injection phase accurately for 7-day half life', () => {
    expect(getInjectionPhase(6, 'weekly').phase).toBe('absorption')
    expect(getInjectionPhase(24, 'weekly').phase).toBe('peak')
    expect(getInjectionPhase(72, 'weekly').phase).toBe('steady')
    expect(getInjectionPhase(144, 'weekly').phase).toBe('trough')
  })

  it('calculates 24h daily injection phase for Liraglutide', () => {
    expect(getInjectionPhase(2, 'daily').phase).toBe('absorption')
    expect(getInjectionPhase(6, 'daily').phase).toBe('peak')
    expect(getInjectionPhase(14, 'daily').phase).toBe('steady')
    expect(getInjectionPhase(22, 'daily').phase).toBe('trough')
  })

  it('calculates lean muscle protection protein targets', () => {
    const targets = calculateGlp1ProteinTarget(80)
    expect(targets.minGrams).toBe(128) // 1.6 * 80
    expect(targets.optimalGrams).toBe(176) // 2.2 * 80
  })

  it('calculates countdown to next shot accurately', () => {
    const shotTime = new Date(Date.now() - 48 * 3600 * 1000).toISOString()
    const countdown = getNextShotCountdown(shotTime, 168)
    expect(countdown.hoursRemaining).toBe(120)
    expect(countdown.daysRemaining).toBe(5)
  })
})
