import { afterEach, beforeEach, describe, it, expect } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import {
  MOVEMENT_PATTERNS,
  getMovementPattern,
  isJointFriendly,
  getSwapReasonBadge,
  getSmartExerciseSwaps
} from './smart-swap.js'

beforeEach(() => { _setLangState('fa', null, null, null) })
afterEach(() => { _setLangState('en', null, null, null) })

describe('Smart Exercise Swap Engine', () => {
  const benchBarbell = { id: '0025', n: 'barbell bench press', tg: 'pectorals', bp: 'chest', eq: 'barbell' }
  const benchDumbbell = { id: '0289', n: 'dumbbell bench press', tg: 'pectorals', bp: 'chest', eq: 'dumbbell' }
  const cablePress = { id: '0151', n: 'cable chest press', tg: 'pectorals', bp: 'chest', eq: 'cable' }
  const pushUp = { id: '0662', n: 'push up', tg: 'pectorals', bp: 'chest', eq: 'body weight' }
  const latPulldown = { id: '0150', n: 'cable lat pulldown', tg: 'lats', bp: 'back', eq: 'cable' }
  const squatBarbell = { id: '0043', n: 'barbell squat', tg: 'quadriceps', bp: 'upper legs', eq: 'barbell' }
  const gobletSquat = { id: '0420', n: 'dumbbell goblet squat', tg: 'quadriceps', bp: 'upper legs', eq: 'dumbbell' }

  const catalogue = [
    benchBarbell,
    benchDumbbell,
    cablePress,
    pushUp,
    latPulldown,
    squatBarbell,
    gobletSquat,
  ]

  describe('getMovementPattern', () => {
    it('detects horizontal push for chest exercises', () => {
      expect(getMovementPattern(benchBarbell)).toBe(MOVEMENT_PATTERNS.PUSH_HORIZONTAL)
      expect(getMovementPattern(benchDumbbell)).toBe(MOVEMENT_PATTERNS.PUSH_HORIZONTAL)
      expect(getMovementPattern(pushUp)).toBe(MOVEMENT_PATTERNS.PUSH_HORIZONTAL)
    })

    it('detects vertical pull for lat pulldown', () => {
      expect(getMovementPattern(latPulldown)).toBe(MOVEMENT_PATTERNS.PULL_VERTICAL)
    })

    it('detects knee dominant for squats', () => {
      expect(getMovementPattern(squatBarbell)).toBe(MOVEMENT_PATTERNS.KNEE_DOMINANT)
      expect(getMovementPattern(gobletSquat)).toBe(MOVEMENT_PATTERNS.KNEE_DOMINANT)
    })
  })

  describe('isJointFriendly', () => {
    it('marks dumbbells, cables, and bodyweight as joint-friendly', () => {
      expect(isJointFriendly(benchDumbbell)).toBe(true)
      expect(isJointFriendly(cablePress)).toBe(true)
      expect(isJointFriendly(pushUp)).toBe(true)
      expect(isJointFriendly(benchBarbell)).toBe(false)
    })
  })

  describe('getSmartExerciseSwaps', () => {
    it('suggests dumbbell and cable alternatives when barbell bench is busy', () => {
      const swaps = getSmartExerciseSwaps(catalogue, benchBarbell, { reason: 'busy' })
      expect(swaps.length).toBeGreaterThan(0)
      expect(swaps.map(s => s.id)).not.toContain(benchBarbell.id)
      // Top alternative should be dumbbell or cable
      expect(['0289', '0151', '0662']).toContain(swaps[0].id)
    })

    it('prioritizes joint-friendly variations under joint discomfort scenario', () => {
      const swaps = getSmartExerciseSwaps(catalogue, benchBarbell, { reason: 'joint' })
      expect(swaps.length).toBeGreaterThan(0)
      // Dumbbells and cables should top the list
      expect(swaps[0].eq).toMatch(/dumbbell|cable|body weight/)
    })

    it('filters strictly by available equipment when specified', () => {
      const dbOnly = getSmartExerciseSwaps(catalogue, benchBarbell, { eqFilter: 'dumbbell' })
      expect(dbOnly.every(e => e.eq === 'dumbbell')).toBe(true)
      expect(dbOnly[0].id).toBe('0289')

      const cableOnly = getSmartExerciseSwaps(catalogue, benchBarbell, { eqFilter: 'cable' })
      expect(cableOnly.every(e => e.eq === 'cable')).toBe(true)
      expect(cableOnly[0].id).toBe('0151')
    })
  })

  describe('getSwapReasonBadge', () => {
    it('returns informative Persian and English badges', () => {
      const faBadge = getSwapReasonBadge(benchBarbell, benchDumbbell, 'busy', true)
      expect(faBadge).toContain('دمبل')

      const jointBadge = getSwapReasonBadge(benchBarbell, benchDumbbell, 'joint', true)
      expect(jointBadge).toContain('مچ و شانه')

      _setLangState('en', null, null, null)
      const enJointBadge = getSwapReasonBadge(benchBarbell, benchDumbbell, 'joint', false)
      expect(enJointBadge).toContain('joint')
    })
  })
})
