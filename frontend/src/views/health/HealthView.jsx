import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { isAddonActive } from '@domains/addons/lib/addon-store.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import HealthConnectModalSheet from '@domains/health/components/HealthConnectModalSheet.jsx'
import HealthSyncHistoryModalSheet from '@domains/health/components/HealthSyncHistoryModalSheet.jsx'
import HealthComingSoonModalSheet from '@domains/health/components/HealthComingSoonModalSheet.jsx'
import HealthTrackerGuideModal from '@domains/health/components/HealthTrackerGuideModal.jsx'
import { fetchHealthLatest } from '@domains/health/platform/health-api.js'
import {
  getProviderStatus,
  loadHealthConfig,
  readProviderAggregates,
  readProviderVitals,
  syncProviderVitalsToBackend,
} from '@domains/health/platform/health-provider.js'

// Sub-components & Features
import HealthSyncBanner from '@domains/health/components/HealthSyncBanner.jsx'
import HealthMetricTile from '@domains/health/components/HealthMetricTile.jsx'
import { resolveHealthTelemetry } from '@domains/health/model/health-telemetry-adapter.js'
import { HealthSyncCard } from '@domains/health/features/sync-status/index.js'
import { StepsActivityCard } from '@domains/health/features/steps-activity/index.js'
import { HeartRateCard } from '@domains/health/features/heart-rate/index.js'
import { HrvRecoveryCard } from '@domains/health/features/hrv-recovery/index.js'
import { SleepTelemetryCard } from '@domains/health/features/sleep-telemetry/index.js'
import { CaloriesBurnCard } from '@domains/health/features/calories-burn/index.js'
import { BloodOxygenCard } from '@domains/health/features/blood-oxygen/index.js'
import { BloodPressureCard } from '@domains/health/features/blood-pressure/index.js'
import { BodyCompositionCard } from '@domains/health/features/body-composition/index.js'
import { SkinTemperatureCard } from '@domains/health/features/skin-temperature/index.js'
import { MenstrualCycleCard } from '@domains/health/features/menstrual-cycle/index.js'

