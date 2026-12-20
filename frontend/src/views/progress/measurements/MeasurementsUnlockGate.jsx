import { t } from '@shared/lib/i18n/i18n.js'
import FeatureUnlockGate from '@shared/ui/FeatureUnlockGate.jsx'
import { measurementLogSheet } from './measurement-sheets.jsx'

export default function MeasurementsUnlockGate({ isFa, S }) {
  return (
    <>
    {/* Feature Unlock Gate if user skipped measurements in questionnaire */}
    {(!S.measurements || !S.measurements.length) && (
      <FeatureUnlockGate
        featureName={t("Body Measurements")}
        featureBadge={t("Setup Required")}
        icon="ruler"
        title={t("Log First Measurement")}
        description={isFa
          ? 'در پرسشنامه ثبت سایزها را رد کرده بودید. اکنون با ثبت اولین سایز (مثلاً دور بازو یا کمر)، نقشه آناتومی و نمودار پیشرفت سایز فعال می‌شود.'
          : 'You skipped body measurements in the questionnaire. Log your first measurement to unlock the body map.'}
        options={[
          { value: 'waist', label: t("Waist"), icon: 'shield' },
          { value: 'upperArmRight', label: t("Arms"), icon: 'dumbbell' },
          { value: 'chest', label: t("Chest"), icon: 'sparkles' },
        ]}
        defaultValue="waist"
        unlockText={t("Log Size & Unlock")}
        onUnlock={() => {
          measurementLogSheet()
        }}
      />
    )}
    </>
  )
}