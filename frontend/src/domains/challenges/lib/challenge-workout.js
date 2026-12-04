import { EXIDX } from '../../exercises/lib/exercises.js'
import { buildSessionEntries } from '../../workout/lib/session-start.js'

export function buildChallengeWorkoutEntries(state, plan, { warmupEnabled, cooldownEnabled }) {
  const exercises = [
    ...(warmupEnabled ? plan.warmupExercises : []),
    ...Array.from({ length: plan.roundsCount }, () => plan.mainExercises).flat(),
    ...(cooldownEnabled ? plan.cooldownExercises : []),
  ]
  const targets = exercises.filter(exercise => Object.hasOwn(EXIDX, exercise.exId)).map(exercise => ({
    id: exercise.exId,
    sets: 1,
    weight: 0,
    ...(exercise.type === 'time'
      ? { mode: 'time', sec: exercise.timeSec }
      : { mode: 'reps', reps: exercise.reps }),
  }))

  return buildSessionEntries(state, { ex: targets, excludeFromProgression: true })
}