export default function HealthView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'

  // Health Connect status & state
  const [loading, setLoading] = useState(true)
  const [statusInfo, setStatusInfo] = useState({ status: 'checking', granted: false })
  const [healthConfig, setHealthConfig] = useState({ on: false, written: {}, at: 0 })
  const [syncing, setSyncing] = useState(false)
  const [showSettingsSheet, setShowSettingsSheet] = useState(false)
  const [showHistorySheet, setShowHistorySheet] = useState(false)
  const [showGuideModal, setShowGuideModal] = useState(false)
  const [comingSoonFeature, setComingSoonFeature] = useState(null)
  const [vitals, setVitals] = useState(null)
  const [backendData, setBackendData] = useState(null)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    Promise.all([
      getProviderStatus().catch(() => ({ status: 'unsupported', granted: false })),
      loadHealthConfig().catch(() => ({ on: false, written: {}, at: 0 })),
      readProviderAggregates().catch(() => null),
      readProviderVitals().catch(() => null),
      fetchHealthLatest().catch(() => null),
    ]).then(([st, cfg, aggs, vit, backendLatest]) => {
      if (!mounted) return
      setStatusInfo(st || { status: 'unsupported', granted: false })
      setHealthConfig(cfg || { on: false, written: {}, at: 0 })
      setBackendData(backendLatest?.ok ? backendLatest : null)
      setVitals({ aggs, vit })
      setLoading(false)
    }).catch(() => {
      if (!mounted) return
      setLoading(false)
    })

    return () => { mounted = false }
  }, [isFa, toast])

  const handleManualSync = async () => {
    if (loading) return
    const isAvailable = (statusInfo?.status === 'available' && healthConfig?.on) || backendData?.hasData
    if (!isAvailable && statusInfo?.status === 'available') {
      setShowSettingsSheet(true)
      return
    }
    setSyncing(true)
    try {
      const lastWeightEntry = Array.isArray(S?.bodyweight) && S.bodyweight.length > 0
        ? S.bodyweight[S.bodyweight.length - 1]
        : null

      const res = await syncProviderVitalsToBackend({
        weightKg: lastWeightEntry?.w,
        bodyFatPercent: lastWeightEntry?.fat
      })

      const [aggs, vit, backendLatest] = await Promise.all([
        readProviderAggregates().catch(() => null),
        readProviderVitals().catch(() => null),
        fetchHealthLatest().catch(() => null),
      ])
      setVitals({ aggs, vit })
      if (backendLatest?.ok) setBackendData(backendLatest)
      const updatedCfg = await loadHealthConfig()
      setHealthConfig(updatedCfg)

      if (res?.ok) {
        toast(isFa ? 'همگام‌سازی سلامت با سرور با موفقیت انجام شد' : 'Health data synchronized to server successfully')
      } else {
        toast(isFa ? 'داده‌های تله‌متری به‌روزرسانی شد' : 'Telemetry data updated')
      }
    } catch (err) {
      toast(isFa ? 'خطا در همگام‌سازی' : 'Sync error: ' + err.message)
    } finally {
      setSyncing(false)
    }
  }

  // Derive live or mock fallback metrics via telemetry adapter
  const isConnected = !loading && (
    (statusInfo?.status === 'available' && healthConfig?.on) ||
    Boolean(backendData?.hasData)
  )
  const telemetry = resolveHealthTelemetry({
    vitals,
    aggregates: vitals?.aggs,
    backendData,
    S,
    isConnected,
    syncing,
    statusInfo,
    healthConfig,
  })

  const handleCardClick = (cardConfig) => {
    if (loading) return
    if (cardConfig?.route) {
      nav(cardConfig.route)
      return
    }
    setComingSoonFeature(cardConfig)
  }

  return (
    <>
      <div className="page view-enter p-3 sm:p-4 max-w-2xl mx-auto pb-24 text-start transition-all duration-300">
        {/* 1. Page Header */}
        <PageHeader
          showBack={false}
          title={isFa ? 'داشبورد سلامت' : 'Health Hub'}
          subtitle={isFa ? 'پایش جامع شاخص‌های زیستی، Health Connect و Apple Health' : 'Connected Biometrics & Wearable Telemetry'}
          actions={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowGuideModal(true)}
                className="w-9 h-9 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-emerald-600 dark:text-emerald-400 flex items-center justify-center transition-all border border-emerald-500/25 active:scale-95 cursor-pointer shadow-xs"
                title={isFa ? 'راهنمای اتصال پایشگر و ساعت به Health Connect' : 'Tracker & Health Connect Guide'}
                aria-label={isFa ? 'راهنمای اتصال پایشگر و ساعت به Health Connect' : 'Tracker & Health Connect Guide'}
              >
                <Icon name="info" style={{ fontSize: 16 }} />
              </button>
              <button
                type="button"
                onClick={() => setShowHistorySheet(true)}
                className="w-9 h-9 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] flex items-center justify-center transition-all border border-[var(--border)] active:scale-95 cursor-pointer"
                title={isFa ? 'تاریخچه همگام‌سازی' : 'Sync History'}
              >
                <Icon name="history" style={{ fontSize: 16 }} />
              </button>
              <button
                type="button"
                onClick={() => setShowSettingsSheet(true)}
                className="w-9 h-9 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] flex items-center justify-center transition-all border border-[var(--border)] active:scale-95 cursor-pointer"
                title={isFa ? 'تنظیمات سلامت' : 'Health Settings'}
              >
                <Icon name="gear" style={{ fontSize: 16 }} />
              </button>
            </div>
          }
        />

        {/* 2. Quick Connection Guide Banner */}
        <div
          onClick={() => setShowGuideModal(true)}
          className="mb-4 p-3 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-sky-500/10 border border-emerald-500/20 hover:border-emerald-500/40 flex items-center justify-between gap-3 cursor-pointer transition-all active:scale-[0.99] group shadow-xs"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Icon name="sensors" size={16} />
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] font-black text-[var(--label)] truncate">
                {isFa ? 'چگونه ساعت یا پایشگر خود را به برنامه وصل کنم؟' : 'How to connect your smartwatch & tracker?'}
              </div>
              <div className="text-[11px] text-[var(--label-2)] truncate mt-0.5">
                {isFa ? 'راهنمای گام‌به‌گام اتصال ساعت‌های سامسونگ، شیائومی، گارمین، هواوی و ترازوها' : 'Step-by-step setup for Samsung, Xiaomi, Garmin, Huawei & scales'}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="px-3 py-1.5 rounded-xl bg-emerald-600 group-hover:bg-emerald-500 text-white text-[11px] font-bold shrink-0 transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
          >
            <Icon name="info" size={13} />
            <span>{isFa ? 'مشاهده راهنما' : 'View Guide'}</span>
          </button>
        </div>



      {/* 4. Modular Health Cards Grid / Stack */}
      <div className="space-y-4">
        {/* Sync Device Hub */}
        <HealthSyncCard
          loading={loading}
          statusInfo={telemetry.syncStatus.statusInfo}
          healthConfig={telemetry.syncStatus.healthConfig}
          onManualSync={handleManualSync}
          onOpenSettings={() => setShowSettingsSheet(true)}
          syncing={syncing}
          onClick={() => setShowSettingsSheet(true)}
        />

        {/* Steps & Activity Card (Gated by Addon) */}
        {isAddonActive(S, 'health_steps_activity') && (
          <StepsActivityCard
            steps={telemetry.steps.steps}
            goal={telemetry.steps.goal}
            distanceMeters={telemetry.steps.distanceMeters}
            activeMinutes={telemetry.steps.activeMinutes}
            hasData={telemetry.steps.hasData}
            onClick={() =>
              handleCardClick({
                route: null,
                label: isFa ? 'گام‌شمار و تحرک روزانه' : 'Daily Steps & Mobility',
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

        {/* Heart Rate & Resting Card (Gated by Addon) */}
        {isAddonActive(S, 'health_vitals_heart') && (
          <HeartRateCard
            currentBpm={telemetry.heartRate.currentBpm}
            restingBpm={telemetry.heartRate.restingBpm}
            minBpm={telemetry.heartRate.minBpm}
            maxBpm={telemetry.heartRate.maxBpm}
            status={telemetry.heartRate.status}
            hasData={telemetry.heartRate.hasData}
            onClick={() =>
              handleCardClick({
                route: null,
                label: isFa ? 'ضربان قلب و سلامت عروق' : 'Heart Rate & Cardio Vitals',
                icon: 'heart',
                tone: 'pink',
                metricValue: telemetry.heartRate.hasData && telemetry.heartRate.currentBpm != null
                  ? `${toPersianDigits(telemetry.heartRate.currentBpm)} BPM`
                  : null,
                metricSub: telemetry.heartRate.hasData && telemetry.heartRate.restingBpm != null
                  ? (isFa
                      ? `استراحت: ${toPersianDigits(telemetry.heartRate.restingBpm)} BPM`
                      : `Resting: ${telemetry.heartRate.restingBpm} BPM`)
                  : null,
              })
            }
          />
        )}

        {/* HRV & Autonomous Nervous System Recovery (Gated by Addon) */}
        {isAddonActive(S, 'health_hrv_recovery') && (
          <HrvRecoveryCard
            hrvMs={telemetry.hrv.hrvMs}
            baselineMs={telemetry.hrv.baselineMs}
            status={telemetry.hrv.status}
            hasData={telemetry.hrv.hasData}
            onClick={() =>
              handleCardClick({
                route: null,
                label: isFa ? 'ریکاوری و آمادگی' : 'Recovery & Readiness',
                icon: 'heart',
                tone: 'purple',
                metricValue: telemetry.hrv.hasData && telemetry.hrv.hrvMs != null
                  ? `${toPersianDigits(telemetry.hrv.hrvMs)} ms`
                  : null,
                metricSub: isFa ? 'شاخص RMSSD' : 'RMSSD index',
              })
            }
          />
        )}

        {/* Sleep Telemetry & Stages (Gated by Addon) */}
        {isAddonActive(S, 'health_sleep_telemetry') && (
          <SleepTelemetryCard
            durationMinutes={telemetry.sleep.durationMinutes}
            score={telemetry.sleep.score}
            deepMinutes={telemetry.sleep.deepMinutes}
            remMinutes={telemetry.sleep.remMinutes}
            lightMinutes={telemetry.sleep.lightMinutes}
            awakeMinutes={telemetry.sleep.awakeMinutes}
            hasData={telemetry.sleep.hasData}
            onClick={() =>
              handleCardClick({
                route: '/sleep',
                label: isFa ? 'پایش خواب' : 'Sleep Telemetry',
                icon: 'moon',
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
        )}

        {/* Energy Burn & Active Calories (Gated by Addon) */}
        {isAddonActive(S, 'health_calories_burn') && (
          <CaloriesBurnCard
            activeCalories={telemetry.calories.activeCalories}
            basalCalories={telemetry.calories.basalCalories}
            goal={telemetry.calories.goal}
            hasData={telemetry.calories.hasData}
            onClick={() =>
              handleCardClick({
                route: '/calories',
                label: isFa ? 'کالری‌شمار و انرژی' : 'Calories & Energy',
                icon: 'flame',
                tone: 'orange',
                metricValue: telemetry.calories.hasData && telemetry.calories.activeCalories != null
                  ? (isFa ? `${toPersianDigits(telemetry.calories.activeCalories)} کالری فعال` : `${telemetry.calories.activeCalories} kcal active`)
                  : null,
                metricSub: isFa ? 'سوخت‌وساز' : 'Expenditure',
              })
            }
          />
        )}

        {/* Blood Oxygen Saturation (Gated by Addon) */}
        {isAddonActive(S, 'health_blood_oxygen') && (
          <BloodOxygenCard
            spo2={telemetry.bloodOxygen.spo2}
            minNightSpo2={telemetry.bloodOxygen.minNightSpo2}
            status={telemetry.bloodOxygen.status}
            hasData={telemetry.bloodOxygen.hasData}
            onClick={() =>
              handleCardClick({
                route: null,
                label: isFa ? 'سطح اکسیژن خون (SpO2)' : 'Blood Oxygen (SpO2)',
                icon: 'drop',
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

        {/* Blood Pressure & Vascular Telemetry (Gated by Addon) */}
        {isAddonActive(S, 'health_blood_pressure') && (
          <BloodPressureCard
            systolic={telemetry.bloodPressure.systolic}
            diastolic={telemetry.bloodPressure.diastolic}
            pulse={telemetry.bloodPressure.pulse}
            status={telemetry.bloodPressure.status}
            hasData={telemetry.bloodPressure.hasData}
            onClick={() =>
              handleCardClick({
                route: null,
                label: isFa ? 'فشار خون و سلامت عروق' : 'Blood Pressure Telemetry',
                icon: 'activity',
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

        {/* Body Composition & Smart Scale (Gated by Addon) */}
        {isAddonActive(S, 'health_body_composition') && (
          <BodyCompositionCard
            weightKg={telemetry.bodyComposition.weightKg}
            bodyFatPercent={telemetry.bodyComposition.bodyFatPercent}
            bmi={telemetry.bodyComposition.bmi}
            unit={telemetry.bodyComposition.unit}
            hasData={telemetry.bodyComposition.hasData}
            onClick={() =>
              handleCardClick({
                route: '/measurements',
                label: isFa ? 'ترکیب بدنی و آنتروپومتری' : 'Body Composition',
                icon: 'scale',
                tone: 'mint',
                metricValue: telemetry.bodyComposition.hasData && telemetry.bodyComposition.weightKg != null
                  ? `${toPersianDigits(telemetry.bodyComposition.weightKg)} ${telemetry.bodyComposition.unit === 'lb' ? (isFa ? 'پوند' : 'lb') : (isFa ? 'کیلوگرم' : 'kg')}`
                  : null,
                metricSub: isFa ? 'ترازوی بیوامپدانس' : 'Bioimpedance Scale',
              })
            }
          />
        )}

        {/* Nightly Skin Temperature (Gated by Addon) */}
        {isAddonActive(S, 'health_skin_temperature') && (
          <SkinTemperatureCard
            deltaCelsius={telemetry.skinTemperature.deltaCelsius}
            baselineCelsius={telemetry.skinTemperature.baselineCelsius}
            status={telemetry.skinTemperature.status}
            hasData={telemetry.skinTemperature.hasData}
            onClick={() =>
              handleCardClick({
                route: null,
                label: isFa ? 'دمای شبانه پوست' : 'Nightly Skin Temperature',
                icon: 'thermometer',
                tone: 'peach',
                metricValue: telemetry.skinTemperature.hasData && telemetry.skinTemperature.deltaCelsius != null
                  ? `${telemetry.skinTemperature.deltaCelsius > 0 ? '+' : ''}${toPersianDigits(telemetry.skinTemperature.deltaCelsius.toFixed(1))} °C`
                  : null,
                metricSub: telemetry.skinTemperature.hasData && telemetry.skinTemperature.baselineCelsius != null
                  ? (isFa
                      ? `پایه خواب: ${toPersianDigits(telemetry.skinTemperature.baselineCelsius)}°C`
                      : `Baseline: ${telemetry.skinTemperature.baselineCelsius}°C`)
                  : null,
              })
            }
          />
        )}

        {/* Women's Health & Menstrual Cycle (Gated by Addon) */}
        {isAddonActive(S, 'health_menstrual_cycle') && (
          <MenstrualCycleCard
            currentDay={telemetry.menstrualCycle.currentDay}
            cycleLength={telemetry.menstrualCycle.cycleLength}
            phase={telemetry.menstrualCycle.phase}
            hasData={telemetry.menstrualCycle.hasData}
            onClick={() =>
              handleCardClick({
                route: null,
                label: isFa ? 'سلامت زنان و چرخه فیزیولوژیک' : "Women's Health & Cycle",
                icon: 'flower',
                tone: 'pink',
                metricValue: telemetry.menstrualCycle.hasData && telemetry.menstrualCycle.currentDay != null
                  ? (isFa
                      ? `روز ${toPersianDigits(telemetry.menstrualCycle.currentDay)} از ${toPersianDigits(telemetry.menstrualCycle.cycleLength)}`
                      : `Day ${telemetry.menstrualCycle.currentDay} of ${telemetry.menstrualCycle.cycleLength}`)
                  : null,
                metricSub: isFa ? 'چرخه هورمونی' : 'Cycle Phase',
              })
            }
          />
        )}
      </div>

      {/* 5. Health Connect Detailed Configuration Sheet */}
      {showSettingsSheet && (
        <HealthConnectModalSheet
          S={S}
          update={update}
          toast={toast}
          close={() => setShowSettingsSheet(false)}
          isFa={isFa}
        />
      )}

      {/* 6. Health Connect Sync History Modal Sheet */}
      {showHistorySheet && (
        <HealthSyncHistoryModalSheet
          close={() => setShowHistorySheet(false)}
          onManualSync={handleManualSync}
          syncing={syncing}
          isFa={isFa}
          lastSyncAt={healthConfig?.at}
        />
      )}

      {/* 7. Health Coming Soon Modal Sheet */}
      {comingSoonFeature && (
        <HealthComingSoonModalSheet
          feature={comingSoonFeature}
          close={() => setComingSoonFeature(null)}
          isFa={isFa}
        />
      )}

      {/* 8. Health Tracker Connection Guide Modal */}
      <HealthTrackerGuideModal
        isOpen={showGuideModal}
        onClose={() => setShowGuideModal(false)}
        onOpenSettings={() => setShowSettingsSheet(true)}
        isFa={isFa}
      />
    </div>
  </>
  )
}
