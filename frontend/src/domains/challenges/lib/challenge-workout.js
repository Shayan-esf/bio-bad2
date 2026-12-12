import { EXIDX } from '../../exercises/lib/exercises.js'
import { buildSessionEntries } from '../../workout/lib/session-start.js'

export function buildChallengeWorkoutEntries(state, plan, { warmupEnabled, cooldownEnabled }) {
  const exercises = [
    ...(warmupEnabled ? plan.warmupExercises : []),
    ...(plan.layout === 'sets' ? plan.mainExercises.map(exercise => ({ ...exercise, sets: exercise.setCount || 3, restSec: exercise.restSec ?? plan.restBetweenRounds })) : Array.from({ length: plan.roundsCount }, (_, round) => plan.mainExercises.map((exercise, index) => ({
      ...exercise,
      restSec: index === plan.mainExercises.length - 1 && round < plan.roundsCount - 1
        ? plan.restBetweenRounds : plan.restBetweenExercises,
    }))).flat()),
    ...(cooldownEnabled ? plan.cooldownExercises : []),
  ]
  const targets = exercises.filter(exercise => Object.hasOwn(EXIDX, exercise.exId)).map(exercise => ({
    id: exercise.exId,
    sets: exercise.sets || 1,
    weight: 0,
    ...(Number(exercise.restSec) > 0 ? { restSec: Number(exercise.restSec) } : {}),
    ...(exercise.type === 'time'
      ? { mode: 'time', sec: exercise.timeSec }
      : { mode: 'reps', reps: exercise.reps }),
  }))

  return buildSessionEntries(state, { ex: targets, excludeFromProgression: true })
}
