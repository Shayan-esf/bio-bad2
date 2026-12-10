import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { setsDone, setUnitsTotal } from '@domains/workout/lib/history/history.js'

export default function ActiveWorkoutBanner({ isFa, workout }) {
  const total = setUnitsTotal(workout?.entries)
  if (!total) return null

  const done = setsDone(workout)
  const label = isFa ? 'پیشرفت ست‌ها' : 'Set progress'
  const count = isFa
    ? `${toPersianDigits(done)} از ${toPersianDigits(total)}`
    : `${done} of ${total}`

  return (
    <div className="workout-hero-metrics">
      <span className="workout-hero-metric">
        {count} {isFa ? 'ست' : 'sets'}
      </span>
      <progress className="workout-hero-progress" aria-label={label} aria-valuetext={count} value={done} max={total} />
    </div>
  )
}
