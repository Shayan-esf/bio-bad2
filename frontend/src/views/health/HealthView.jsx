import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import Icon from '@shared/ui/Icon.jsx'
import { isAddonActive } from '@domains/addons/lib/addon-store.js'
import { effectiveSubscription } from '@domains/subscription/index.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
import HealthConnectModalSheet from '@domains/health/components/HealthConnectModalSheet.jsx'
import HealthSyncReport from '@domains/health/components/HealthSyncReport.jsx'
import { readHealthSyncSnapshot } from '@domains/health/platform/health-sync-report.js'
import HealthSyncHistoryModalSheet from '@domains/health/components/HealthSyncHistoryModalSheet.jsx'
import HealthTrackerGuideModal from '@domains/health/components/HealthTrackerGuideModal.jsx'
import HealthConnectWebNoticeModal from '@domains/health/components/HealthConnectWebNoticeModal.jsx'
import {
  getProviderStatus,
  loadHealthConfig,
  canReadHealthProvider,
  HEALTH_PROVIDERS,
} from '@domains/health/platform/health-provider.js'

// Sub-components & Features
import HealthSyncBanner from '@domains/health/components/HealthSyncBanner.jsx'
import HealthMetricTile from '@domains/health/components/HealthMetricTile.jsx'
import { fetchHealthDetailRecords } from '@domains/health/platform/health-detail-data.js'
import { resolveHealthTelemetry } from '@domains/health/model/health-telemetry-adapter.js'
import {
  HealthDevModeBar,
  resolveDevHealthTelemetry,
} from '@domains/health/index.js'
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

