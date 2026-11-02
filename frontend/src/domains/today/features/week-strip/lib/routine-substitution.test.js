import { describe, it, expect } from 'vitest'
import { findRoutineSubstitution, formatSubstitutedDate } from './routine-substitution.js'

describe('routine-substitution', () => {
  const S = {
    routines: [
      { id: 'r1', name: 'روز سوم: سرشانه، جلو بازو و هوازی' },
      { id: 'r2', name: 'روز اول: سینه و پشت بازو' },
    ],
    week: {
      // Monday = 1
      1: ['r1'],
      // Tuesday = 2
      2: ['r2'],
    },
    workouts: [
      {
        id: 'w1',
        d: '2026-11-03', // Tuesday
        routineIds: ['r1'], // User did Routine 1 on Tuesday instead of Monday
        name: 'روز سوم: سرشانه، جلو بازو و هوازی',
      },
    ],
  }

  it('detects routine done on Tuesday instead of planned Monday', () => {
    const mondayIso = '2026-11-02'
    const result = findRoutineSubstitution({ S, iso: mondayIso })

    expect(result).not.toBeNull()
    expect(result.isSubstituted).toBe(true)
    expect(result.routine.id).toBe('r1')
    expect(result.substitutedIso).toBe('2026-11-03')
    expect(result.workout.id).toBe('w1')
  })

  it('returns null if workout was completed on the planned day itself', () => {
    const tuesdayIso = '2026-11-03'
    const stateWithDirectWorkout = {
      ...S,
      workouts: [
        {
          id: 'w2',
          d: tuesdayIso,
          routineIds: ['r2'],
          name: 'روز اول: سینه و پشت بازو',
        },
      ],
    }
    const result = findRoutineSubstitution({ S: stateWithDirectWorkout, iso: tuesdayIso })
    expect(result).toBeNull()
  })

  it('returns null if routine was not performed anywhere', () => {
    const stateNoWorkouts = { ...S, workouts: [] }
    const mondayIso = '2026-11-02'
    const result = findRoutineSubstitution({ S: stateNoWorkouts, iso: mondayIso })
    expect(result).toBeNull()
  })

  it('formats substituted date properly', () => {
    const formatted = formatSubstitutedDate('2026-11-03')
    expect(formatted).toBeTruthy()
    expect(typeof formatted).toBe('string')
  })
})
