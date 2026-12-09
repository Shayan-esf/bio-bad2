import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import BodyMap from '@shared/ui/charts/BodyMap.jsx'

export function FinishMusclesCard({ topMuscles, loadMap, st }) {
  if (!topMuscles.length) return null
  return <details className="workout-recap-card finish-muscle-details">
    <summary>
      <span className="finish-detail-name">
        <h3>{t('What you just trained')}</h3>
        <small>{topMuscles.join(' · ')}</small>
      </span>
      <Icon name="chevronDown" />
    </summary>
    <div className="finish-bodymap-box">
      <BodyMap load={loadMap} body={st.body} />
    </div>
  </details>
}
