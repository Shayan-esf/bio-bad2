import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { StepsActivityCard } from '@domains/health/features/steps-activity/index.js'
import { SleepTelemetryCard } from '@domains/health/features/sleep-telemetry/index.js'
import { HeartRateCard } from '@domains/health/features/heart-rate/index.js'
import { BloodOxygenCard } from '@domains/health/features/blood-oxygen/index.js'

export default function HealthPrimaryVitalsCards({
  isFa,
  telemetry,
  shouldShowCard,
  metricStatus,
  handleCardClick,
  liveCadenceSpm,
  phoneStatus,
  handleRequestPhonePermission,
  isConnected,
  syncing,
  loading,
  statusInfo,
}) {
  const effectiveConnected = Boolean(isConnected || telemetry.syncStatus?.isConnected)
  return (
    <>
      {/* 1. Steps & Activity Card */}
      {shouldShowCard('health_steps_activity') && (
        <StepsActivityCard
          steps={telemetry.steps.steps}
          emptyMessage={metricStatus('READ_STEPS')}
          isConnected={effectiveConnected}
          goal={telemetry.steps.goal}
          distanceMeters={telemetry.steps.distanceMeters}
          activeMinutes={telemetry.steps.activeMinutes}
          hasData={telemetry.steps.hasData}
          source={telemetry.steps.source}
          liveCadenceSpm={liveCadenceSpm}
          phoneStatus={phoneStatus}
          onRequestPhonePermission={handleRequestPhonePermission}
          onClick={() =>
            handleCardClick({
              route: '/steps',
              label: t("Daily Steps & Mobility"),
              icon: 'steps',
              tone: 'amber',
              metricValue: telemetry.steps.hasData && telemetry.steps.steps != null
                ? (isFa
                    ? `${toPersianDigits(telemetry.steps.steps.toLocaleString())} گام`
                    : `${telemetry.steps.steps.toLocaleString()} steps`)
                : null,
              metricSub: telemetry.steps.hasData && telemetry.steps.steps != null
                ? (isFa
                    ? `${toPersianDigits(Math.round((telemetry.steps.steps / (telemetry.steps.goal || 10000)) * 100))}٪ تحقق هدف`
                    : `${Math.round((telemetry.steps.steps / (telemetry.steps.goal || 10000)) * 100)}% goal`)
                : null,
            })
          }
        />
      )}

      {/* 2. Sleep Telemetry & Stages */}
      <SleepTelemetryCard
        durationMinutes={telemetry.sleep.durationMinutes}
        bedTime={telemetry.sleep.bedTime}
        wakeTime={telemetry.sleep.wakeTime}
        score={telemetry.sleep.score}
        deepMinutes={telemetry.sleep.deepMinutes}
        remMinutes={telemetry.sleep.remMinutes}
        lightMinutes={telemetry.sleep.lightMinutes}
        awakeMinutes={telemetry.sleep.awakeMinutes}
        hasData={telemetry.sleep.hasData}
        isConnected={effectiveConnected}
        emptyMessage={metricStatus('READ_SLEEP')}
        syncing={syncing}
        isChecking={loading || statusInfo?.status === 'checking'}
        provider={statusInfo?.provider || 'health_connect'}
        onClick={() =>
          handleCardClick({
            route: '/sleep',
            healthDate: telemetry.sleep.date,
            label: t("Sleep Telemetry"),
            icon: 'sleepTelemetry',
            tone: 'blue',
            metricValue: telemetry.sleep.hasData && telemetry.sleep.durationMinutes != null
              ? `${toPersianDigits(Math.floor(telemetry.sleep.durationMinutes / 60))}:${toPersianDigits(String(telemetry.sleep.durationMinutes % 60).padStart(2, '0'))}`
              : null,
            metricSub: telemetry.sleep.hasData && telemetry.sleep.score != null
              ? (isFa ? `امتیاز ${toPersianDigits(telemetry.sleep.score)}٪` : `Score ${telemetry.sleep.score}%`)
              : null,
          })
        }
      />

      {/* 3. Unified Heart Rate & HRV Cardio-Vitals Card */}
      {(shouldShowCard('health_vitals_heart') || shouldShowCard('health_hrv_recovery')) && (
        <HeartRateCard
          currentBpm={telemetry.heartRate.currentBpm}
          measuredAt={telemetry.heartRate.measuredAt}
          averageBpm={telemetry.heartRate.averageBpm}
          minBpm={telemetry.heartRate.minBpm}
          maxBpm={telemetry.heartRate.maxBpm}
          samples={telemetry.heartRate.samples}
          hasData={telemetry.heartRate.hasData || telemetry.heartRate.currentBpm != null || telemetry.heartRate.averageBpm != null}
          isConnected={effectiveConnected}
          emptyMessage={metricStatus('READ_HEART_RATE')}
          onClick={() =>
            handleCardClick({
              route: '/heart',
              healthDate: telemetry.heartRate.date,
              label: t("Heart Rate & Cardio Vitals"),
              icon: 'heartRate',
              tone: 'pink',
              metricValue: telemetry.heartRate.hasData && telemetry.heartRate.currentBpm != null
                ? `${toPersianDigits(telemetry.heartRate.currentBpm)} BPM`
                : null,
            })
          }
        />
      )}

      {/* 4. Blood Oxygen Saturation */}
      {shouldShowCard('health_blood_oxygen') && (
        <BloodOxygenCard
          spo2={telemetry.bloodOxygen.spo2}
          samples={telemetry.bloodOxygen.samples}
          emptyMessage={metricStatus('READ_OXYGEN_SATURATION')}
          isConnected={effectiveConnected}
          measuredAt={telemetry.bloodOxygen.measuredAt}
          minNightSpo2={telemetry.bloodOxygen.minNightSpo2}
          status={telemetry.bloodOxygen.status}
          hasData={telemetry.bloodOxygen.hasData}
          onClick={() =>
            handleCardClick({
              route: '/blood-oxygen',
              healthDate: telemetry.bloodOxygen.date,
              label: t("Blood Oxygen (SpO2)"),
              icon: 'oxygen',
              tone: 'cyan',
              metricValue: telemetry.bloodOxygen.hasData && telemetry.bloodOxygen.spo2 != null
                ? `${toPersianDigits(telemetry.bloodOxygen.spo2)}٪`
                : null,
              metricSub: telemetry.bloodOxygen.hasData && telemetry.bloodOxygen.minNightSpo2 != null
                ? (isFa
                    ? `کمینه شبانه: ${toPersianDigits(telemetry.bloodOxygen.minNightSpo2)}٪`
                    : `Night min: ${telemetry.bloodOxygen.minNightSpo2}%`)
                : null,
            })
          }
        />
      )}
    </>
  )
}
