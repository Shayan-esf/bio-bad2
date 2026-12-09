import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import './workout-overview.css'

export default function LightSessionBanner({ onTurnOff }) {
  return <div className="workout-light-session workout-light-session-active">
    <Icon name="chartLineSlash" />
    <div>
      <strong>{t('Light session')}</strong>
      <small>{t('Excluded from progression')}</small>
    </div>
    {onTurnOff && <button type="button" onClick={onTurnOff}>{t('Turn off')}</button>}
  </div>
}
