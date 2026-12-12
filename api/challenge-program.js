/* Sanitises the coach-authored 30-day challenge programme.
 *
 * The programme is a weekly template: each entry is one training (or rest) day that the player
 * repeats across the challenge duration. Exercises reference catalogue ids so the day view can
 * still load the animation, muscles and instructions for each movement.
 */

const str = value => String(value ?? '').trim()

const toLatin = value => String(value ?? '')
  .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
  .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))

const int = (value, min, max, fallback) => {
  const n = Math.round(Number(toLatin(value)))
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

export function normalizeChallengeProgram(raw, maxDays = 120) {
  if (!raw || typeof raw !== 'object') return null

  const days = (Array.isArray(raw.days) ? raw.days : [])
    .slice(0, maxDays)
    .map((day, index) => {
      const cleanExercises = list => (Array.isArray(list) ? list : [])
        .slice(0, 15)
        .map(exercise => {
          const exId = str(exercise?.exId || exercise?.id).slice(0, 40)
          const name = str(exercise?.name).slice(0, 80)
          if (!exId || !name) return null
          const type = exercise?.type === 'time' ? 'time' : 'reps'
          return {
            exId,
            name,
            type,
            perSide: exercise?.perSide === true,
            ...(exercise?.setCount != null ? { setCount: int(exercise.setCount, 1, 6, 3) } : {}),
            ...(exercise?.restSec != null ? { restSec: int(exercise.restSec, 0, 600, 0) } : {}),
            cue: str(exercise?.cue).slice(0, 300),
            alternative: str(exercise?.alternative).slice(0, 200),
            reps: int(exercise?.reps, 1, 100, 12),
            timeSec: int(exercise?.timeSec, 5, 600, 30)
          }
        })
        .filter(Boolean)

      const exercises = cleanExercises(day?.exercises)

      return {
        id: str(day?.id || `day_${index + 1}`).slice(0, 40),
        title: str(day?.title).slice(0, 80),
        targetMuscles: str(day?.targetMuscles).slice(0, 80),
        rest: day?.rest === true,
        restKind: ['rest', 'recovery'].includes(day?.restKind) ? day.restKind : undefined,
        ...(day?.layout === 'sets' ? { layout: 'sets' } : {}),
        rounds: int(day?.rounds, 1, 6, 2),
        restBetweenExercises: int(day?.restBetweenExercises, 0, 600, 0),
        restBetweenRounds: int(day?.restBetweenRounds, 0, 600, 0),
        note: str(day?.note).slice(0, 300),
        exercises,
        ...(Array.isArray(day?.warmupExercises) ? { warmupExercises: cleanExercises(day.warmupExercises) } : {}),
        ...(Array.isArray(day?.cooldownExercises) ? { cooldownExercises: cleanExercises(day.cooldownExercises) } : {})
      }
    })
    .filter(day => day.exercises.length > 0 || (day.rest && (day.title || day.note)))

  if (days.length === 0) return null
  return { days, notes: str(raw.notes).slice(0, 500) }
}
