import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { fmtDate, fmtNum, exCount } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { workoutDay } from '../../lib/history/history.js'
import './workout-report-overview.css'

export function WorkoutReportHero({ w, isFa, prCount = 0, routineGlyph, scoreFormatted }) {
  const hasPr = prCount > 0
  const statusText = hasPr
    ? (isFa ? `${fmtNum(prCount)} رکورد جدید` : `${fmtNum(prCount)} new PR${prCount === 1 ? '' : 's'}`)
    : (isFa ? 'تمرین ثبت شد' : 'Workout logged')
  const date = workoutDay(w)
  const countNum = w.entries?.length || 0
  const countText = isFa ? toPersianDigits(exCount(countNum)) : exCount(countNum)
  const scoreLabel = isFa ? 'امتیاز' : t('Score')

  return (
    <section className={'workout-recap-hero' + (hasPr ? ' has-pr' : '')}>
      <Icon name={hasPr ? 'trophy' : routineGlyph || 'figureStrength'} className="workout-recap-watermark" aria-hidden="true" />

      <div className="workout-recap-hero-top">
        <div className="workout-recap-hero-lead">
          <CardIcon
            name={hasPr ? 'trophy' : routineGlyph || 'figureStrength'}
            tone={hasPr ? 'amber' : 'mint'}
            size="md"
          />
          <span className={'workout-recap-status-pill' + (hasPr ? ' is-pr' : '')}>
            <span className="workout-recap-status-dot" aria-hidden="true" />
            <span>{statusText}</span>
          </span>
        </div>

        {scoreFormatted && (
          <div className="workout-recap-score-box" aria-label={`${scoreLabel} ${scoreFormatted} / ${fmtNum(10)}`}>
            <span className="workout-recap-score-lbl">{scoreLabel}</span>
            <span className="workout-recap-score-val">
              <bdi>{scoreFormatted}</bdi>
              <span className="workout-recap-score-den">/{fmtNum(10)}</span>
            </span>
          </div>
        )}
      </div>

      <h2 className="workout-recap-hero-title">
        {w.name || (hasPr ? (isFa ? 'رکورد شخصی جدید' : 'New personal record') : (isFa ? 'تمرین ثبت شد' : 'Workout logged'))}
      </h2>

      <div className="workout-recap-hero-meta">
        {date && (
          <span className="workout-recap-meta-chip">
            <Icon name="calendar" aria-hidden="true" />
            <span>{fmtDate(date, true)}</span>
          </span>
        )}
        <span className="workout-recap-meta-chip">
          <Icon name="dumbbell" aria-hidden="true" />
          <span>{countText}</span>
        </span>
      </div>
    </section>
  )
}
