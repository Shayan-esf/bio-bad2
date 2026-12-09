import { t } from '@shared/lib/i18n/i18n.js'
import { closeThenNav } from '@app/lib/nav.js'
import Icon from '@shared/ui/Icon.jsx'
import { WorkoutReportHero } from '../../../components/workout-report/WorkoutReportHero.jsx'
import { ConfettiCanvas } from '../celebration.jsx'

export function FinishTopBar({ isFa, close, onWheel }) {
  if (!close) return null
  return (
    <div className="finish-topbar" onWheel={onWheel}>
      <h2 className="finish-topbar-title">
        {isFa ? 'خلاصه تمرین' : 'Workout summary'}
      </h2>
      <button
        type="button"
        className="finish-modal-close-btn"
        onClick={() => closeThenNav(close, '/home')}
        aria-label={t('Close')}
      >
        <Icon name="xmark" />
      </button>
    </div>
  )
}

export function FinishHero(props) {
  return <div className="workout-recap-celebration">
    <ConfettiCanvas />
    <WorkoutReportHero {...props} />
  </div>
}
