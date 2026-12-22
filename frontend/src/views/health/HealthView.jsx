import { resolveEnergyDay } from '@domains/health/features/energy-details/energy-model.js'
import { useState, useEffect, useRef, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { isAddonActive } from '@domains/addons/lib/addon-store.js'
import { effectiveSubscription } from '@domains/subscription/index.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
import HealthViewModals from './HealthViewModals.jsx'
import HealthAddonCards from './HealthAddonCards.jsx'
import HealthVitalsTailCards from './HealthVitalsTailCards.jsx'
import HealthSyncReport from '@domains/health/components/HealthSyncReport.jsx'
import { readHealthSyncSnapshot } from '@domains/health/platform/health-sync-report.js'
import {
  getProviderStatus,
  loadHealthConfig,
  canReadHealthProvider,
  HEALTH_PROVIDERS,
} from '@domains/health/platform/health-provider.js'
import {
  getPhoneActivityStatus,
  readPhoneTodaySteps,
  requestPhoneActivityPermission,
  subscribePhoneSteps,
} from '@domains/health/platform/phone-activity.js'

// Sub-components & Features
import HealthOverviewScoreCard from '@domains/health/components/HealthOverviewScoreCard.jsx'
import { useHealthScoreData } from '@domains/health/lib/readiness/useHealthScoreData.js'
import HealthSyncBanner from '@domains/health/components/HealthSyncBanner.jsx'
import HealthMetricTile from '@domains/health/components/HealthMetricTile.jsx'
import { fetchHealthDetailRecords } from '@domains/health/platform/health-detail-data.js'
import { resolveHealthTelemetry } from '@domains/health/model/health-telemetry-adapter.js'
import {
  HealthDevModeBar,
  HealthPeriodSwitch,
  HealthAssistantSummaryCard,
  HealthCardShell,
  HealthCardHeader,
  HealthTimelineCard,
  fetchHealthTimeline,
  fetchHealthBrief,
  resolveDevHealthTelemetry,
} from '@domains/health/index.js'
import { mergeHealthTimelineEvents, buildHealthAssistantSummary } from '@domains/health/lib/health-timeline.js'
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

export default function HealthView({ scoreDetails = false }) {
  const nav = useNavigate()
  const { search } = useLocation()
  const scoreTab = new URLSearchParams(search).get('tab') || 'readiness'
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const presenterMode = useStore(s => s.presenterMode)
  const presenterModeKind = useStore(s => s.presenterModeKind)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'

  const currentSub = effectiveSubscription(S?.subscription)
  const isPaid = currentSub.tier === 'plus' || currentSub.tier === 'premium'

  // Developer / Admin simulation mode (disabled in Presenter Mode)
  const isDevAdmin = !presenterMode && (isLocalhost() || Boolean(user?.admin) || Boolean(user?.isLocalAdmin) || (typeof window !== 'undefined' && window.location.search.includes('dev=1')))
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
  const shouldShowWomensCard = (!presenterMode && isLocalhost()) || (isDevAdmin && showAllDevCards) || (!isMale && isFemale && isAddonActive(S, 'health_menstrual_cycle'))

  // Health Connect status & state
  const [loading, setLoading] = useState(true)
  const [statusInfo, setStatusInfo] = useState({ status: 'checking', granted: false })
  const [healthConfig, setHealthConfig] = useState({ on: false, written: {}, at: 0 })
  const [showSettingsSheet, setShowSettingsSheet] = useState(false)
  const [showHistorySheet, setShowHistorySheet] = useState(false)
  const [showGuideModal, setShowGuideModal] = useState(false)
  const [showWebHealthNotice, setShowWebHealthNotice] = useState(() => !MOBILE && !presenterMode)
  const [vitals, setVitals] = useState(null)
  const [syncReport, setSyncReport] = useState(null)
  const manualSyncPending = useRef(false)
  const [readHistory, setReadHistory] = useState([])
  const [latestPeriod, setLatestPeriod] = useState(null)
  const [refreshCount, setRefreshCount] = useState(0)
  const [phoneStatus, setPhoneStatus] = useState(null)
  const [phoneSteps, setPhoneSteps] = useState(null)
  const [liveCadenceSpm, setLiveCadenceSpm] = useState(0)
  const [period, setPeriod] = useState('daily') // 'daily' | 'weekly'
  const [backendTimeline, setBackendTimeline] = useState([])
  const [timelineLoading, setTimelineLoading] = useState(false)
  const [backendBrief, setBackendBrief] = useState(null)
  const cadenceTimerRef = useRef(null)

  useEffect(() => {
    if (!MOBILE) return
    let mounted = true
    getPhoneActivityStatus().then(async (st) => {
      if (!mounted) return
      setPhoneStatus(st)
      if (st?.available) {
        const res = await readPhoneTodaySteps().catch(() => null)
        if (mounted && res?.available) setPhoneSteps(res)
      }
    }).catch(() => {})
    return () => { mounted = false }
  }, [refreshCount])

  useEffect(() => {
    if (!MOBILE || !phoneStatus?.available) return
    return subscribePhoneSteps(({ steps, cadenceSpm }) => {
      setPhoneSteps(prev => ({
        ...(prev || {}),
        available: true,
        source: 'phone_sensor',
        steps: steps != null ? Number(steps) : (prev?.steps ?? 0),
      }))
      if (cadenceSpm > 0) {
        setLiveCadenceSpm(cadenceSpm)
        if (cadenceTimerRef.current) clearTimeout(cadenceTimerRef.current)
        cadenceTimerRef.current = setTimeout(() => setLiveCadenceSpm(0), 6000)
      }
    })
  }, [phoneStatus?.available])

  useEffect(() => () => {
    if (cadenceTimerRef.current) clearTimeout(cadenceTimerRef.current)
  }, [])

  useEffect(() => {
    if (presenterMode) return
    let active = true
    setTimelineLoading(true)
    Promise.all([
      fetchHealthTimeline({ date: todayISO(), limit: 30 }),
      fetchHealthBrief({ date: todayISO(), period }),
    ])
      .then(([tlRes, briefRes]) => {
        if (!active) return
        if (tlRes?.ok && Array.isArray(tlRes.events)) setBackendTimeline(tlRes.events)
        if (briefRes?.ok) setBackendBrief(briefRes)
      })
      .finally(() => {
        if (active) setTimelineLoading(false)
      })
    return () => { active = false }
  }, [refreshCount, presenterMode, period])

  const handleRequestPhonePermission = async () => {
    const res = await requestPhoneActivityPermission()
    const nextStatus = await getPhoneActivityStatus().catch(() => null)
    if (nextStatus) setPhoneStatus(nextStatus)
    if (res?.granted) {
      const stepsRes = await readPhoneTodaySteps().catch(() => null)
      if (stepsRes?.available) setPhoneSteps(stepsRes)
      toast(t("Physical activity permission granted"))
    } else if (res?.permissionState === 'denied') {
      toast(t("Physical activity permission denied"))
    }
  }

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
      if (loading) return t("Reading Apple Health")
      if (healthConfig.on) return t("No Apple Health readings in this range")
      return null
    }
    if (loading) return t("Reading Health Connect…")
    if (statusInfo?.status !== 'available' || !healthConfig?.on) return null
    if (permission === 'READ_SKIN_TEMPERATURE' && statusInfo.skinTemperatureSupported === false) {
      return t("Skin temperature is unavailable on this device")
    }
    if (!Array.isArray(statusInfo.grantedPermissions)) return null
    return statusInfo.grantedPermissions.includes('android.permission.health.' + permission)
      ? (t("No device readings in this range"))
      : (t("Allow this measurement in Health Connect"))
  }
  const liveTelemetry = resolveHealthTelemetry({
    vitals,
    aggregates: vitals?.aggs,
    phoneActivity: phoneSteps,
    S,
    deviceOnly: true,
    isConnected,
    syncing,
    statusInfo,
    healthConfig: { ...healthConfig, at: readHistory[0]?.timestamp ?? 0 },
  })

  // Simulated telemetry in Presenter Mode ('sample' or 'empty') or Dev Mode (Localhost / Admin)
  const telemetryMode = presenterMode
    ? (presenterModeKind === 'empty' ? 'empty' : 'sample')
    : (!MOBILE && isDevAdmin ? devMode : 'live')
  const telemetry = resolveDevHealthTelemetry(telemetryMode, liveTelemetry)
  const scoreDemo = telemetry !== liveTelemetry
  const scoreDevice = useMemo(() => ({
    vit: isConnected ? vitals?.vit : null,
    aggs: {
      ...(isConnected ? vitals?.aggs : {}),
      // Phone sensor is a real reading; use it only if the health provider has no step total.
      ...(phoneSteps?.available && phoneSteps.steps != null && (!isConnected || vitals?.aggs?.steps == null) ? { steps: Number(phoneSteps.steps) } : {}),
    },
  }), [isConnected, vitals, phoneSteps])
  const scoreSnapshot = useHealthScoreData(S, { snapshot: scoreDevice, enabled: !scoreDemo, refresh: refreshCount })

  const energy = telemetry === liveTelemetry ? resolveEnergyDay({
    date:todayISO(), S, device:{...telemetry.calories, steps:telemetry.steps.steps},
  }) : null
  const energyCard = energy ? {
    activeCalories:energy.active, totalCalories:energy.total, goal:energy.goal,
    estimated:energy.estimated, hasData:energy.active != null,
  } : telemetry.calories
  const isWeekly = period === 'weekly'

  // Deterministic rule-based status brief (backend + local telemetry fallback, no AI)
  const assistantSummary = buildHealthAssistantSummary({
    backendBrief: presenterMode || (!MOBILE && isDevAdmin && devMode !== 'live') ? null : backendBrief,
    telemetry,
    S,
    isWeekly,
    isFa,
  })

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

  const scoreCard = (
    <HealthOverviewScoreCard
      S={scoreSnapshot.data}
      now={scoreSnapshot.now}
      loading={!scoreDemo && (scoreSnapshot.loading || loading)}
      mode={telemetryMode}
      details={scoreDetails}
      initialTab={scoreTab}
      onTabChange={scoreDetails ? (tab) => nav(`/health/scores?tab=${tab}`, { replace: true }) : undefined}
      onOpenGauge={scoreDetails ? undefined : (tab) => nav(`/health/scores?tab=${tab}`)}
      onDetails={scoreDetails ? undefined : () => nav('/health/scores')}
      onReadiness={scoreDemo ? undefined : () => nav('/readiness')}
    />
  )
  const devControls = isLocalhost() && !presenterMode && (
    <HealthDevModeBar
      mode={devMode}
      onModeChange={handleDevModeChange}
      showAllCards={showAllDevCards}
      onToggleShowAllCards={handleToggleShowAllCards}
    />
  )
  if (scoreDetails) {
    const scoreHeroTone = scoreTab === 'stamina' ? 'purple' : scoreTab === 'recovery' ? 'blue' : 'emerald'
    const scoreHeroImage = scoreTab === 'stamina' ? 'hero-assistant.webp' : scoreTab === 'recovery' ? 'hero-oxygen.webp' : 'hero-steps.webp'
    return (
      <div className="narrow page-sections pb-24 text-start relative isolate">
        <PageHeader
          showBack
          title={t("Readiness, recovery & stamina")}
          icon="gauge"
          iconColor={scoreHeroTone}
          heroImage={scoreHeroImage}
        />
        <div className="page-sections health-widgets" data-demo={scoreDemo}>{scoreCard}</div>
      </div>
    )
  }
  return (
    <>
      <div className="narrow page-sections pb-24 text-start transition-all duration-300">
        {/* 1. Page Header */}
        <PageHeader
          showBack={false}
          title={t("Health Hub")}
          icon="heartPulse"
          iconColor="rose"
          actions={
            <div className="inline-flex items-center p-0.5 rounded-2xl bg-[#F7F7F7] dark:bg-[var(--surface-2)] border border-[var(--sep)]">
              <button
                type="button"
                onClick={() => setShowHistorySheet(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[var(--label-2)] transition-colors hover:bg-[var(--surface)]/75 hover:text-[var(--label-1)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-blue)] cursor-pointer"
                title={t("Sync History")}
                aria-label={t("Sync History")}
              >
                <IllustratedIcon name="healthHistoryBlue" size={26} />
              </button>
              <span className="h-4 w-px bg-[var(--sep)]" aria-hidden="true" />
              <button
                type="button"
                onClick={() => setShowGuideModal(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[var(--label-2)] transition-colors hover:bg-[var(--surface)]/75 hover:text-[var(--label-1)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-blue)] cursor-pointer"
                title={t("Tracker & Health Connect Guide")}
                aria-label={t("Tracker & Health Connect Guide")}
              >
                <IllustratedIcon name="healthGuideBlue" size={26} />
              </button>
            </div>
          }
        />

        {/* Upgrade Banner for Basic (Free) Tier */}
        {!isPaid && !isDevAdmin && (
          <div
            onClick={() => nav('/settings/subscription')}
            className="p-3.5 rounded-2xl bg-gradient-to-r from-sky-500/15 via-blue-500/15 to-purple-500/15 border border-sky-500/30 hover:border-sky-500/50 flex items-center justify-between gap-3 cursor-pointer transition-all active:scale-[0.99] shadow-sm"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <Icon name="crown" size={16} />
              </div>
              <div className="min-w-0">
                <div className="text-[12.5px] font-black text-[var(--label)] truncate">
                  {t("Exclusive to Plus & Premium")}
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
              <span>{t("Upgrade")}</span>
              <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
            </button>
          </div>
        )}

        {/* 2. Compact Delband Smart Summary + Period Switch Row (Localhost only) */}
        {isLocalhost() && !presenterMode && (
          <div className="flex items-center justify-between gap-3">
            <div className="text-start min-w-0">
              <div className="text-[13.5px] font-black text-[#0A090A] dark:text-white truncate">
                {t("My Health Overview")}
              </div>
              <div className="text-[11px] font-medium text-[#777677] dark:text-slate-400 truncate">
                {isWeekly
                  ? (t("7-day trends & averages"))
                  : (t("Latest readings for today"))}
              </div>
            </div>
            <HealthPeriodSwitch period={period} onChange={setPeriod} isFa={isFa} />
          </div>
        )}

        <div className="health-widgets" data-demo={scoreDemo}>{scoreCard}</div>

        <HealthAssistantSummaryCard
          headline={assistantSummary.headline}
          description={assistantSummary.description}
          badge={assistantSummary.badge}
          tone={assistantSummary.tone}
          chips={assistantSummary.chips}
          subtitle={
            isWeekly
              ? (t("7-day status"))
              : (t("Today’s status"))
          }
          actionLabel={t("Tracker setup guide")}
          onAction={() => setShowGuideModal(true)}
          isFa={isFa}
        />

        {/* 3. Dev Mode Controller (Localhost only, hidden in Presenter Mode) */}
        {devControls}

      {/* 4. Modular Health Cards Grid / Stack */}
      <div className="page-sections health-widgets" data-demo={Boolean(presenterMode || (!MOBILE && isDevAdmin && devMode !== 'live'))}>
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

        {isWeekly && (
          <h2 className="text-start text-sm font-bold">{t("Latest measurements")}</h2>
        )}

        {/* 1. Steps & Activity Card (تحرک) */}
        {shouldShowCard('health_steps_activity') && (
          <StepsActivityCard
            steps={telemetry.steps.steps}
            emptyMessage={metricStatus('READ_STEPS')}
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

        {/* 3. Unified Heart Rate & HRV Cardio-Vitals Card (قلب) */}
        {(shouldShowCard('health_vitals_heart') || shouldShowCard('health_hrv_recovery')) && (
          <HeartRateCard
            currentBpm={telemetry.heartRate.currentBpm}
            measuredAt={telemetry.heartRate.measuredAt}
            averageBpm={telemetry.heartRate.averageBpm}
            minBpm={telemetry.heartRate.minBpm}
            maxBpm={telemetry.heartRate.maxBpm}
            samples={telemetry.heartRate.samples}
            hasData={telemetry.heartRate.hasData || telemetry.heartRate.currentBpm != null || telemetry.heartRate.averageBpm != null}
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

        {/* 4. Blood Oxygen Saturation (اکسیژن) */}
        {shouldShowCard('health_blood_oxygen') && (
          <BloodOxygenCard
            spo2={telemetry.bloodOxygen.spo2}
            samples={telemetry.bloodOxygen.samples}
            emptyMessage={metricStatus('READ_OXYGEN_SATURATION')}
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

        <HealthVitalsTailCards
          S={S}
          isFa={isFa}
          telemetry={telemetry}
          shouldShowCard={shouldShowCard}
          metricStatus={metricStatus}
          handleCardClick={handleCardClick}
          shouldShowWomensCard={shouldShowWomensCard}
          presenterMode={presenterMode}
          presenterModeKind={presenterModeKind}
          isDevAdmin={isDevAdmin}
          devMode={devMode}
          isConnected={isConnected}
          latestPeriod={latestPeriod}
        />

        <HealthAddonCards
          S={S}
          isFa={isFa}
          telemetry={telemetry}
          energyCard={energyCard}
          shouldShowCard={shouldShowCard}
          handleCardClick={handleCardClick}
        />

        {/* 7. Today's Health & Activity Timeline */}
        <HealthTimelineCard
          events={mergeHealthTimelineEvents({
            backendEvents: presenterMode ? [] : backendTimeline,
            S,
            telemetry,
            today: todayISO(),
            sampleMode: (presenterMode && presenterModeKind !== 'empty') || (!MOBILE && isDevAdmin && devMode === 'sample'),
          })}
          loading={timelineLoading}
          onRefresh={() => setRefreshCount((c) => c + 1)}
        />
      </div>

      <HealthViewModals
        showSettingsSheet={showSettingsSheet}
        setShowSettingsSheet={setShowSettingsSheet}
        setRefreshCount={setRefreshCount}
        showHistorySheet={showHistorySheet}
        setShowHistorySheet={setShowHistorySheet}
        handleManualSync={handleManualSync}
        syncing={syncing}
        readHistory={readHistory}
        showGuideModal={showGuideModal}
        setShowGuideModal={setShowGuideModal}
        showWebHealthNotice={showWebHealthNotice}
        setShowWebHealthNotice={setShowWebHealthNotice}
        S={S}
        update={update}
        toast={toast}
        isFa={isFa}
      />
    </div>
  </>
  )
}

