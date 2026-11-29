import { allExercises } from '@domains/exercises/lib/exercises.js'
import { exAvailable } from '@domains/exercises/lib/equipment.js'
import { getMovementPattern, getSmartExerciseSwaps, MOVEMENT_PATTERNS } from '@domains/exercises/lib/smart-swap.js'
import { effectiveRoutines } from '@domains/workout/lib/history/history.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'

export function quickSwapContext(state, date) {
  const catalogue = allExercises(state)
  const option = (entry, routineName) => {
    const exercise = catalogue.find(ex => ex.id === entry?.id)
    return exercise ? { exercise, name: exerciseNameFor(exercise) || exercise.n, routineName } : null
  }
  const active = state?.active
  if (active && !active.editingWorkoutId) {
    const index = active.cur ?? 0
    const entry = active.entries?.[index]
    const routineName = state.routines?.find(routine => routine.id === entry?.rid)?.name || active.name
    const current = option(entry, routineName)
    return { current, options: [], activeKey: JSON.stringify([active.id, index, entry?.id, entry?.occurrenceId]) }
  }
  const options = effectiveRoutines(state, date).flatMap(routine =>
    (routine.ex || []).map(entry => option(entry, routine.name)).filter(Boolean))
  return { current: options.length === 1 ? options[0] : null, options, activeKey: null }
}

export function quickSwapAlternatives(state, exercise, limit = 3) {
  const pattern = getMovementPattern(exercise)
  if (!exercise.tg || pattern === MOVEMENT_PATTERNS.OTHER) return []
  const isolation = name => /\b(?:fly|flye|pec deck|leg extension|leg curl|pullover)\b/i.exec(name || '')?.[0]
    ?.toLowerCase().replace(/^(flye?|pec deck)$/, 'fly')
  const isolationType = isolation(exercise.n)
  const candidates = allExercises(state).filter(candidate =>
    candidate.eq !== exercise.eq && ['dumbbell', 'barbell', 'body weight'].includes(candidate.eq)
    && candidate.tg === exercise.tg && candidate.bp === exercise.bp
    && ['strength', 'calisthenics'].includes(candidate.cat)
    && isolation(candidate.n) === isolationType
    && getMovementPattern(candidate) === pattern && exAvailable(state, candidate))
  return getSmartExerciseSwaps(candidates, exercise, { reason: 'busy', limit })
}

export function quickSwapAlternative(state, exercise) {
  return quickSwapAlternatives(state, exercise, 1)[0] || null
}
