import { Media, hasWorkoutMedia } from '@domains/media/index.js'
import { t } from '@shared/lib/i18n/i18n.js'

export default function WorkoutExerciseMedia({ ex, size, compact }) {
  if (size === 'off' || !hasWorkoutMedia(ex)) return null

  return <section className="workout-exercise-media" aria-label={t('Exercise demonstration')} data-swipe-ignore>
    <Media ex={ex} compact={compact || size === 'mini'} />
  </section>
}
