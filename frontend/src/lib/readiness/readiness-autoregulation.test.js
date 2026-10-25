import { describe, it, expect } from 'vitest'
import {
  recommendWorkoutAutoregulation,
  applyVolumeReduction,
} from './readiness-autoregulation.js'

describe('readiness-autoregulation', () => {
  describe('recommendWorkoutAutoregulation', () => {
    it('returns baseline state when readiness is unrecorded or estimated', () => {
      const readiness = {
        score: 70,
        batteryState: 'baseline',
        isEstimated: true,
        recorded: false,
      }
      const rec = recommendWorkoutAutoregulation(readiness)
      expect(rec.level).toBe('baseline')
      expect(rec.canReduceVolume).toBe(false)
      expect(rec.action).toBe('log_checkin')
    })

    it('returns suppressed state and advises volume reduction when score < 50', () => {
      const readiness = {
        score: 42,
        batteryState: 'suppressed',
        isEstimated: false,
        recorded: true,
      }
      const rec = recommendWorkoutAutoregulation(readiness)
      expect(rec.level).toBe('suppressed')
      expect(rec.canReduceVolume).toBe(true)
      expect(rec.action).toBe('reduce_volume')
    })

    it('returns optimal state when score >= 85', () => {
      const readiness = {
        score: 91,
        batteryState: 'optimal',
        isEstimated: false,
        recorded: true,
      }
      const rec = recommendWorkoutAutoregulation(readiness)
      expect(rec.level).toBe('optimal')
      expect(rec.canReduceVolume).toBe(false)
      expect(rec.action).toBe('peak_ready')
    })

    it('returns moderate state when score is between 50 and 84', () => {
      const readiness = {
        score: 72,
        batteryState: 'moderate',
        isEstimated: false,
        recorded: true,
      }
      const rec = recommendWorkoutAutoregulation(readiness)
      expect(rec.level).toBe('moderate')
      expect(rec.canReduceVolume).toBe(false)
      expect(rec.action).toBe('standard')
    })
  })

  describe('applyVolumeReduction', () => {
    it('trims 1 unfinished working set from exercises with 3+ sets', () => {
      const activeWorkout = {
        id: 'w1',
        name: 'Upper Body',
        entries: [
          {
            id: 'ex1',
            sets: [
              { r: '10', w: '60', done: true },
              { r: '10', w: '60', done: false },
              { r: '10', w: '60', done: false },
              { r: '10', w: '60', done: false },
            ],
          },
          {
            id: 'ex2',
            sets: [
              { r: '12', w: '20', done: false },
              { r: '12', w: '20', done: false },
            ],
          },
        ],
      }

      const updated = applyVolumeReduction(activeWorkout)
      // ex1 had 4 sets, 1 done, 3 undone -> should reduce 1 undone set (remaining 3 sets total)
      expect(updated.entries[0].sets.length).toBe(3)
      expect(updated.entries[0].sets[0].done).toBe(true)
      expect(updated.entries[0].sets[1].done).toBe(false)
      expect(updated.entries[0].sets[2].done).toBe(false)

      // ex2 had only 2 sets -> must not be reduced below 2 sets
      expect(updated.entries[1].sets.length).toBe(2)
    })

    it('never removes finished sets', () => {
      const activeWorkout = {
        id: 'w2',
        entries: [
          {
            id: 'ex1',
            sets: [
              { r: '8', w: '100', done: true },
              { r: '8', w: '100', done: true },
              { r: '8', w: '100', done: true },
            ],
          },
        ],
      }
      const updated = applyVolumeReduction(activeWorkout)
      expect(updated.entries[0].sets.length).toBe(3)
    })

    it('handles null or empty workout gracefully', () => {
      expect(applyVolumeReduction(null)).toBe(null)
      expect(applyVolumeReduction(undefined)).toBe(undefined)
      expect(applyVolumeReduction({})).toEqual({})
    })
  })
})
