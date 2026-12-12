import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

export default function SupersetHeader({ title, onUnpair }) {
  const label = t('Superset')
  const name = title?.replace(/^(?:سوپرست|superset)\s*[:：-]?\s*/i, '').trim()
  return (
    <div className="ss-hd">
      <span className="ss-hd-icon" aria-hidden="true"><Icon name="layers" /></span>
      <div className="ss-hd-text">
        <span className="ss-hd-type">{label}</span>
        {name && <h2 className="ss-hd-label">{name}</h2>}
      </div>
      <button type="button" className="ss-unpair" onClick={onUnpair}>
        {t('Unpair')}
      </button>
    </div>
  )
}
