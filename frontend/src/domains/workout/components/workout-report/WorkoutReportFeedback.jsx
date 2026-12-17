import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { fmtNum, fmtVol } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { useStore } from '@store/core/useStore.js'
import { stampWorkout } from '@domains/sync/lib/sync-merge.js'
import { sameWorkout } from '../../lib/workout-date.js'
import { workoutAt, workoutVolume } from '../../lib/history/history.js'
import './workout-report-overview.css'

const exerciseSignature = workout => (workout.entries || []).map(entry => entry.id).sort().join('|')
const routineSignature = workout => [...(workout.routineIds?.length ? workout.routineIds : [workout.routineId].filter(Boolean))].sort().join('|')

export function WorkoutVolumeComparison({ w, st, isFa }) {
  const currentTime = workoutAt(w)
  const signature = exerciseSignature(w)
  const routine = routineSignature(w)
  const volume = workoutVolume(w)
  if (!signature || !Number.isFinite(currentTime) || !(volume > 0)) return null

  const prior = (st.workouts || []).reduce((last, item) => {
    const time = workoutAt(item)
    if (!Number.isFinite(time) || sameWorkout(item, w) || time >= currentTime || (last && workoutAt(last) >= time)) return last
    return exerciseSignature(item) === signature && routineSignature(item) === routine ? item : last
  }, null)
  const previousVolume = prior ? workoutVolume(prior) : 0
  if (!(previousVolume > 0)) return null
  const change = Math.round((volume / previousVolume - 1) * 100)
  const deltaTone = change > 0 ? 'up' : change < 0 ? 'down' : 'flat'
  const iconTone = change > 0 ? 'emerald' : change < 0 ? 'rose' : 'blue'
  const deltaLabel = `${change > 0 ? '+' : change < 0 ? '−' : ''}${fmtNum(Math.abs(change))}${isFa ? '٪' : '%'}`

  return (
    <section
      className="workout-recap-card workout-recap-comparison-card"
      data-delta={deltaTone}
      aria-label={isFa ? 'مقایسه حجم تمرین با جلسه قبلی' : 'Volume vs previous matching workout'}
    >
      <header className="workout-recap-heading">
        <div className="workout-recap-heading-lead">
          <CardIcon name="chartLine" tone={iconTone} size="md" />
          <div>
            <h3>{isFa ? 'نسبت به جلسه مشابه قبل' : 'Volume vs previous matching workout'}</h3>
          </div>
        </div>
        <span className="workout-recap-delta-pill" data-delta={deltaTone} dir="ltr">
          {deltaLabel}
        </span>
      </header>

      <div className="workout-recap-comparison-grid">
        <div className="workout-recap-stat-tile">
          <span className="workout-recap-stat-label">{isFa ? 'جلسهٔ قبلی' : 'Previous'}</span>
          <strong className="workout-recap-stat-value muted">{fmtVol(previousVolume, st.unit)}</strong>
        </div>
        <span className="workout-recap-comparison-arrow" aria-hidden>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={16} />
        </span>
        <div className="workout-recap-stat-tile is-current" data-delta={deltaTone}>
          <span className="workout-recap-stat-label">{isFa ? 'این جلسه' : 'This session'}</span>
          <strong className="workout-recap-stat-value">{fmtVol(volume, st.unit)}</strong>
        </div>
      </div>
    </section>
  )
}

const responses = [
  ['low', 'کم بود', 'Too little'],
  ['right', 'مناسب بود', 'About right'],
  ['high', 'زیاد بود', 'Too much'],
]

export function WorkoutMuscleFeedback({ workout, loadMap, isFa }) {
  const live = useStore(s => s.S.workouts?.find(item => sameWorkout(item, workout)))
  const update = useStore(s => s.update)
  const muscles = Object.entries(loadMap || {}).filter(([, load]) => load > 0)
    .sort((a, b) => b[1] - a[1]).slice(0, 4)
  if (!live || !muscles.length) return null

  const select = (muscle, response) => update(s => {
    const record = s.workouts.find(item => sameWorkout(item, workout))
    if (!record) return
    const feedback = { ...record.muscleFeedback }
    if (feedback[muscle] === response) delete feedback[muscle]
    else feedback[muscle] = response
    record.muscleFeedback = feedback
    stampWorkout(record)
  })
  return <section className="workout-recap-card workout-recap-feedback-card">
    <header className="workout-recap-heading">
      <div className="workout-recap-heading-lead">
        <CardIcon name="dumbbell" tone="purple" size="md" />
        <div>
          <h3>{isFa ? 'حجم تمرین هر عضله' : 'Training volume by muscle'}</h3>
        </div>
      </div>
      <span className="workout-recap-optional-pill">{isFa ? 'اختیاری' : t('Optional')}</span>
    </header>
    <div className="workout-recap-feedback-list">
      {muscles.map(([muscle]) => <fieldset className="workout-recap-feedback" key={muscle}>
        <legend>{t(MUSCLE_NAME[muscle] || muscle)}</legend>
        <div>
          {responses.map(([id, fa, en]) => <button key={id} type="button" data-tone={id}
            aria-pressed={live.muscleFeedback?.[muscle] === id} onClick={() => select(muscle, id)}>
            {isFa ? fa : en}
          </button>)}
        </div>
      </fieldset>)}
    </div>
  </section>
}
