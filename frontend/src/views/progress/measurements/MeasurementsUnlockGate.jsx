import FeatureUnlockGate from '@shared/ui/FeatureUnlockGate.jsx'
import { measurementLogSheet } from './measurement-sheets.jsx'

export default function MeasurementsUnlockGate({ isFa, S }) {
  return (
    <>
    {/* Feature Unlock Gate if user skipped measurements in questionnaire */}
    {(!S.measurements || !S.measurements.length) && (
      <FeatureUnlockGate
        featureName={isFa ? 'سایز و ابعاد بدن' : 'Body Measurements'}
        featureBadge={isFa ? 'نیاز به ثبت اولیه' : 'Setup Required'}
        icon="ruler"
        title={isFa ? 'ثبت اولین سایز برای فعال‌سازی نقشه آناتومی' : 'Log First Measurement'}
        description={isFa
          ? 'در پرسشنامه ثبت سایزها را رد کرده بودید. اکنون با ثبت اولین سایز (مثلاً دور بازو یا کمر)، نقشه آناتومی و نمودار پیشرفت سایز فعال می‌شود.'
          : 'You skipped body measurements in the questionnaire. Log your first measurement to unlock the body map.'}
        options={[
          { value: 'waist', label: isFa ? 'دور کمر' : 'Waist', icon: 'shield' },
          { value: 'upperArmRight', label: isFa ? 'دور بازو' : 'Arms', icon: 'dumbbell' },
          { value: 'chest', label: isFa ? 'دور سینه' : 'Chest', icon: 'sparkles' },
        ]}
        defaultValue="waist"
        unlockText={isFa ? 'ثبت اولین سایز و آنلاک نقشه' : 'Log Size & Unlock'}
        onUnlock={() => {
          measurementLogSheet()
        }}
      />
    )}
    </>
  )
}