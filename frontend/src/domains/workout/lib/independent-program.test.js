import { describe, expect, it } from 'vitest'
import { isWeeklyPlanWorkout } from './independent-program.js'
import { workoutMatchesRoutine } from '@domains/today/features/week-strip/lib/routine-substitution.js'

describe('independent activities in the weekly plan', () => {
  it('excludes challenges and guided sessions while keeping ordinary workouts', () => {
    expect(isWeeklyPlanWorkout({ challenge: { runId: 'run' } })).toBe(false)
    expect(isWeeklyPlanWorkout({ guidedProgram: { id: 'stretch' } })).toBe(false)
    expect(isWeeklyPlanWorkout({ name: 'Push' })).toBe(true)
  })

  it('does not substitute a planned routine even if a challenge has the same name', () => {
    expect(workoutMatchesRoutine({ name: 'Push', challenge: { runId: 'run' } }, { id: 'r1', name: 'Push' })).toBe(false)
  })
})
