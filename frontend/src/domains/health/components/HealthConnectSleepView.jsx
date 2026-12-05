import React, { useState, useMemo, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { healthWeekDates } from '../lib/health-week.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
import { withProfileUpdated } from '@shared/lib/profile/profile-model.js'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import HealthDevModeBar from './HealthDevModeBar.jsx'
import { evaluateSleepBadges } from '@domains/badges/index.js'
import {
  SleepSectionNav,
  SleepHeroCard,
  SleepTodayTab,
  SleepTrendsTab,
  SleepSettingsTab,
} from '../features/sleep-details/index.js'
import {
  sleepOf,
  calculateSleepNeed,
  calculateSleepScore as calculateManualSleepScore,
  calculateSleepDebtHistory,
  calculateSleepConsistency,
  withSleepLogged,
  withNapAdded,
} from '../lib/sleep/sleep-model.js'
import { calculateSleepScore as calculateTelemetrySleepScore } from '../model/health-telemetry-adapter.js'
import { fetchHealthDetailRecords } from '../platform/health-detail-data.js'
import {
  getProviderStatus,
  loadHealthConfig,
} from '../platform/health-provider.js'
import { HEALTH_SAMPLE_SLEEP_DETAIL } from '../lib/health-dev-samples.js'
import SleepLogModalSheet from '@domains/today/features/sleep/SleepLogModalSheet.jsx'
import HealthConnectModalSheet from './HealthConnectModalSheet.jsx'
import SleepShareDialog from './SleepShareDialog.jsx'
import SleepInfoDialog from './SleepInfoDialog.jsx'

const resolveInitialTab = tab => {
  if (tab === 'trends' || tab === 'stats') return 'trends'
  if (tab === 'settings') return 'settings'
  return 'today'
}

/**
 * Unified Sleep & Recovery Window Hub
 * Follows the standard 3-tab detail pattern (Today / Trends / Settings)
 * with adaptive Hero card and seamless Health Connect + Self-Report unification.
 */
export default function HealthConnectSleepView() {
  const nav = useNavigate()
  const { state: routeState } = useLocation()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const user = useStore(s => s.user)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  // Dev / Admin preview simulation mode
  const isDevAdmin = isLocalhost() || Boolean(user?.admin) || Boolean(user?.isLocalAdmin) || (typeof window !== 'undefined' && window.location.search.includes('dev=1'))
  const [devMode, setDevMode] = useState(() => {
    try {
      return sessionStorage.getItem('biopod_health_dev_mode') || 'live'
    } catch {
      return 'live'
    }
  })

  const handleDevModeChange = newMode => {
    setDevMode(newMode)
    try {
      sessionStorage.setItem('biopod_health_dev_mode', newMode)
    } catch {}
  }

  const effectiveMode = !MOBILE && isDevAdmin ? devMode : 'live'

  const [viewTab, setViewTab] = useState(() => resolveInitialTab(routeState?.tab || routeState?.section))
  const [currentIso, setCurrentIso] = useState(() => routeState?.healthDate || todayISO())
  const [loading, setLoading] = useState(true)
  const [reloadCounter, setReloadCounter] = useState(0)
  const syncing = loading && reloadCounter > 0
  const [fetchError, setFetchError] = useState(false)
  const [recordsData, setRecordsData] = useState(null)
  const [providerStatus, setProviderStatus] = useState({ status: 'checking', granted: false })
  const [healthConfig, setHealthConfig] = useState({ on: false, written: {}, at: 0 })
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  // 1. Fetch provider status & backend latest sleep telemetry
  useEffect(() => {
    let mounted = true
    setLoading(true)
    setFetchError(false)
    setRecordsData(null)

    Promise.all([
      getProviderStatus().catch(() => ({ status: 'unsupported', granted: false })),
      loadHealthConfig().catch(() => ({ on: false, written: {}, at: 0 })),
      fetchHealthDetailRecords({
        date: currentIso,
        type: 'sleep',
        limit: 70,
        historyDays: 7,
        historyThrough: isFa ? healthWeekDates(currentIso)[6] : undefined,
        force: reloadCounter > 0,
      }).catch(() => null),
    ])
      .then(([st, cfg, recs]) => {
        if (!mounted) return
        setProviderStatus(st || { status: 'unsupported', granted: false })
        setHealthConfig(cfg || { on: false, written: {}, at: 0 })
        setRecordsData(recs?.ok ? recs : null)
        if (!recs?.ok) setFetchError(true)
      })
      .catch(() => {
        if (mounted) setFetchError(true)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => { mounted = false }
  }, [currentIso, reloadCounter, isFa])

  // 2. Actions
  const handleManualSync = () => setReloadCounter(count => count + 1)

  const handleOpenConnect = () => {
    openSheet(close => (
      <HealthConnectModalSheet
        close={close}
        onConfigChanged={() => {
          setReloadCounter(count => count + 1)
        }}
      />
    ))
  }

  const handleOpenLog = () => {
    openSheet(close => <SleepLogModalSheet close={close} targetIso={currentIso} />)
  }

  const handleAddNap = minutes => {
    update(draft => {
      const next = withNapAdded(draft, currentIso, minutes)
      draft.sleep = next.sleep
    }, false)
    toast?.(
      isFa
        ? `چرت ریکاوری ثبت شد (+${toPersianDigits(minutes)} دقیقه)`
        : `Added ${minutes}m recovery nap`
    )
  }

  const handleQuickLogSleep = preset => {
    update(draft => {
      const cur = sleepOf(draft, currentIso)
      const nap = cur.recorded ? (cur.napMinutes || 0) : 0
      const next = withSleepLogged(draft, currentIso, {
        ...cur,
        bedTime: preset.bedTime,
        wakeTime: preset.wakeTime,
        mainMinutes: preset.minutes,
        napMinutes: nap,
        totalMinutes: preset.minutes + nap,
      })
      draft.sleep = next.sleep
    }, false)
    toast?.(
      isFa
        ? `خواب دیشب ثبت شد (${preset.labelFa})`
        : `Logged sleep (${preset.labelEn})`
    )
  }

  const handleUpdateSleepQuality = qualityId => {
    update(draft => {
      const cur = sleepOf(draft, currentIso)
      const main = cur.recorded ? cur.mainMinutes : 450
      const nap = cur.recorded ? (cur.napMinutes || 0) : 0
      const next = withSleepLogged(draft, currentIso, {
        ...cur,
        mainMinutes: main,
        napMinutes: nap,
        totalMinutes: main + nap,
        quality: qualityId,
      })
      draft.sleep = next.sleep
    }, false)
    toast?.(isFa ? 'کیفیت خواب ثبت شد' : 'Sleep quality saved')
  }

  const handleToggleSleepFactor = factorId => {
    update(draft => {
      const cur = sleepOf(draft, currentIso)
      const prevFactors = Array.isArray(cur.factors) ? cur.factors : []
      const nextFactors = prevFactors.includes(factorId)
        ? prevFactors.filter(id => id !== factorId)
        : [...prevFactors, factorId]
      const main = cur.recorded ? cur.mainMinutes : 450
      const nap = cur.recorded ? (cur.napMinutes || 0) : 0
      const next = withSleepLogged(draft, currentIso, {
        ...cur,
        mainMinutes: main,
        napMinutes: nap,
        totalMinutes: main + nap,
        factors: nextFactors,
      })
      draft.sleep = next.sleep
    }, false)
  }

  const handleSaveSleepSettings = ({
    targetSleepMinutes,
    targetBedTime,
    targetWakeTime,
    bedtimeReminder,
    windDownMinutes,
  }) => {
    update(draft => {
      if (!draft.goals) draft.goals = {}
      draft.goals.recovery = {
        ...(draft.goals.recovery || {}),
        targetSleepMinutes,
        targetBedTime,
        targetWakeTime,
        bedtimeReminder,
        windDownMinutes,
      }
      const sleepHours = String(Math.round((targetSleepMinutes / 60) * 10) / 10)
      const nextProfile = withProfileUpdated(draft, {
        sleepHours,
        sleepTime: targetBedTime,
      })
      draft.profile = nextProfile.profile
    }, false)

    toast?.(
      isFa ? 'تنظیمات پنجره خواب ذخیره شد' : 'Sleep window settings saved'
    )
  }

  // 3. Derived Telemetry + Manual Self-Report Unification
  const isConnected = providerStatus?.status === 'available' && (providerStatus.readGranted ?? providerStatus.granted) && healthConfig?.on
  const providerName = providerStatus?.provider === 'healthkit' ? 'Apple Health' : 'Health Connect'

  const manualEntry = useMemo(() => sleepOf(S, currentIso), [S, currentIso])
  const needInfo = useMemo(() => calculateSleepNeed(S, currentIso), [S, currentIso])
  const manualEval = useMemo(
    () => calculateManualSleepScore(manualEntry, needInfo.needMinutes),
    [manualEntry, needInfo.needMinutes]
  )
  const debtData = useMemo(() => calculateSleepDebtHistory(S, currentIso, 7), [S, currentIso])
  const consistency = useMemo(() => calculateSleepConsistency(S, currentIso, 7), [S, currentIso])

  const sleepData = useMemo(() => {
    if (effectiveMode === 'sample') {
      return {
        hasData: true,
        source: 'sample',
        durationMinutes: HEALTH_SAMPLE_SLEEP_DETAIL.durationMinutes,
        sleepScore: HEALTH_SAMPLE_SLEEP_DETAIL.score,
        sleepEfficiency: HEALTH_SAMPLE_SLEEP_DETAIL.efficiency,
        deepMinutes: HEALTH_SAMPLE_SLEEP_DETAIL.deepMinutes,
        remMinutes: HEALTH_SAMPLE_SLEEP_DETAIL.remMinutes,
        lightMinutes: HEALTH_SAMPLE_SLEEP_DETAIL.lightMinutes,
        awakeMinutes: HEALTH_SAMPLE_SLEEP_DETAIL.awakeMinutes,
        bedTime: HEALTH_SAMPLE_SLEEP_DETAIL.bedTime,
        wakeTime: HEALTH_SAMPLE_SLEEP_DETAIL.wakeTime,
        restingBpm: HEALTH_SAMPLE_SLEEP_DETAIL.restingBpm,
        hrvMs: HEALTH_SAMPLE_SLEEP_DETAIL.hrvMs,
        spo2: HEALTH_SAMPLE_SLEEP_DETAIL.spo2,
        stages: null,
      }
    }

    if (effectiveMode === 'empty') {
      return {
        hasData: false,
        source: 'none',
        durationMinutes: null,
        sleepScore: null,
        sleepEfficiency: null,
        deepMinutes: null,
        remMinutes: null,
        lightMinutes: null,
        awakeMinutes: null,
        bedTime: '--:--',
        wakeTime: '--:--',
        restingBpm: null,
        hrvMs: null,
        spo2: null,
        stages: null,
      }
    }

    // Priority 1: Health Connect / Apple Health wearable record
    const rec = recordsData?.records?.[0]
    if (rec?.durationMinutes != null) {
      const duration = (rec.durationMinutes || rec.sleepMinutes || 0) + (manualEntry.napMinutes || 0)
      return {
        hasData: true,
        source: 'wearable',
        durationMinutes: duration,
        sleepScore: rec.score ?? rec.sleepScore ?? (rec.deepMinutes != null && rec.remMinutes != null ? calculateTelemetrySleepScore(duration, rec.deepMinutes, rec.remMinutes) : null),
        sleepEfficiency: rec.efficiency || rec.sleepEfficiency || null,
        deepMinutes: rec.deepMinutes ?? rec.deepSleepMinutes ?? null,
        remMinutes: rec.remMinutes ?? rec.remSleepMinutes ?? null,
        lightMinutes: rec.lightMinutes ?? rec.lightSleepMinutes ?? null,
        awakeMinutes: rec.awakeMinutes ?? null,
        bedTime: rec.bedTime || manualEntry.bedTime || '--:--',
        wakeTime: rec.wakeTime || manualEntry.wakeTime || '--:--',
        restingBpm: rec.restingBpm ?? null,
        hrvMs: rec.hrvMs ?? null,
        spo2: rec.spo2 ?? null,
        sleepBpm: rec.sleepBpm ?? null,
        respiratoryRate: rec.respiratoryRate ?? null,
        stages: rec.stages || null,
      }
    }

    // Priority 2: Manual self-reported sleep entry from S.sleep
    if (manualEntry.recorded && manualEntry.totalMinutes > 0) {
      return {
        hasData: true,
        source: 'manual',
        durationMinutes: manualEntry.totalMinutes,
        sleepScore: manualEval.score,
        sleepEfficiency: null,
        deepMinutes: null,
        remMinutes: null,
        lightMinutes: null,
        awakeMinutes: null,
        bedTime: manualEntry.bedTime || '--:--',
        wakeTime: manualEntry.wakeTime || '--:--',
        restingBpm: null,
        hrvMs: null,
        spo2: null,
        sleepBpm: null,
        respiratoryRate: null,
        stages: null,
      }
    }

    return {
      hasData: false,
      source: 'none',
      durationMinutes: null,
      sleepScore: null,
      sleepEfficiency: null,
      deepMinutes: null,
      remMinutes: null,
      lightMinutes: null,
      awakeMinutes: null,
      bedTime: '--:--',
      wakeTime: '--:--',
      restingBpm: null,
      hrvMs: null,
      spo2: null,
      stages: null,
    }
  }, [effectiveMode, recordsData, manualEntry, manualEval.score])

  const sleepBadges = useMemo(() => evaluateSleepBadges(S, currentIso), [S, currentIso])

  return (
    <div className="narrow pb-24 select-none text-start transition-all duration-300" style={{ direction: isFa ? 'rtl' : 'ltr' }}>
      {/* 1. Standard Page Header */}
      <PageHeader
        title={isFa ? 'پنجرهٔ خواب و ریکاوری' : 'Sleep & Recovery Window'}
        subtitle={
          isFa
            ? 'پایش هوشمند خواب، ریتم شبانه‌روزی و بدهی ریکاوری'
            : 'Wearable & circadian sleep telemetry, debt & recovery'
        }
        icon="moon"
        iconColor="purple"
        iconSize="lg"
        onBack={() => nav(-1)}
        onShare={() => setShowShareDialog(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری خلاصه خواب' : 'Share sleep summary'}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی خواب و سنسورها' : 'Sleep & Wearable Science Guide'}
        actions={
          <div className="flex items-center gap-1.5">
            {isConnected && (
              <button
                type="button"
                className="iconbtn"
                onClick={handleManualSync}
                disabled={syncing}
                aria-label={isFa ? 'همگام‌سازی خواب' : 'Sync Sleep'}
                title={isFa ? 'همگام‌سازی خواب' : 'Sync Sleep'}
              >
                <Icon name="refresh" className={syncing ? 'animate-spin' : ''} style={{ fontSize: 16 }} />
              </button>
            )}
            {viewTab !== 'settings' && (
              <button
                type="button"
                className="iconbtn"
                onClick={() => setViewTab('settings')}
                aria-label={isFa ? 'تنظیمات خواب' : 'Sleep Settings'}
                title={isFa ? 'تنظیمات خواب' : 'Sleep Settings'}
              >
                <Icon name="gear" style={{ fontSize: 16 }} />
              </button>
            )}
          </div>
        }
      />

      {/* 2. Dev Mode Controller (Visible on localhost & admin) */}
      {!MOBILE && isDevAdmin && (
        <HealthDevModeBar
          mode={devMode}
          onModeChange={handleDevModeChange}
        />
      )}

      {/* 3. Error State Banner (only when connected & live fetch fails) */}
      {fetchError && effectiveMode === 'live' && isConnected && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/10 p-3.5 text-start shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <Icon name="alert" className="shrink-0 text-rose-600 dark:text-rose-400" size={18} />
            <div className="min-w-0">
              <div className="truncate text-[12px] font-bold text-rose-700 dark:text-rose-300">
                {isFa ? `خطا در خواندن داده از ${providerName}` : `Failed to read from ${providerName}`}
              </div>
              <div className="mt-0.5 truncate text-[10.5px] text-[var(--label-2)]">
                {isFa ? 'می‌توانید دوباره تلاش کنید یا خواب را دستی ثبت کنید.' : 'Retry sync or log your sleep manually.'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleManualSync}
            className="shrink-0 cursor-pointer rounded-xl bg-rose-600 px-3 py-1.5 text-[11px] font-bold text-white shadow-xs transition-all hover:bg-rose-700"
          >
            {isFa ? 'تلاش مجدد' : 'Retry'}
          </button>
        </div>
      )}

      {/* 4. Adaptive Sleep Hero Card — Full on Today, Compact on Trends & Settings */}
      <SleepHeroCard
        hasData={sleepData.hasData}
        source={sleepData.source}
        providerName={providerName}
        isConnected={isConnected}
        syncing={syncing}
        durationMinutes={sleepData.durationMinutes || 0}
        needMinutes={needInfo.needMinutes}
        napMinutes={manualEntry.napMinutes || 0}
        sleepScore={sleepData.sleepScore}
        sleepEfficiency={sleepData.sleepEfficiency}
        bedTime={sleepData.bedTime}
        wakeTime={sleepData.wakeTime}
        compact={viewTab !== 'today'}
        onOpenLog={handleOpenLog}
        onManualSync={handleManualSync}
        onOpenConnect={handleOpenConnect}
      />

      {/* 5. 3-Tab Segmented Navigation (Today / Trends / Settings) */}
      <SleepSectionNav active={viewTab} onSelect={setViewTab} />

      {/* 6. Active Tab Content */}
      <div id="sleep-tab-panel">
        {viewTab === 'today' && (
          <SleepTodayTab
            S={S}
            currentIso={currentIso}
            setCurrentIso={setCurrentIso}
            effectiveMode={effectiveMode}
            sleepData={sleepData}
            manualEntry={manualEntry}
            needInfo={needInfo}
            recordsData={recordsData}
            onSelectMetric={metric => nav(`/sleep/metric/${metric}`, { state: { healthDate: currentIso } })}
            onAddNap={handleAddNap}
            onQuickLogSleep={handleQuickLogSleep}
            onUpdateSleepQuality={handleUpdateSleepQuality}
            onToggleSleepFactor={handleToggleSleepFactor}
            onOpenLog={handleOpenLog}
            onOpenTrends={() => setViewTab('trends')}
            onOpenSettings={() => setViewTab('settings')}
          />
        )}

        {viewTab === 'trends' && (
          <SleepTrendsTab
            S={S}
            currentIso={currentIso}
            setCurrentIso={setCurrentIso}
            effectiveMode={effectiveMode}
            recordsData={recordsData}
            sleepBadges={sleepBadges}
          />
        )}

        {viewTab === 'settings' && (
          <SleepSettingsTab
            S={S}
            isConnected={isConnected}
            providerName={providerName}
            syncing={syncing}
            onManualSync={handleManualSync}
            onOpenConnect={handleOpenConnect}
            onSaveSleepSettings={handleSaveSleepSettings}
            onOpenLog={handleOpenLog}
          />
        )}
      </div>

      {/* Share Dialog */}
      <SleepShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        totalMinutes={sleepData.durationMinutes || 0}
        needMinutes={needInfo.needMinutes}
        sleepScore={sleepData.sleepScore || 0}
        qualityLabel={sleepData.hasData ? (sleepData.source === 'manual' ? manualEval.labelFa : (isFa ? 'مطلوب و ترمیمی' : 'Optimal Restorative')) : (isFa ? 'بدون داده' : 'No Data')}
        bedTime={toPersianDigits(sleepData.bedTime)}
        wakeTime={toPersianDigits(sleepData.wakeTime)}
        debtMinutes={effectiveMode === 'sample' ? 15 : debtData.cumulativeDebtMinutes}
        consistency={{ score: effectiveMode === 'sample' ? 94 : consistency.consistencyPct }}
        onCopySuccess={msg => toast?.(msg)}
      />

      {/* Info Dialog */}
      <SleepInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />
    </div>
  )
}
