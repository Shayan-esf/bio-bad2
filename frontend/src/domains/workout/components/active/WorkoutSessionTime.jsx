import Elapsed from '@shared/ui/Elapsed.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

const LONG_WORKOUT_SECONDS = 3 * 60 * 60

export default function WorkoutSessionTime({ start, pausedAt, completedAt, onPause, timingSet }) {
  const readyToSave = completedAt != null

  return (
    <div className="workout-session-clock">
      <Icon name="timer" className="workout-session-clock-icon" />
      <div className="workout-session-clock-reading">
        <span>{t(readyToSave ? 'Ready to save' : 'Duration')}</span>
        <strong id="active-workout-elapsed">
          <Elapsed start={start} end={completedAt ?? pausedAt} showHours warningAfterSeconds={LONG_WORKOUT_SECONDS} />
        </strong>
      </div>
      {readyToSave ? <Icon name="checkCircle" /> : (
        <button type="button" className="whdr-clock" onClick={onPause} disabled={timingSet}
          aria-label={t('Pause workout')} aria-describedby="active-workout-elapsed" title={t('Pause workout')}>
          <Icon name="pause" />
        </button>
      )}
    </div>
  )
}
