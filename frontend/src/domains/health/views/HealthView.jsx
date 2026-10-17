import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../store/core/useStore.js'
import { useUI } from '../../../store/ui/useUI.js'
import { baseLang, getLang } from '../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import PageHeader from '../../../components/ui/PageHeader.jsx'
import Icon from '../../../components/ui/Icon.jsx'
import { isAddonActive } from '../../../lib/addons/addon-store.js'
import HealthConnectModalSheet from '../../../views/settings/HealthConnectModalSheet.jsx'
import {
  healthStatus,
  loadHealth,
  syncHealthVitalsToBackend,
  readHealthAggregates,
  readHealthVitals,
} from '../../../lib/app/health-sync.js'

// Sub-components & Features
import HealthSyncBanner from '../components/HealthSyncBanner.jsx'
import HealthMetricTile from '../components/HealthMetricTile.jsx'
import { HealthSyncCard } from '../features/sync-status/index.js'
import { StepsActivityCard } from '../features/steps-activity/index.js'
import { HeartRateCard } from '../features/heart-rate/index.js'
import { HrvRecoveryCard } from '../features/hrv-recovery/index.js'
import { SleepTelemetryCard } from '../features/sleep-telemetry/index.js'
import { CaloriesBurnCard } from '../features/calories-burn/index.js'
import { BloodOxygenCard } from '../features/blood-oxygen/index.js'
import { BloodPressureCard } from '../features/blood-pressure/index.js'
import { BodyCompositionCard } from '../features/body-composition/index.js'
import { SkinTemperatureCard } from '../features/skin-temperature/index.js'
import { MenstrualCycleCard } from '../features/menstrual-cycle/index.js'

