import { fmtNum } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { workoutDuration } from '../../../lib/history/history.js'

const completedRepsOf = set => {
  if (!set) return 0
  if (set.sides && (set.sides.L || set.sides.R)) {
    return completedRepsOf(set.sides.L) + completedRepsOf(set.sides.R)
  }
  if (!set.done) return 0
  const base = Number(set.r) || 0
  const drops = Array.isArray(set.drops)
    ? set.drops.reduce((sum, d) => sum + (Number(d?.r) || 0), 0)
    : 0
  return base + drops
}

export function FinishMetricsGrid({ w, doneSets, isFa }) {
  const elapsed = workoutDuration(w)
  const totalReps = (Array.isArray(w?.entries) ? w.entries : []).reduce(
    (sum, entry) => sum + (Array.isArray(entry?.sets) ? entry.sets : []).reduce(
      (sAcc, s) => sAcc + (s && s.type !== 'warmup' && !s.warmup ? completedRepsOf(s) : 0),
      0,
    ),
    0,
  )
  const seconds = elapsed > 0 ? Math.max(1, Math.floor(elapsed / 1000)) : 0
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const minuteText = hours ? String(minutes % 60).padStart(2, '0') : String(minutes)
  const secondText = String(seconds % 60).padStart(2, '0')
  const clock = seconds ? [hours || null, minuteText, secondText].filter(Boolean).join(':') : '—'

  return (
    <dl className="workout-recap-metrics">
      <div className="workout-recap-metric-tile is-duration">
        <div className="workout-recap-metric-head justify-center">
          <CardIcon name="clock" tone="blue" size="sm" className="workout-recap-metric-icon" />
          <dt className="text-center">{t('Duration')}</dt>
        </div>
        <dd className="text-center"><bdi dir="ltr">{isFa ? toPersianDigits(clock) : clock}</bdi></dd>
      </div>

      <div className="workout-recap-metric-tile is-sets">
        <div className="workout-recap-metric-head justify-center">
          <CardIcon name="checkCircle" tone="mint" size="sm" className="workout-recap-metric-icon" />
          <dt className="text-center">{t('Sets')}</dt>
        </div>
        <dd className="text-center">
          <span className="inline-flex items-baseline justify-center gap-1">
            <span>{fmtNum(doneSets)}</span>
            <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'ست' : 'sets'}</span>
          </span>
        </dd>
      </div>

      <div className="workout-recap-metric-tile is-volume">
        <div className="workout-recap-metric-head justify-center">
          <CardIcon name="repeat" tone="amber" size="sm" className="workout-recap-metric-icon" />
          <dt className="text-center">{isFa ? 'مجموع تکرار' : 'Total Reps'}</dt>
        </div>
        <dd className={`text-center ${totalReps > 0 ? '' : 'is-muted'}`.trim()}>
          {totalReps > 0 ? (
            <span className="inline-flex items-baseline justify-center gap-1" dir={isFa ? 'rtl' : 'ltr'}>
              <span className="text-[11px] font-bold text-[var(--label-2)]" dir="ltr">reps</span>
              <bdi dir="ltr">{fmtNum(totalReps)}</bdi>
            </span>
          ) : '—'}
        </dd>
      </div>
    </dl>
  )
}