export default function HealthView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'

  const currentSub = effectiveSubscription(S?.subscription)
  const isPaid = currentSub.tier === 'plus' || currentSub.tier === 'premium'

  // Developer / Admin simulation mode
  const isDevAdmin = isLocalhost() || Boolean(user?.admin) || Boolean(user?.isLocalAdmin) || (typeof window !== 'undefined' && window.location.search.includes('dev=1'))
  const [devMode, setDevMode] = useState(() => {
    try {
      return sessionStorage.getItem('biopod_health_dev_mode') || 'live'
    } catch {
      return 'live'
    }
  })
  const [showAllDevCards, setShowAllDevCards] = useState(() => {
    try {
      return sessionStorage.getItem('biopod_health_show_all') === 'true'
    } catch {
      return false
    }
  })

  const handleDevModeChange = (newMode) => {
    setDevMode(newMode)
    try {
      sessionStorage.setItem('biopod_health_dev_mode', newMode)
    } catch {}
  }

  const handleToggleShowAllCards = () => {
    setShowAllDevCards(v => {
      const next = !v
      try {
        sessionStorage.setItem('biopod_health_show_all', String(next))
      } catch {}
      return next
    })
  }

  const shouldShowCard = (addonKey) => (isDevAdmin && showAllDevCards) || isAddonActive(S, addonKey)

  // Profile gender check for sex-specific health cards (e.g. Women's Health & Menstrual Cycle)
  const userGender = String(S?.profile?.gender || user?.gender || S?.gender || '').toLowerCase().trim()
  const isFemale = userGender === 'female' || userGender === 'woman' || userGender === 'زن' || userGender === 'خانم' || userGender === 'خانوم' || userGender === 'بانو'
  const isMale = userGender === 'male' || userGender === 'man' || userGender === 'مرد' || userGender === 'اقا' || userGender === 'آقا'
  const shouldShowWomensCard = isLocalhost() || (isDevAdmin && showAllDevCards) || (!isMale && isFemale && isAddonActive(S, 'health_menstrual_cycle'))

  // Health Connect status & state
  const [loading, setLoading] = useState(true)
  const [statusInfo, setStatusInfo] = useState({ status: 'checking', granted: false })
  const [healthConfig, setHealthConfig] = useState({ on: false, written: {}, at: 0 })
  const [showSettingsSheet, setShowSettingsSheet] = useState(false)
  const [showHistorySheet, setShowHistorySheet] = useState(false)
  const [showGuideModal, setShowGuideModal] = useState(false)
  const [showWebHealthNotice, setShowWebHealthNotice] = useState(() => !MOBILE)
  const [vitals, setVitals] = useState(null)
  const [syncReport, setSyncReport] = useState(null)
  const manualSyncPending = useRef(false)
  const [readHistory, setReadHistory] = useState([])
  const [latestPeriod, setLatestPeriod] = useState(null)
  const [refreshCount, setRefreshCount] = useState(0)

  useEffect(() => {
    const refreshOnReturn = () => {
      if (document.visibilityState === 'visible') setRefreshCount(count => count + 1)
    }
    document.addEventListener('visibilitychange', refreshOnReturn)
    return () => document.removeEventListener('visibilitychange', refreshOnReturn)
  }, [])

  useEffect(() => {
    let mounted = true
    setLoading(true)
    Promise.all([
      getProviderStatus().catch(() => ({ status: 'unsupported', granted: false })),
      loadHealthConfig().catch(() => ({ on: false, written: {}, at: 0 })),
    ]).then(async ([st, cfg]) => {
      const [snapshot, periods] = st?.status === 'available' && cfg?.on
        && (canReadHealthProvider(st) || manualSyncPending.current)
        ? await Promise.all([
          readHealthSyncSnapshot(st),
          shouldShowWomensCard ? fetchHealthDetailRecords({ date: todayISO(), type: 'menstruation', historyDays: 30 }).catch(() => null) : null,
        ])
        : [null, null]
      const { aggs, vit, report } = snapshot ?? {}
      if (!mounted) return
      setStatusInfo(st || { status: 'unsupported', granted: false })
      setHealthConfig(cfg || { on: false, written: {}, at: 0 })
      setVitals({ aggs, vit })
      if (manualSyncPending.current) {
        manualSyncPending.current = false
        setSyncReport(report ?? null)
        if (!report) setShowSettingsSheet(true)
      }
      setLatestPeriod(periods?.records?.at(-1) ?? null)
      if (aggs || vit) setReadHistory(history => [{ timestamp: Date.now(), sleepSessionsCount: vit?.sleep?.length, heartRateSamplesCount: vit?.heartRate?.length }, ...history].slice(0, 30))
      setLoading(false)
    }).catch(() => {
      if (!mounted) return
      manualSyncPending.current = false
      setLoading(false)
    })

    return () => { mounted = false }
  }, [refreshCount, shouldShowWomensCard])

  const syncing = loading && refreshCount > 0
  const handleManualSync = () => {
    if (!MOBILE) {
      setShowWebHealthNotice(true)
      return
    }
    if (loading) return
    if (statusInfo.status !== 'available' || !healthConfig.on) {
      setShowSettingsSheet(true)
      return
    }
    manualSyncPending.current = true
    setSyncReport(null)
    setShowHistorySheet(false)
    setRefreshCount(count => count + 1)
  }

  // Derive live or mock fallback metrics via telemetry adapter
  const isConnected = !loading && canReadHealthProvider(statusInfo) && healthConfig?.on
  const metricStatus = permission => {
    if (statusInfo.provider === HEALTH_PROVIDERS.HEALTHKIT) {
      if (loading) return isFa ? 'در حال خواندن Apple Health' : 'Reading Apple Health'
      if (healthConfig.on) return isFa ? 'در این بازه داده‌ای از Apple Health دریافت نشده' : 'No Apple Health readings in this range'
      return null
    }
    if (loading) return isFa ? 'در حال خواندن Health Connect…' : 'Reading Health Connect…'
    if (statusInfo?.status !== 'available' || !healthConfig?.on) return null
    if (permission === 'READ_SKIN_TEMPERATURE' && statusInfo.skinTemperatureSupported === false) {
      return isFa ? 'Health Connect این گوشی از دمای پوست پشتیبانی نمی‌کند' : 'Skin temperature is unavailable on this device'
    }
    if (!Array.isArray(statusInfo.grantedPermissions)) return null
    return statusInfo.grantedPermissions.includes('android.permission.health.' + permission)
      ? (isFa ? 'نمونه‌ای در بازهٔ خوانده‌شده ثبت نشده است' : 'No device readings in this range')
      : (isFa ? 'مجوز خواندن این شاخص را در Health Connect فعال کنید' : 'Allow this measurement in Health Connect')
  }
  const liveTelemetry = resolveHealthTelemetry({
    vitals,
    aggregates: vitals?.aggs,
    S,
    deviceOnly: true,
    isConnected,
    syncing,
    statusInfo,
    healthConfig: { ...healthConfig, at: readHistory[0]?.timestamp ?? 0 },
  })

  // Simulated telemetry in Dev Mode (Localhost / Admin)
  const telemetry = !MOBILE && isDevAdmin && devMode !== 'live'
    ? resolveDevHealthTelemetry(devMode, liveTelemetry)
    : liveTelemetry

  const handleCardClick = (cardConfig) => {
    if (loading) return
    nav(cardConfig.route, { state: { healthDate: cardConfig.healthDate } })
  }

  const openHealthSettings = () => {
    if (!MOBILE) {
      setShowWebHealthNotice(true)
      return
    }
    setShowSettingsSheet(true)
  }

  const share = useShareCard()
  const buildHealthOverviewShareCard = () => {
    const num = n => (isFa ? toPersianDigits(String(n)) : String(n))
    const stepsVal = telemetry?.steps?.steps != null ? Math.round(telemetry.steps.steps) : 0
    const sleepMins = telemetry?.sleep?.durationMinutes
    const sleepVal = sleepMins != null ? Math.round((sleepMins / 60) * 10) / 10 : null
    const hrRaw = telemetry?.heartRate?.restingBpm ?? telemetry?.heartRate?.latestBpm ?? telemetry?.heartRate?.bpm
    const hrVal = hrRaw != null ? Math.round(hrRaw) : null
    return {
      kind: 'health-hub',
      scope: 'health',
      statKey: 'health-hub',
      isFa,
      themeId: 'mint',
      eyebrow: isFa ? 'داشبورد سلامت بیوپاد' : 'BioPad Health Hub',
      title: isFa ? 'خلاصهٔ شاخص‌های زیستی امروز' : 'Today Biometrics Snapshot',
      subtitle: isFa ? 'پایش یکپارچه تحرک، خواب و ضربان قلب' : 'Unified mobility, sleep & heart telemetry',
      hero: {
        label: isFa ? 'گام‌های امروز' : 'Steps today',
        value: num(stepsVal.toLocaleString('en-US')),
        unit: isFa ? 'گام' : 'steps',
        caption: sleepVal != null
          ? (isFa ? `خواب دیشب ${num(sleepVal)} ساعت` : `Last sleep ${sleepVal}h`)
          : (isFa ? 'پایش زنده شاخص‌های زیستی' : 'Live health telemetry'),
        trend: stepsVal >= 7000 ? 'up' : 'flat',
      },
      metrics: [
        { label: isFa ? 'خواب' : 'Sleep', value: sleepVal != null ? num(sleepVal) : '—', sub: isFa ? 'ساعت' : 'hrs', tone: 'info' },
        { label: isFa ? 'ضربان استراحت' : 'Resting HR', value: hrVal != null ? num(hrVal) : '—', sub: 'bpm', tone: 'accent' },
        { label: isFa ? 'گام‌ها' : 'Steps', value: num(stepsVal), sub: isFa ? 'گام' : 'steps', tone: 'success' },
      ],
      quote: isFa ? 'بدن سالم حاصل پایش مداوم خواب، تحرک و ریکاوری روزانه است.' : 'Consistent sleep, movement, and recovery build lasting health.',
      hashtags: isFa ? ['#داشبورد_سلامت', '#بیوپاد'] : ['#HealthHub', '#BioPad'],
    }
  }

  return (
    <>
      <div className="narrow pb-24 text-start transition-all duration-300">
        {/* 1. Page Header */}
        <PageHeader
          showBack={false}
          title={isFa ? 'داشبورد سلامت' : 'Health Hub'}
          subtitle={isFa ? 'پایش جامع شاخص‌های زیستی، Health Connect' : 'Health Connect readings'}
          onInfo={() => setShowGuideModal(true)}
          infoTitle={isFa ? 'راهنمای اتصال پایشگر و ساعت به Health Connect' : 'Tracker & Health Connect Guide'}
          onShare={() => share.open(buildHealthOverviewShareCard())}
          shareTitle={isFa ? 'اشتراک‌گذاری خلاصه سلامت' : 'Share health snapshot'}
          actions={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowHistorySheet(true)}
                className="iconbtn"
                title={isFa ? 'تاریخچه همگام‌سازی' : 'Sync History'}
                aria-label={isFa ? 'تاریخچه همگام‌سازی' : 'Sync History'}
              >
                <Icon name="history" style={{ fontSize: 16 }} />
              </button>
              <button
                type="button"
                onClick={openHealthSettings}
                className="iconbtn"
                title={isFa ? 'تنظیمات سلامت' : 'Health Settings'}
                aria-label={isFa ? 'تنظیمات سلامت' : 'Health Settings'}
              >
                <Icon name="gear" style={{ fontSize: 16 }} />
              </button>
            </div>
          }
        />

        {/* Upgrade Banner for Basic (Free) Tier */}
        {!isPaid && !isDevAdmin && (
          <div
            onClick={() => nav('/settings/subscription')}
            className="mb-4 p-3.5 rounded-2xl bg-gradient-to-r from-sky-500/15 via-blue-500/15 to-purple-500/15 border border-sky-500/30 hover:border-sky-500/50 flex items-center justify-between gap-3 cursor-pointer transition-all active:scale-[0.99] shadow-sm"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <Icon name="crown" size={16} />
              </div>
              <div className="min-w-0">
                <div className="text-[12.5px] font-black text-[var(--label)] truncate">
                  {isFa ? 'ویژه مشترکین پلن پلاس و پریمیوم' : 'Exclusive to Plus & Premium'}
                </div>
                <div className="text-[11px] text-[var(--label-2)] truncate mt-0.5">
                  {isFa
                    ? 'برای اتصال ساعت هوشمند و مشاهده تله‌متری زنده ضربان، خواب و HRV اشتراک خود را ارتقا دهید.'
                    : 'Upgrade to sync smartwatch & view live heart rate, sleep and HRV telemetry.'}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-extrabold shrink-0 transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
            >
              <span>{isFa ? 'ارتقا' : 'Upgrade'}</span>
              <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
            </button>
          </div>
        )}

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

        {/* 3. Dev Mode Controller (Localhost only) */}
        {isLocalhost() && (
          <HealthDevModeBar
            mode={devMode}
            onModeChange={handleDevModeChange}
            showAllCards={showAllDevCards}
            onToggleShowAllCards={handleToggleShowAllCards}
          />
        )}

      {/* 4. Modular Health Cards Grid / Stack */}
      <div className="space-y-4">
        {/* Sync Device Hub */}
        <HealthSyncCard
          loading={(!MOBILE && isDevAdmin && devMode === 'checking') || loading}
          statusInfo={telemetry.syncStatus.statusInfo}
          healthConfig={telemetry.syncStatus.healthConfig}
          onManualSync={handleManualSync}
          onOpenSettings={openHealthSettings}
          syncing={telemetry.syncStatus.syncing || syncing}
          hasData={telemetry.syncStatus.hasData}
          cardState={!MOBILE && isDevAdmin && devMode !== 'live' ? devMode : null}
          onClick={openHealthSettings}
        />

        <HealthSyncReport report={syncReport} isFa={isFa} />

        {/* 1. Steps & Activity Card (تحرک) */}
        {shouldShowCard('health_steps_activity') && (
          <StepsActivityCard
            steps={telemetry.steps.steps}
            emptyMessage={metricStatus('READ_STEPS')}
            goal={telemetry.steps.goal}
            distanceMeters={telemetry.steps.distanceMeters}
            activeMinutes={telemetry.steps.activeMinutes}
            hasData={telemetry.steps.hasData}
            onClick={() =>
              handleCardClick({
                route: '/steps',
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

        {/* 2. Sleep Telemetry & Stages (خواب) */}
        <SleepTelemetryCard
          durationMinutes={telemetry.sleep.durationMinutes}
          score={telemetry.sleep.score}
          deepMinutes={telemetry.sleep.deepMinutes}
          remMinutes={telemetry.sleep.remMinutes}
          lightMinutes={telemetry.sleep.lightMinutes}
          awakeMinutes={telemetry.sleep.awakeMinutes}
          hasData={telemetry.sleep.hasData}
          isConnected={isConnected}
          syncing={syncing}
          isChecking={loading || statusInfo?.status === 'checking'}
          provider={statusInfo?.provider || 'health_connect'}
          onClick={() =>
            handleCardClick({
              route: '/sleep',
              healthDate: telemetry.sleep.date,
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

        {/* 3. Unified Heart Rate & HRV Cardio-Vitals Card (قلب) */}
        {(shouldShowCard('health_vitals_heart') || shouldShowCard('health_hrv_recovery')) && (
          <HeartRateCard
            currentBpm={telemetry.heartRate.currentBpm}
            measuredAt={telemetry.heartRate.measuredAt}
            averageBpm={telemetry.heartRate.averageBpm}
            minBpm={telemetry.heartRate.minBpm}
            maxBpm={telemetry.heartRate.maxBpm}
            hasData={telemetry.heartRate.currentBpm != null}
            onClick={() =>
              handleCardClick({
                route: '/heart',
                healthDate: telemetry.heartRate.date,
                label: isFa ? 'ضربان قلب و سلامت عروق' : 'Heart Rate & Cardio Vitals',
                icon: 'heart',
                tone: 'pink',
                metricValue: telemetry.heartRate.hasData && telemetry.heartRate.currentBpm != null
                  ? `${toPersianDigits(telemetry.heartRate.currentBpm)} BPM`
                  : null,
              })
            }
          />
        )}

        {/* 4. Blood Oxygen Saturation (اکسیژن) */}
        {shouldShowCard('health_blood_oxygen') && (
          <BloodOxygenCard
            spo2={telemetry.bloodOxygen.spo2}
            emptyMessage={metricStatus('READ_OXYGEN_SATURATION')}
            measuredAt={telemetry.bloodOxygen.measuredAt}
            minNightSpo2={telemetry.bloodOxygen.minNightSpo2}
            status={telemetry.bloodOxygen.status}
            hasData={telemetry.bloodOxygen.hasData}
            onClick={() =>
              handleCardClick({
                route: '/blood-oxygen',
                healthDate: telemetry.bloodOxygen.date,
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

        {/* 5. Nightly Skin Temperature (دمای پوست) */}
        {shouldShowCard('health_skin_temperature') && (
          <SkinTemperatureCard
            deltaCelsius={telemetry.skinTemperature.deltaCelsius}
            emptyMessage={metricStatus('READ_SKIN_TEMPERATURE')}
            baselineCelsius={telemetry.skinTemperature.baselineCelsius}
            wristCelsius={telemetry.skinTemperature.wristCelsius}
            status={telemetry.skinTemperature.status}
            hasData={telemetry.skinTemperature.hasData}
            onClick={() =>
              handleCardClick({
                route: '/skin-temperature',
                healthDate: telemetry.skinTemperature.date,
                label: isFa ? 'تغییرات دمای پوست' : 'Skin Temperature Changes',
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

        {/* 6. Women's Health & Menstrual Cycle (بانوان) */}
        {shouldShowWomensCard && (
          <button type="button" className="card w-full p-4 text-start" onClick={() => handleCardClick({ route: '/health/records/menstruation' })}>
            <span className="block font-semibold">{isFa ? 'دوره‌های ثبت‌شده' : 'Recorded periods'}</span>
            <span className="muted small">
              {isConnected && latestPeriod
                ? new Date(latestPeriod.start).toLocaleDateString(isFa ? 'fa-IR' : 'en')
                : (isFa ? 'داده‌ای در Health Connect ثبت نشده است.' : 'No Health Connect record.')}
            </span>
          </button>
        )}

        {/* Energy Burn & Active Calories (Gated by Addon) */}
        {shouldShowCard('health_calories_burn') && (
          <CaloriesBurnCard
            activeCalories={telemetry.calories.activeCalories}
            basalCalories={telemetry.calories.basalCalories}
            totalCalories={telemetry.calories.totalCalories}
            goal={telemetry.calories.goal}
            hasData={telemetry.calories.hasData}
            onClick={() =>
              handleCardClick({
                route: '/health/records/energy',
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

        {/* Blood Pressure & Vascular Telemetry (Gated by Addon) */}
        {S?.addons?.health_blood_pressure === 'active' && (
          <BloodPressureCard
            systolic={telemetry.bloodPressure.systolic}
            diastolic={telemetry.bloodPressure.diastolic}
            pulse={telemetry.bloodPressure.pulse}
            status={telemetry.bloodPressure.status}
            hasData={telemetry.bloodPressure.hasData}
            onClick={() =>
              handleCardClick({
                route: '/health/records/blood-pressure',
                healthDate: telemetry.bloodPressure.date,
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
        {S?.addons?.health_body_composition === 'active' && (
          <BodyCompositionCard
            weightKg={telemetry.bodyComposition.weightKg}
            bodyFatPercent={telemetry.bodyComposition.bodyFatPercent}
            bmi={telemetry.bodyComposition.bmi}
            unit={telemetry.bodyComposition.unit}
            hasData={telemetry.bodyComposition.hasData}
            onClick={() =>
              handleCardClick({
                route: '/health/records/body-composition',
                healthDate: telemetry.bodyComposition.date,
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
      </div>

      {/* 5. Health Connect Detailed Configuration Sheet */}
      {showSettingsSheet && (
        <HealthConnectModalSheet
          S={S}
          update={update}
          toast={toast}
          close={() => {
            setShowSettingsSheet(false)
            setRefreshCount(count => count + 1)
          }}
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
          lastSyncAt={readHistory[0]?.timestamp}
          history={readHistory}
        />
      )}

      {/* 8. Health Tracker Connection Guide Modal */}
      <HealthTrackerGuideModal
        isOpen={showGuideModal}
        onClose={() => setShowGuideModal(false)}
        onOpenSettings={() => setShowSettingsSheet(true)}
        isFa={isFa}
      />
      <HealthConnectWebNoticeModal
        isOpen={showWebHealthNotice}
        onClose={() => setShowWebHealthNotice(false)}
        isFa={isFa}
      />
      <ShareCardStudio {...share.studioProps} />
    </div>
  </>
  )
}