export default function HealthView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'

  // Health Connect status & state
  const [statusInfo, setStatusInfo] = useState({ status: 'checking', granted: false })
  const [healthConfig, setHealthConfig] = useState({ on: false, written: {}, at: 0 })
  const [syncing, setSyncing] = useState(false)
  const [showSettingsSheet, setShowSettingsSheet] = useState(false)
  const [vitals, setVitals] = useState(null)

  useEffect(() => {
    let mounted = true
    Promise.all([
      healthStatus().catch(() => ({ status: 'unsupported', granted: false })),
      loadHealth().catch(() => ({ on: false, written: {}, at: 0 })),
      readHealthAggregates().catch(() => null),
      readHealthVitals().catch(() => null),
    ]).then(([st, cfg, aggs, vit]) => {
      if (!mounted) return
      setStatusInfo(st || { status: 'unsupported', granted: false })
      setHealthConfig(cfg || { on: false, written: {}, at: 0 })
      setVitals({ aggs, vit })
    }).catch(() => {})

    return () => { mounted = false }
  }, [])

  const handleManualSync = async () => {
    setSyncing(true)
    try {
      const res = await syncHealthVitalsToBackend()
      const [aggs, vit] = await Promise.all([
        readHealthAggregates().catch(() => null),
        readHealthVitals().catch(() => null),
      ])
      setVitals({ aggs, vit })
      const updatedCfg = await loadHealth()
      setHealthConfig(updatedCfg)

      if (res?.ok) {
        toast(isFa ? 'همگام‌سازی سلامت با موفقیت انجام شد' : 'Health data synchronized successfully')
      } else {
        toast(isFa ? 'داده‌های تله‌متری به‌روزرسانی شد' : 'Telemetry data updated')
      }
    } catch (err) {
      toast(isFa ? 'خطا در همگام‌سازی' : 'Sync error: ' + err.message)
    } finally {
      setSyncing(false)
    }
  }

  // Derive live or mock fallback metrics
  const isConnected = statusInfo?.status === 'available' && healthConfig?.on
  const stepsCount = vitals?.aggs?.steps ?? 7420
  const restingHeartRate = vitals?.aggs?.restingHeartRate ?? 58
  const sleepMinutes = vitals?.aggs?.sleepMinutes ?? 465
  const activeCalories = vitals?.aggs?.activeCalories ?? 620
  const sleepHours = (sleepMinutes / 60).toFixed(1)

  const handleCardClick = (route, label) => {
    if (route) {
      nav(route)
    } else {
      toast(isFa ? `صفحه جزئیات ${label} به زودی فعال می‌شود` : `${label} details coming soon`)
    }
  }

  return (
    <div className="page view-enter p-4 max-w-2xl mx-auto pb-24 text-start">
      {/* 1. Page Header */}
      <PageHeader
        title={isFa ? 'داشبورد سلامت' : 'Health Hub'}
        subtitle={isFa ? 'پایش جامع شاخص‌های زیستی و داده‌های Health Connect' : 'Connected Biometrics & Wearable Telemetry'}
        actions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleManualSync}
              disabled={syncing}
              className="w-9 h-9 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] flex items-center justify-center transition-all border border-[var(--border)] active:scale-95 disabled:opacity-50"
              title={isFa ? 'همگام‌سازی فوری' : 'Sync Telemetry'}
            >
              <Icon name="history" className={syncing ? 'animate-spin' : ''} style={{ fontSize: 16 }} />
            </button>
            <button
              type="button"
              onClick={() => setShowSettingsSheet(true)}
              className="w-9 h-9 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] flex items-center justify-center transition-all border border-[var(--border)] active:scale-95"
              title={isFa ? 'تنظیمات سلامت' : 'Health Settings'}
            >
              <Icon name="gear" style={{ fontSize: 16 }} />
            </button>
          </div>
        }
      />

      

      {/* 4. Modular Health Cards Grid / Stack */}
      <div className="space-y-4">
        {/* Sync Device Hub */}
        <HealthSyncCard
          statusInfo={statusInfo}
          healthConfig={healthConfig}
          onOpenSettings={() => setShowSettingsSheet(true)}
          onManualSync={handleManualSync}
          syncing={syncing}
          onClick={() => setShowSettingsSheet(true)}
        />

        {/* Steps & Activity Card (Gated by Addon) */}
        {isAddonActive(S, 'health_steps_activity') && (
          <StepsActivityCard
            steps={stepsCount}
            goal={10000}
            distanceMeters={5200}
            activeMinutes={48}
            onClick={() => handleCardClick(null, isFa ? 'گام‌شمار و تحرک' : 'Steps & Mobility')}
          />
        )}

        {/* Heart Rate & Resting Card (Gated by Addon) */}
        {isAddonActive(S, 'health_vitals_heart') && (
          <HeartRateCard
            currentBpm={72}
            restingBpm={restingHeartRate}
            minBpm={52}
            maxBpm={148}
            status="resting"
            onClick={() => handleCardClick(null, isFa ? 'ضربان قلب' : 'Heart Rate')}
          />
        )}

        {/* HRV & Autonomous Nervous System Recovery (Gated by Addon) */}
        {isAddonActive(S, 'health_hrv_recovery') && (
          <HrvRecoveryCard
            hrvMs={64}
            baselineMs={58}
            status="optimal"
            onClick={() => handleCardClick('/readiness', isFa ? 'ریکاوری و آمادگی' : 'Recovery')}
          />
        )}

        {/* Sleep Telemetry & Stages (Gated by Addon) */}
        {isAddonActive(S, 'health_sleep_telemetry') && (
          <SleepTelemetryCard
            durationMinutes={sleepMinutes}
            score={88}
            deepMinutes={110}
            remMinutes={95}
            lightMinutes={240}
            awakeMinutes={20}
            onClick={() => handleCardClick('/sleep', isFa ? 'پایش خواب' : 'Sleep')}
          />
        )}

        {/* Energy Burn & Active Calories (Gated by Addon) */}
        {isAddonActive(S, 'health_calories_burn') && (
          <CaloriesBurnCard
            activeCalories={activeCalories}
            basalCalories={1750}
            goal={800}
            onClick={() => handleCardClick('/calories', isFa ? 'کالری‌شمار' : 'Calories')}
          />
        )}

        {/* Blood Oxygen Saturation (Gated by Addon) */}
        {isAddonActive(S, 'health_blood_oxygen') && (
          <BloodOxygenCard
            spo2={98}
            minNightSpo2={95}
            status="optimal"
            onClick={() => handleCardClick(null, isFa ? 'اکسیژن خون' : 'Blood Oxygen')}
          />
        )}

        {/* Blood Pressure & Vascular Telemetry (Gated by Addon) */}
        {isAddonActive(S, 'health_blood_pressure') && (
          <BloodPressureCard
            systolic={118}
            diastolic={78}
            pulse={68}
            status="optimal"
            onClick={() => handleCardClick(null, isFa ? 'فشار خون' : 'Blood Pressure')}
          />
        )}

        {/* Body Composition & Smart Scale (Gated by Addon) */}
        {isAddonActive(S, 'health_body_composition') && (
          <BodyCompositionCard
            weightKg={S?.bodyweight?.at(-1)?.w || 78.4}
            bodyFatPercent={14.8}
            bmi={23.2}
            unit={S?.unit || 'kg'}
            onClick={() => handleCardClick('/measurements', isFa ? 'ترکیب بدنی' : 'Body Composition')}
          />
        )}

        {/* Nightly Skin Temperature (Gated by Addon) */}
        {isAddonActive(S, 'health_skin_temperature') && (
          <SkinTemperatureCard
            deltaCelsius={0.2}
            baselineCelsius={36.6}
            status="stable"
            onClick={() => handleCardClick(null, isFa ? 'دمای پوست' : 'Skin Temperature')}
          />
        )}

        {/* Women's Health & Menstrual Cycle (Gated by Addon) */}
        {isAddonActive(S, 'health_menstrual_cycle') && (
          <MenstrualCycleCard
            currentDay={14}
            cycleLength={28}
            phase="ovulation"
            onClick={() => handleCardClick(null, isFa ? 'سلامت زنان' : "Women's Health")}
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
    </div>
  )
}
