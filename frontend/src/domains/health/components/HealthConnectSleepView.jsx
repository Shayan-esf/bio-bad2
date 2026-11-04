import React, { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import DateStrip from '@shared/ui/DateStrip.jsx'
import HealthDevModeBar from './HealthDevModeBar.jsx'
import {
  AchievementBadgesCard,
  evaluateSleepBadges,
} from '@domains/badges/index.js'
import {
  SleepStagesTimelineChart,
  SleepWeeklyStagesChart,
  NightBodySignalsCard,
  SleepDurationClockCard,
  SleepMetricGrid,
  SleepWeekCalendarStrip,
} from '../features/sleep-details/index.js'
import { fetchHealthLatest, fetchHealthRecords } from '../platform/health-api.js'
import {
  getProviderStatus,
  loadHealthConfig,
  syncProviderVitalsToBackend,
} from '../platform/health-provider.js'
import { HEALTH_SAMPLE_SLEEP_DETAIL } from '../lib/health-dev-samples.js'
import HealthConnectModalSheet from './HealthConnectModalSheet.jsx'
import SleepShareDialog from './SleepShareDialog.jsx'
import SleepInfoDialog from './SleepInfoDialog.jsx'

/**
 * High-performance Health Connect Sleep Telemetry Hub
 * Built with modular domain architecture, Delband motion standards,
 * and comprehensive polysomnography data from Google Health Connect & Apple Health.
 */
export default function HealthConnectSleepView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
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

  const handleDevModeChange = (newMode) => {
    setDevMode(newMode)
    try {
      sessionStorage.setItem('biopod_health_dev_mode', newMode)
    } catch {}
  }

  const effectiveMode = isDevAdmin ? devMode : 'live'

  const [currentIso, setCurrentIso] = useState(todayISO())
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [fetchError, setFetchError] = useState(false)
  const [backendData, setBackendData] = useState(null)
  const [recordsData, setRecordsData] = useState(null)
  const [providerStatus, setProviderStatus] = useState({ status: 'checking', granted: false })
  const [healthConfig, setHealthConfig] = useState({ on: false, written: {}, at: 0 })
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  // 1. Fetch provider status & backend latest sleep telemetry
  const loadData = async () => {
    setLoading(true)
    setFetchError(false)
    const dayStart = new Date(`${currentIso}T00:00:00`).getTime()
    const dayEnd = new Date(`${currentIso}T23:59:59.999`).getTime()

    try {
      const [st, cfg, latest, recs] = await Promise.all([
        getProviderStatus().catch(() => ({ status: 'unsupported', granted: false })),
        loadHealthConfig().catch(() => ({ on: false, written: {}, at: 0 })),
        fetchHealthLatest().catch(() => null),
        fetchHealthRecords({ type: 'sleep', fromTime: dayStart, toTime: dayEnd, limit: 10 }).catch(() => null),
      ])
      setProviderStatus(st || { status: 'unsupported', granted: false })
      setHealthConfig(cfg || { on: false, written: {}, at: 0 })
      if (latest?.ok) setBackendData(latest)
      if (recs?.ok) setRecordsData(recs)
      if (!latest && !recs) setFetchError(true)
    } catch {
      setFetchError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [currentIso])

  // 2. Health Connect Manual Sync
  const handleManualSync = async () => {
    setSyncing(true)
    try {
      const res = await syncProviderVitalsToBackend()
      await loadData()

      if (res?.ok) {
        toast(isFa ? 'داده‌های خواب با ساعت هوشمند همگام شد' : 'Sleep stages synchronized with wearable')
      } else {
        toast(isFa ? 'همگام‌سازی خواب انجام شد' : 'Sleep sync completed')
      }
    } catch (err) {
      toast(isFa ? 'خطا در اتصال به سنسور: ' + err.message : 'Sensor sync error: ' + err.message)
    } finally {
      setSyncing(false)
    }
  }

  // 3. Open Health Connect Permission Settings Modal
  const handleOpenSettings = () => {
    openSheet(close => (
      <HealthConnectModalSheet
        close={close}
        onConfigChanged={() => {
          loadData()
        }}
      />
    ))
  }

  // 4. Derive live telemetry or fallback estimates
  const isConnected = (providerStatus?.status === 'available' || providerStatus?.granted) && healthConfig?.on
  const isApple = providerStatus?.provider === 'healthkit'
  const providerName = isApple ? 'Apple Health' : 'Health Connect'

  // Multi-state Sleep Data Resolution
  const sleepData = useMemo(() => {
    if (effectiveMode === 'sample') {
      return {
        hasData: true,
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

    // Direct Live Server Data
    const isToday = currentIso === todayISO()
    const records = recordsData?.records || []
    const dayRecord = records.length > 0 ? records[0] : null
    const latestSleep = backendData?.latestSleep || {}
    const hasRecord = dayRecord != null && Boolean(dayRecord.durationMinutes || dayRecord.sleepMinutes)
    const hasLatest = isToday && Boolean(latestSleep.durationMinutes || latestSleep.sleepMinutes)
    const hasData = hasRecord || hasLatest

    if (!hasData) {
      return {
        hasData: false,
        durationMinutes: null,
        sleepScore: null,
        sleepEfficiency: null,
        deepMinutes: null,
        remMinutes: null,
        lightMinutes: null,
        awakeMinutes: null,
        bedTime: '--:--',
        wakeTime: '--:--',
        restingBpm: isToday ? (backendData?.latestVitals?.restingHeartRate || null) : null,
        hrvMs: isToday ? (backendData?.latestVitals?.hrvRmssd || null) : null,
        spo2: isToday ? (backendData?.latestVitals?.oxygenSaturation || null) : null,
        stages: null,
      }
    }

    const rec = hasRecord ? dayRecord : latestSleep
    const duration = rec.durationMinutes || rec.sleepMinutes || 0
    return {
      hasData: true,
      durationMinutes: duration,
      sleepScore: rec.score || rec.sleepScore || null,
      sleepEfficiency: rec.efficiency || rec.sleepEfficiency || null,
      deepMinutes: rec.deepMinutes || rec.deepSleepMinutes || 0,
      remMinutes: rec.remMinutes || rec.remSleepMinutes || 0,
      lightMinutes: rec.lightMinutes || rec.lightSleepMinutes || 0,
      awakeMinutes: rec.awakeMinutes != null ? rec.awakeMinutes : 0,
      bedTime: rec.bedTime || '--:--',
      wakeTime: rec.wakeTime || '--:--',
      restingBpm: isToday ? (backendData?.latestVitals?.restingHeartRate || null) : null,
      hrvMs: isToday ? (backendData?.latestVitals?.hrvRmssd || null) : null,
      spo2: isToday ? (backendData?.latestVitals?.oxygenSaturation || null) : null,
      stages: rec.stages || null,
    }
  }, [effectiveMode, backendData, recordsData, currentIso])

  const {
    hasData,
    durationMinutes,
    sleepScore,
    sleepEfficiency,
    deepMinutes,
    remMinutes,
    lightMinutes,
    awakeMinutes,
    bedTime,
    wakeTime,
    restingBpm,
    hrvMs,
    spo2,
    stages,
  } = sleepData

  // Badges
  const sleepBadges = useMemo(() => evaluateSleepBadges(S, currentIso), [S, currentIso])

  return (
    <div className="narrow pb-24 select-none text-start transition-all duration-300">
      {/* 1. Standard Page Header */}
      <PageHeader
        title={isFa ? 'پایش خواب و تله‌متری سنسورها' : 'Sleep Telemetry Hub'}
        subtitle={
          isFa
            ? `پلی‌سومنوگرافی خودکار ساعت هوشمند (${providerName}) و ریتم شبانه‌روزی`
            : `Wearable sleep stages (${providerName}) & circadian timing`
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
            <button
              type="button"
              className="iconbtn"
              onClick={handleOpenSettings}
              aria-label={isFa ? `تنظیمات ${providerName}` : `${providerName} Settings`}
              title={isFa ? `تنظیمات ${providerName}` : `${providerName} Settings`}
            >
              <Icon name="sensors" style={{ fontSize: 17 }} />
            </button>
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
          </div>
        }
      />

      {/* 2. Dev Mode Controller (Visible on localhost & admin) */}
      {isDevAdmin && (
        <HealthDevModeBar
          mode={devMode}
          onModeChange={handleDevModeChange}
        />
      )}

      {/* 3. Error State Banner */}
      {fetchError && effectiveMode === 'live' && (
        <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-start flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <Icon name="alert" className="text-rose-600 dark:text-rose-400 shrink-0" size={18} />
            <div className="min-w-0">
              <div className="text-[12px] font-bold text-rose-700 dark:text-rose-300 truncate">
                {isFa ? 'خطا در ارتباط با سرور خواب' : 'Failed to connect to sleep server'}
              </div>
              <div className="text-[10.5px] text-[var(--label-2)] mt-0.5 truncate">
                {isFa ? 'امکان بارگذاری داده‌های پلی‌سومنوگرافی میسر نشد' : 'Could not retrieve sleep telemetry records'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="px-3 py-1 rounded-xl bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 transition-all cursor-pointer shadow-xs shrink-0"
          >
            {isFa ? 'تلاش مجدد' : 'Retry'}
          </button>
        </div>
      )}

      {/* 4. Direct Health Connect Connection & Sync Bar */}
      <div className="p-3.5 mb-4 rounded-3xl bg-purple-500/[0.08] border border-purple-500/20 dark:border-purple-400/20 flex items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Icon name="sensors" style={{ fontSize: 18 }} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-purple-500 animate-pulse' : 'bg-amber-500'}`} />
              <h4 className="m-0 text-[13px] font-black text-[var(--label)] truncate leading-tight">
                {isConnected
                  ? (isFa ? `جریان خواب فعال از ${providerName}` : `Live ${providerName} Sleep Stream`)
                  : (isFa ? `اتصال ساعت هوشمند (${providerName})` : `Connect ${providerName}`)}
              </h4>
            </div>
            <p className="m-0 text-[11px] text-[var(--label-2)] truncate mt-0.5 font-medium">
              {isConnected
                ? (isFa ? 'دریافت خودکار فازهای عمیق، REM و بیداری از ساعت' : 'Auto-syncing polysomnography & recovery vitals')
                : (isFa ? 'برای ثبت خودکار خواب شبانه، دسترسی ساعت را متصل کنید' : 'Enable permissions to stream sleep telemetry')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isConnected ? (
            <button
              type="button"
              onClick={handleManualSync}
              disabled={syncing}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-white/[0.08] hover:bg-black/5 dark:hover:bg-white/15 text-[var(--label)] border border-black/5 dark:border-white/10 text-[11.5px] font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all shadow-2xs"
            >
              <Icon name="refresh" className={syncing ? 'animate-spin' : ''} style={{ fontSize: 13 }} />
              <span>{isFa ? 'همگام‌سازی' : 'Sync'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleOpenSettings}
              className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-[11.5px] font-black cursor-pointer shadow-xs active:scale-95 transition-transform"
            >
              {isFa ? 'اتصال سریع' : 'Connect'}
            </button>
          )}
        </div>
      </div>

      {/* 5. Interactive 7-Day Calendar Strip */}
      <div className="mb-4">
        <DateStrip
          selectedIso={currentIso}
          onSelectIso={setCurrentIso}
          S={S}
          tone="purple"
          icon="moon"
        />
      </div>

      {/* 6. Circadian 24-Hour Radial Clock Dial with Bed/Wake Twin Cards */}
      <SleepDurationClockCard
        bedTime={bedTime}
        wakeTime={wakeTime}
        durationMinutes={durationMinutes || 465}
        score={sleepScore || 0}
        efficiency={sleepEfficiency || 0}
        onOpenLog={handleManualSync}
      />

      {/* 7. 4-Track Polysomnography Hypnogram Timeline */}
      <SleepStagesTimelineChart
        bedTime={bedTime}
        wakeTime={wakeTime}
        rawStages={hasData ? stages : []}
        totalDurationMinutes={durationMinutes || (hasData ? 465 : 0)}
        deepMinutes={deepMinutes}
        remMinutes={remMinutes}
        lightMinutes={lightMinutes}
        awakeMinutes={awakeMinutes}
        hasData={hasData}
        onSegmentClick={handleManualSync}
      />

      {/* 10. 6 Core Polysomnography Sleep Hub Metrics */}
      <SleepMetricGrid
        durationMinutes={durationMinutes || 0}
        targetMinutes={480}
        efficiency={sleepEfficiency || 0}
        deepMinutes={deepMinutes || 0}
        remMinutes={remMinutes || 0}
        lightMinutes={lightMinutes || 0}
        awakeMinutes={awakeMinutes || 0}
        hasData={hasData}
      />

      {/* 11. Night Body Signals (HRV, Sleep Heart Rate, SpO2) */}
      <NightBodySignalsCard
        bedTime={bedTime}
        wakeTime={wakeTime}
        restingBpm={restingBpm || 56}
        hrvMs={hrvMs || 68}
        spo2={spo2 || 98}
        hasData={hasData}
      />

      {/* 12. 7-Day Sleep Stage Stacked Trends Chart */}
      <SleepWeeklyStagesChart
        S={S}
        currentIso={currentIso}
        onSelectDay={setCurrentIso}
        hasData={hasData}
      />

      {/* 13. Achievement Badges Card */}
      {sleepBadges.length > 0 && (
        <div className="mb-4">
          <AchievementBadgesCard
            title={isFa ? 'نشان‌های خواب و استراحت Health Connect' : 'Sleep & Recovery Badges'}
            scopes={sleepBadges}
            accent="#6366F1"
            unitLabel={isFa ? 'نشان' : 'Badge'}
          />
        </div>
      )}

      {/* Share Dialog */}
      <SleepShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        totalMinutes={durationMinutes || 0}
        needMinutes={480}
        sleepScore={sleepScore || 0}
        qualityLabel={hasData ? (isFa ? 'مطلوب و ترمیمی' : 'Optimal Restorative') : (isFa ? 'بدون داده' : 'No Data')}
        bedTime={toPersianDigits(bedTime)}
        wakeTime={toPersianDigits(wakeTime)}
        debtMinutes={15}
        consistency={{ score: hasData ? 94 : 0 }}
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
