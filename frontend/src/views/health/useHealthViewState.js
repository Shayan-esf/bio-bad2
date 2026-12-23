import { useState, useEffect, useRef, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { isAddonActive } from '@domains/addons/lib/addon-store.js'
import { effectiveSubscription } from '@domains/subscription/lib/subscription.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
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
import { useHealthScoreData } from '@domains/health/lib/readiness/useHealthScoreData.js'
import { fetchHealthDetailRecords } from '@domains/health/platform/health-detail-data.js'
import { resolveHealthTelemetry } from '@domains/health/model/health-telemetry-adapter.js'
import { resolveEnergyDay } from '@domains/health/features/energy-details/energy-model.js'
import {
  fetchHealthTimeline,
  fetchHealthBrief,
  resolveDevHealthTelemetry,
} from '@domains/health/index.js'
import { buildHealthAssistantSummary } from '@domains/health/lib/health-timeline.js'

export function useHealthViewState() {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const presenterMode = useStore(s => s.presenterMode)
  const presenterModeKind = useStore(s => s.presenterModeKind)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'

  const currentSub = effectiveSubscription(S?.subscription)
  const isPaid = currentSub.tier === 'plus' || currentSub.tier === 'premium'

  const isDevAdmin = !presenterMode && (
    isLocalhost() ||
    Boolean(user?.admin) ||
    Boolean(user?.isLocalAdmin) ||
    (typeof window !== 'undefined' && window.location.search.includes('dev=1'))
  )
  const [devMode, setDevMode] = useState(() => {
    try { return sessionStorage.getItem('biopod_health_dev_mode') || 'live' } catch { return 'live' }
  })
  const [showAllDevCards, setShowAllDevCards] = useState(() => {
    try { return sessionStorage.getItem('biopod_health_show_all') === 'true' } catch { return false }
  })

  const handleDevModeChange = (newMode) => {
    setDevMode(newMode)
    try { sessionStorage.setItem('biopod_health_dev_mode', newMode) } catch {}
  }

  const handleToggleShowAllCards = () => {
    setShowAllDevCards(v => {
      const next = !v
      try { sessionStorage.setItem('biopod_health_show_all', String(next)) } catch {}
      return next
    })
  }

  const shouldShowCard = (addonKey) => (isDevAdmin && showAllDevCards) || isAddonActive(S, addonKey)

  const userGender = String(S?.profile?.gender || user?.gender || S?.gender || '').toLowerCase().trim()
  const isFemale = userGender === 'female' || userGender === 'woman' || userGender === 'زن' || userGender === 'خانم' || userGender === 'خانوم' || userGender === 'بانو'
  const isMale = userGender === 'male' || userGender === 'man' || userGender === 'مرد' || userGender === 'اقا' || userGender === 'آقا'
  const shouldShowWomensCard = (!presenterMode && isLocalhost()) || (isDevAdmin && showAllDevCards) || (!isMale && isFemale && isAddonActive(S, 'health_menstrual_cycle'))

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
  const [period, setPeriod] = useState('daily')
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
      if (aggs || vit) {
        setReadHistory(history => [{ timestamp: Date.now(), sleepSessionsCount: vit?.sleep?.length, heartRateSamplesCount: vit?.heartRate?.length }, ...history].slice(0, 30))
      }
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
    if (!MOBILE) { setShowWebHealthNotice(true); return }
    if (loading) return
    if (statusInfo.status !== 'available' || !healthConfig.on) { setShowSettingsSheet(true); return }
    manualSyncPending.current = true
    setSyncReport(null)
    setShowHistorySheet(false)
    setRefreshCount(count => count + 1)
  }

  const isConnected = !loading && canReadHealthProvider(statusInfo) && healthConfig?.on
  const metricStatus = permission => {
    if (statusInfo.provider === HEALTH_PROVIDERS.HEALTHKIT) {
      if (loading) return t("Reading Apple Health")
      if (healthConfig.on) {
        return isFa
          ? 'متصل به Apple Health — هنوز داده‌ای برای امروز دریافت نشده'
          : 'Connected to Apple Health — no data imported for today yet'
      }
      return null
    }
    if (loading) return t("Reading Health Connect…")
    if (statusInfo?.status !== 'available' || !healthConfig?.on) return null
    if (permission === 'READ_SKIN_TEMPERATURE' && statusInfo.skinTemperatureSupported === false) {
      return t("Skin temperature is unavailable on this device")
    }
    if (Array.isArray(statusInfo.grantedPermissions)
      && !statusInfo.grantedPermissions.includes('android.permission.health.' + permission)) {
      return t("Allow this measurement in Health Connect")
    }
    return isFa
      ? 'متصل به هلث کانکت — هنوز داده‌ای برای امروز دریافت نشده'
      : 'Connected to Health Connect — no data imported for today yet'
  }

  const liveTelemetry = resolveHealthTelemetry({
    vitals,
    aggregates: vitals?.aggs,
    phoneActivity: phoneSteps,
    S,
    deviceOnly: true,
    todayOnly: true,
    isConnected,
    syncing,
    statusInfo,
    healthConfig: { ...healthConfig, at: readHistory[0]?.timestamp ?? 0 },
  })

  const telemetryMode = presenterMode
    ? (presenterModeKind === 'empty' ? 'empty' : 'sample')
    : (!MOBILE && isDevAdmin ? devMode : 'live')
  const telemetry = resolveDevHealthTelemetry(telemetryMode, liveTelemetry)
  const scoreDemo = telemetry !== liveTelemetry
  const scoreDevice = useMemo(() => ({
    vit: isConnected ? vitals?.vit : null,
    aggs: {
      ...(isConnected ? vitals?.aggs : {}),
      ...(phoneSteps?.available && phoneSteps.steps != null && (!isConnected || vitals?.aggs?.steps == null) ? { steps: Number(phoneSteps.steps) } : {}),
    },
  }), [isConnected, vitals, phoneSteps])
  const scoreSnapshot = useHealthScoreData(S, { snapshot: scoreDevice, enabled: !scoreDemo, refresh: refreshCount })

  const energy = telemetry === liveTelemetry ? resolveEnergyDay({
    date: todayISO(), S, device: { ...telemetry.calories, steps: telemetry.steps.steps },
  }) : null
  const energyCard = energy ? {
    activeCalories: energy.active, totalCalories: energy.total, goal: energy.goal,
    estimated: energy.estimated, hasData: energy.active != null,
  } : telemetry.calories
  const isWeekly = period === 'weekly'

  const assistantSummary = buildHealthAssistantSummary({
    backendBrief: presenterMode || (!MOBILE && isDevAdmin && devMode !== 'live') ? null : backendBrief,
    telemetry,
    S,
    isWeekly,
    isFa,
  })

  return {
    S, update, toast, isFa, isPaid, isDevAdmin, presenterMode, presenterModeKind,
    devMode, showAllDevCards, handleDevModeChange, handleToggleShowAllCards,
    shouldShowCard, shouldShowWomensCard,
    loading, syncing, isConnected, statusInfo, syncReport, readHistory, latestPeriod,
    showSettingsSheet, setShowSettingsSheet,
    showHistorySheet, setShowHistorySheet,
    showGuideModal, setShowGuideModal,
    showWebHealthNotice, setShowWebHealthNotice,
    setRefreshCount, phoneStatus, liveCadenceSpm,
    period, setPeriod, isWeekly, backendTimeline, timelineLoading,
    telemetry, telemetryMode, scoreDemo, scoreSnapshot, energyCard, assistantSummary,
    metricStatus, handleManualSync, handleRequestPhonePermission,
  }
}
