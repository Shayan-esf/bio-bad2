import { fmtNum } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export function FinishInsightsCard({ isFa, done, planned, hasRoutine, weightUp, repsUp, topMuscles }) {
  const showCompletion = hasRoutine && planned > 0
  const showProgress = weightUp > 0 || repsUp > 0
  const showMuscles = topMuscles?.length > 0
  if (!showCompletion && !showProgress && !showMuscles) return null

  const pct = showCompletion ? Math.min(100, Math.round((done / planned) * 100)) : 0
  const progressParts = [
    weightUp > 0 && (isFa ? `${fmtNum(weightUp)} افزایش وزنه` : `${fmtNum(weightUp)} heavier`),
    repsUp > 0 && (isFa ? `${fmtNum(repsUp)} افزایش تکرار` : `${fmtNum(repsUp)} more reps`),
  ].filter(Boolean)

  return (
    <section className="workout-recap-card finish-insights-card">
      <header className="workout-recap-heading">
        <div className="workout-recap-heading-lead">
          <CardIcon name="sparkles" tone="purple" size="sm" />
          <h3>{isFa ? 'نکات کلیدی جلسه' : 'Session insights'}</h3>
        </div>
      </header>

      <div className="finish-insights-list">
        {showCompletion && (
          <div className="finish-insight-row">
            <span className="finish-insight-label">
              <Icon name="target" aria-hidden="true" />
              <span>{isFa ? 'تکمیل برنامه' : 'Plan completion'}</span>
            </span>
            <span className="finish-insight-val">
              {isFa
                ? `${fmtNum(done)} از ${fmtNum(planned)} ست (${fmtNum(pct)}٪)`
                : `${fmtNum(done)} / ${fmtNum(planned)} sets (${fmtNum(pct)}%)`}
            </span>
          </div>
        )}

        {showProgress && (
          <div className="finish-insight-row is-positive">
            <span className="finish-insight-label">
              <Icon name="arrowUp" aria-hidden="true" />
              <span>{isFa ? 'پیشرفت نسبت به قبل' : 'Progress vs last'}</span>
            </span>
            <span className="finish-insight-val">{progressParts.join(' · ')}</span>
          </div>
        )}

        {showMuscles && (
          <div className="finish-insight-row is-muscles">
            <span className="finish-insight-label">
              <Icon name="dumbbell" aria-hidden="true" />
              <span>{isFa ? 'عضلات اصلی' : 'Focus muscles'}</span>
            </span>
            <div className="finish-insight-chips">
              {topMuscles.map(name => (
                <span key={name} className="finish-insight-chip">{name}</span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
