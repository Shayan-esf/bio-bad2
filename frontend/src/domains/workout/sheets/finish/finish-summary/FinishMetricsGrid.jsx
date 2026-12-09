import { fmtNum, fmtVol } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { workoutDuration, workoutVolume } from '../../../lib/history/history.js'

export function FinishMetricsGrid({ w, doneSets, unit, isFa }) {
  const elapsed = workoutDuration(w)
  const volume = workoutVolume(w)
  const seconds = elapsed > 0 ? Math.max(1, Math.floor(elapsed / 1000)) : 0
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const minuteText = hours ? String(minutes % 60).padStart(2, '0') : String(minutes)
  const secondText = String(seconds % 60).padStart(2, '0')
  const clock = seconds ? [hours || null, minuteText, secondText].filter(Boolean).join(':') : '—'

  return (
    <dl className="workout-recap-metrics">
      <div className="workout-recap-metric-tile is-duration">
        <div className="workout-recap-metric-head">
          <CardIcon name="clock" tone="blue" size="sm" className="workout-recap-metric-icon" />
          <dt>{t('Duration')}</dt>
        </div>
        <dd><bdi dir="ltr">{isFa ? toPersianDigits(clock) : clock}</bdi></dd>
      </div>

      <div className="workout-recap-metric-tile is-sets">
        <div className="workout-recap-metric-head">
          <CardIcon name="checkCircle" tone="mint" size="sm" className="workout-recap-metric-icon" />
          <dt>{t('Sets')}</dt>
        </div>
        <dd>{fmtNum(doneSets)}</dd>
      </div>

      <div className="workout-recap-metric-tile is-volume">
        <div className="workout-recap-metric-head">
          <CardIcon name="dumbbell" tone="amber" size="sm" className="workout-recap-metric-icon" />
          <dt>{t('Volume')}</dt>
        </div>
        <dd className={volume > 0 ? undefined : 'is-muted'}>{volume > 0 ? fmtVol(volume, unit) : '—'}</dd>
      </div>
    </dl>
  )
}
