import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

export default function SupersetHeader({ title, rest, onUnpair }) {
  return (
    <div className="ss-hd">
      <span className="ss-hd-icon" aria-hidden="true"><Icon name="link" /></span>
      <h2 className="ss-hd-label">{title}</h2>
      <span className="ss-sub"><Icon name="clock" />{rest}</span>
      <button type="button" className="ss-unpair" onClick={onUnpair}>
        <Icon name="linkOff" />{t('Unpair')}
      </button>
    </div>
  )
}
