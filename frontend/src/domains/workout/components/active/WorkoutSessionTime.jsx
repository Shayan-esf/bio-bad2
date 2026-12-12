import Elapsed from '@shared/ui/Elapsed.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

const LONG_WORKOUT_SECONDS = 3 * 60 * 60

export function WorkoutSessionClock({ label, value, paused = false, onToggle, disabled = false, readyToSave = false, valueId }) {
  const actionLabel = paused ? t('Resume workout') : t('Pause workout')
  return (
    <div className="workout-session-clock">
      <div className="workout-session-clock-reading">
        <span>{label}</span>
        <strong id={valueId} dir="ltr">{value}</strong>
      </div>
      {readyToSave ? <Icon name="checkCircle" size={24} /> : (
        <button type="button" className="whdr-clock" onClick={onToggle} disabled={disabled}
          aria-label={actionLabel} aria-describedby={valueId} title={actionLabel}>
          <Icon name={paused ? 'play' : 'pause'} size={24} />
        </button>
      )}
    </div>
  )
}

export default function WorkoutSessionTime({ start, pausedAt, completedAt, onPause, timingSet }) {
  const readyToSave = completedAt != null

  return (
    <WorkoutSessionClock
      label={t(readyToSave ? 'Ready to save' : 'Duration')}
      value={<Elapsed start={start} end={completedAt ?? pausedAt} showHours warningAfterSeconds={LONG_WORKOUT_SECONDS} />}
      valueId="active-workout-elapsed"
      onToggle={onPause}
      disabled={timingSet}
      readyToSave={readyToSave}
    />
  )
}
