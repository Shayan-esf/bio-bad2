import { t } from '@shared/lib/i18n/i18n.js'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'

export function ProgressionEmptyState({ isFa }) {
  return (
    <div className="card text-center" style={{ padding: '28px 16px', textAlign: 'center' }}>
      <IllustratedIcon name="workoutProgression" size={48} className="mx-auto mb-2" />
      <div style={{ fontWeight: 700, fontSize: 14 }}>{t("No strength exercises logged for comparison")}</div>
      <div className="dim small" style={{ marginTop: 4 }}>{t("Progressive overload tracking requires strength exercises with logged work sets.")}</div>
    </div>
  )
}
