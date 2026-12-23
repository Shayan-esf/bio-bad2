import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
import { CaloriesBurnCard } from '@domains/health/features/calories-burn/index.js'
import { BloodPressureCard } from '@domains/health/features/blood-pressure/index.js'
import { BodyCompositionCard } from '@domains/health/features/body-composition/index.js'

export default function HealthAddonCards({
  S,
  isFa,
  telemetry,
  energyCard,
  shouldShowCard,
  handleCardClick,
  isConnected = false,
  metricStatus = null,
}) {
  const effectiveConnected = Boolean(isConnected || telemetry.syncStatus?.isConnected)
  return (
    <>
      {(shouldShowCard('health_calories_burn') || (!MOBILE && isLocalhost())) && (
        <CaloriesBurnCard
          {...energyCard}
          isConnected={effectiveConnected}
          emptyMessage={metricStatus?.('READ_ACTIVE_CALORIES_BURNED')}
          onClick={() =>
            handleCardClick({
              route: '/health/records/energy',
              label: t("Calories & Energy"),
              icon: 'flame',
              tone: 'orange',
              metricValue: energyCard.hasData && energyCard.activeCalories != null
                ? (isFa ? `${toPersianDigits(energyCard.activeCalories)} کالری فعال` : `${energyCard.activeCalories} kcal active`)
                : null,
              metricSub: t("Expenditure"),
            })
          }
        />
      )}

      {S?.addons?.health_blood_pressure === 'active' && (
        <BloodPressureCard
          systolic={telemetry.bloodPressure.systolic}
          diastolic={telemetry.bloodPressure.diastolic}
          pulse={telemetry.bloodPressure.pulse}
          status={telemetry.bloodPressure.status}
          hasData={telemetry.bloodPressure.hasData}
          isConnected={effectiveConnected}
          emptyMessage={metricStatus?.('READ_BLOOD_PRESSURE')}
          onClick={() =>
            handleCardClick({
              route: '/health/records/blood-pressure',
              healthDate: telemetry.bloodPressure.date,
              label: t("Blood Pressure Telemetry"),
              icon: 'gauge',
              tone: 'indigo',
              metricValue: telemetry.bloodPressure.hasData && telemetry.bloodPressure.systolic != null
                ? `${toPersianDigits(telemetry.bloodPressure.systolic)} / ${toPersianDigits(telemetry.bloodPressure.diastolic)} mmHg`
                : null,
              metricSub: telemetry.bloodPressure.hasData && telemetry.bloodPressure.pulse != null
                ? (isFa
                    ? `نبض: ${toPersianDigits(telemetry.bloodPressure.pulse)} BPM`
                    : `Pulse: ${telemetry.bloodPressure.pulse} BPM`)
                : null,
            })
          }
        />
      )}

      {S?.addons?.health_body_composition === 'active' && (
        <BodyCompositionCard
          weightKg={telemetry.bodyComposition.weightKg}
          bodyFatPercent={telemetry.bodyComposition.bodyFatPercent}
          bmi={telemetry.bodyComposition.bmi}
          unit={telemetry.bodyComposition.unit}
          hasData={telemetry.bodyComposition.hasData}
          isConnected={effectiveConnected}
          emptyMessage={metricStatus?.('READ_WEIGHT')}
          onClick={() =>
            handleCardClick({
              route: '/health/records/body-composition',
              healthDate: telemetry.bodyComposition.date,
              label: t("Body Composition"),
              icon: 'scale',
              tone: 'mint',
              metricValue: telemetry.bodyComposition.hasData && telemetry.bodyComposition.weightKg != null
                ? `${toPersianDigits(telemetry.bodyComposition.weightKg)} ${telemetry.bodyComposition.unit === 'lb' ? (t("lb")) : (t("kg"))}`
                : null,
              metricSub: t("Bioimpedance Scale"),
            })
          }
        />
      )}
    </>
  )
}
