import { describe, it, expect } from 'vitest'
import { detectRoutineMuscleClashes, groupMuscleFatigue } from './MuscleRecoveryHeatmapCard.jsx'

describe('MuscleRecoveryHeatmapCard logic', () => {
  describe('detectRoutineMuscleClashes', () => {
    it('returns empty array when there is no workout fatigue', () => {
      const routine = {
        id: 'r1',
        name: 'Push Day',
        ex: [{ id: '0025' /* Bench press */ }],
      }
      const fatigue = { chest: 0, triceps: 0, deltoids: 0 }
      const clashes = detectRoutineMuscleClashes(routine, fatigue)
      expect(clashes).toEqual([])
    })

    it('detects clash when routine targets a muscle with > 0.5 fatigue', () => {
      const routine = {
        id: 'r1',
        name: 'Push Day',
        ex: [{ id: '0025' /* Bench press: chest 1.0 */ }],
      }
      const fatigue = { chest: 0.75, triceps: 0.2, deltoids: 0.1 }
      const clashes = detectRoutineMuscleClashes(routine, fatigue)
      expect(clashes).toContain('chest')
    })
  })

  describe('groupMuscleFatigue', () => {
    it('aggregates per-slug fatigue into major muscle groups', () => {
      const fatigue = {
        chest: 0.6,
        'upper-back': 0.2,
        'lower-back': 0.1,
        quadriceps: 0.8,
        hamstring: 0.4,
        gluteal: 0.3,
        deltoids: 0.5,
        biceps: 0.1,
        triceps: 0.7,
        abs: 0.0,
      }
      const groups = groupMuscleFatigue(fatigue)
      // Groups include chest, back, legs, shoulders, arms, core
      const chestGroup = groups.find(g => g.id === 'chest')
      const legsGroup = groups.find(g => g.id === 'legs')
      const armsGroup = groups.find(g => g.id === 'arms')

      expect(chestGroup.score).toBe(0.6)
      expect(legsGroup.score).toBe(0.8) // max of quads/hamstring/gluteal
      expect(armsGroup.score).toBe(0.7) // max of biceps/triceps
    })

    it('returns 0 for all groups when fatigue map is empty', () => {
      const groups = groupMuscleFatigue({})
      expect(groups.every(g => g.score === 0)).toBe(true)
    })
  })
})
