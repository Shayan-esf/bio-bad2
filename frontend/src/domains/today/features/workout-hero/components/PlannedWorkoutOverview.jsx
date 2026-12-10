import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function PlannedWorkoutOverview({ isFa, plannedExCount, estimatedWorkoutMinutes }) {
  const number = value => isFa ? toPersianDigits(value) : value
  if (!plannedExCount && !estimatedWorkoutMinutes) return null

  return (
    <div className="workout-hero-metrics">
      {plannedExCount > 0 && (
        <span className="workout-hero-metric">
          {number(plannedExCount)} {isFa ? 'حرکت' : 'exercises'}
        </span>
      )}
      {estimatedWorkoutMinutes > 0 && (
        <span className="workout-hero-metric">
          ≈ {number(estimatedWorkoutMinutes)} {isFa ? 'دقیقه' : 'min'}
        </span>
      )}
    </div>
  )
}
