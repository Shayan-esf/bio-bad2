import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export function ProgressionEmptyState({ isFa }) {
  return (
    <div className="card text-center" style={{ padding: '28px 16px', textAlign: 'center' }}>
      <Icon name="chartLine" style={{ fontSize: 32, color: 'var(--label-3)', marginBottom: 8 }} />
      <div style={{ fontWeight: 700, fontSize: 14 }}>{t("No strength exercises logged for comparison")}</div>
      <div className="dim small" style={{ marginTop: 4 }}>{t("Progressive overload tracking requires strength exercises with logged work sets.")}</div>
    </div>
  )
}
