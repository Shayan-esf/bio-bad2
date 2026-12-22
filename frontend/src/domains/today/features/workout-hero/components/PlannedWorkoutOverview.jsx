import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function PlannedWorkoutOverview({ isFa, plannedExCount, estimatedWorkoutMinutes }) {
  const number = value => isFa ? toPersianDigits(value) : value
  if (!plannedExCount && !estimatedWorkoutMinutes) return null

  return (
    <div className="workout-hero-metrics">
      {plannedExCount > 0 && (
        <span className="workout-hero-metric">
          <strong className="workout-hero-metric-val">{number(plannedExCount)}</strong>{' '}
          <span className="workout-hero-metric-unit">{t("exercises")}</span>
        </span>
      )}
      {estimatedWorkoutMinutes > 0 && (
        <span className="workout-hero-metric">
          <span className="workout-hero-metric-approx">≈</span>{' '}
          <strong className="workout-hero-metric-val">{number(estimatedWorkoutMinutes)}</strong>{' '}
          <span className="workout-hero-metric-unit">{t("min")}</span>
        </span>
      )}
    </div>
  )
}
