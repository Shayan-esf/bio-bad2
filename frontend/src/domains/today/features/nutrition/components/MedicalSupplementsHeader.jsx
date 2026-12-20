import { t } from '@shared/lib/i18n/i18n.js'
import { DailyIntakeCardHeader } from '@domains/nutrition/index.js'

export default function MedicalSupplementsHeader({
  isFa,
  total,
  takenCount,
  children,
}) {
  return (
    <DailyIntakeCardHeader id="daily-supplement-title" title={t("Daily supplements")}
      subtitle={t("Track today’s supplement intake")}
      icon="pill" isFa={isFa} done={takenCount} total={total}>
      {children}
    </DailyIntakeCardHeader>
  )
}
