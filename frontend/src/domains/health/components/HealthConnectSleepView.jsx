import React, { useState, useMemo, useEffect } from 'react'
import { healthWeekDates } from '../lib/health-week.js'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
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
import { calculateSleepScore } from '../model/health-telemetry-adapter.js'
import HealthConnectReadings from './HealthConnectReadings.jsx'
import { fetchHealthDetailRecords } from '../platform/health-detail-data.js'
import {
  getProviderStatus,
  loadHealthConfig,
  HEALTH_PROVIDERS,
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
  const { state: routeState } = useLocation()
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

  const effectiveMode = !MOBILE && isDevAdmin ? devMode : 'live'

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
      fetchHealthDetailRecords({ date: currentIso, type: 'sleep', limit: 70, historyDays: 7, historyThrough: isFa ? healthWeekDates(currentIso)[6] : undefined, force: reloadCounter > 0 }).catch(() => null),
    ]).then(([st, cfg, recs]) => {
      if (!mounted) return
      setProviderStatus(st || { status: 'unsupported', granted: false })
      setHealthConfig(cfg || { on: false, written: {}, at: 0 })
      setRecordsData(recs?.ok ? recs : null)
      if (!recs?.ok) setFetchError(true)
    }).catch(() => {
      if (mounted) setFetchError(true)
    }).finally(() => {
      if (mounted) setLoading(false)
    })
    return () => { mounted = false }
  }, [currentIso, reloadCounter, isFa])

  // 2. Health Connect Manual Sync
  const handleManualSync = () => setReloadCounter(count => count + 1)

  // 3. Open Health Connect Permission Settings Modal
  const handleOpenSettings = () => {
    openSheet(close => (
      <HealthConnectModalSheet
        close={close}
        onConfigChanged={() => {
          setReloadCounter(count => count + 1)
        }}
      />
    ))
  }

  // 4. Derive live telemetry or fallback estimates
  const isConnected = providerStatus?.provider === HEALTH_PROVIDERS.HEALTH_CONNECT && providerStatus.status === 'available' && (providerStatus.readGranted ?? providerStatus.granted) && healthConfig?.on
  const providerName = 'Health Connect'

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

    // Health Connect records
    const rec = recordsData?.records?.[0]
    const hasData = rec?.durationMinutes != null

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
        restingBpm: null,
        hrvMs: null,
        spo2: null,
        stages: null,
      }
    }

    const duration = rec.durationMinutes || rec.sleepMinutes || 0
    return {
      hasData: true,
      durationMinutes: duration,
      sleepScore: rec.score ?? rec.sleepScore ?? (rec.deepMinutes != null && rec.remMinutes != null ? calculateSleepScore(duration, rec.deepMinutes, rec.remMinutes) : null),
      sleepEfficiency: rec.efficiency || rec.sleepEfficiency || null,
      deepMinutes: rec.deepMinutes ?? rec.deepSleepMinutes ?? null,
      remMinutes: rec.remMinutes ?? rec.remSleepMinutes ?? null,
      lightMinutes: rec.lightMinutes ?? rec.lightSleepMinutes ?? null,
      awakeMinutes: rec.awakeMinutes ?? null,
      bedTime: rec.bedTime || '--:--',
      wakeTime: rec.wakeTime || '--:--',
      restingBpm: rec.restingBpm ?? null,
      hrvMs: rec.hrvMs ?? null,
      spo2: rec.spo2 ?? null,
      sleepBpm: rec.sleepBpm ?? null,
      respiratoryRate: rec.respiratoryRate ?? null,
      stages: rec.stages || null,
    }
  }, [effectiveMode, recordsData, currentIso])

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
    sleepBpm,
    respiratoryRate,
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
      {!MOBILE && isDevAdmin && (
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
                {isFa ? 'خطا در خواندن داده از Health Connect' : 'Failed to read from Health Connect'}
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
      {hasData && <SleepDurationClockCard
        bedTime={bedTime}
        wakeTime={wakeTime}
        durationMinutes={durationMinutes ?? 0}
        score={sleepScore}
        efficiency={sleepEfficiency}
        onOpenLog={handleManualSync}
      />}

      {/* 7. 4-Track Polysomnography Hypnogram Timeline */}
      <SleepStagesTimelineChart
        bedTime={bedTime}
        wakeTime={wakeTime}
        rawStages={effectiveMode === 'sample' ? null : stages ?? []}
        totalDurationMinutes={durationMinutes ?? 0}
        deepMinutes={deepMinutes}
        remMinutes={remMinutes}
        lightMinutes={lightMinutes}
        awakeMinutes={awakeMinutes}
        hasData={hasData && (effectiveMode === 'sample' || Boolean(stages?.some(stage => ['deep', 'light', 'rem', 'awake'].includes(stage.stage))))}
      />

      {/* 10. 6 Core Polysomnography Sleep Hub Metrics */}
      <SleepMetricGrid
        durationMinutes={durationMinutes ?? 0}
        targetMinutes={480}
        efficiency={sleepEfficiency || 0}
        deepMinutes={deepMinutes}
        remMinutes={remMinutes}
        lightMinutes={lightMinutes}
        awakeMinutes={awakeMinutes}
        hasData={hasData}
        onSelectMetric={metric => nav(`/sleep/metric/${metric}`, { state: { healthDate: currentIso } })}
      />

      {/* 11. Night Body Signals (HRV, Sleep Heart Rate, SpO2) */}
      {effectiveMode === 'sample' && <NightBodySignalsCard
        bedTime={bedTime}
        wakeTime={wakeTime}
        restingBpm={restingBpm || 56}
        hrvMs={hrvMs || 68}
        spo2={spo2 || 98}
        hasData={hasData}
      />}

      {effectiveMode === 'live' && hasData && (restingBpm != null || hrvMs != null || spo2 != null || sleepBpm != null || respiratoryRate != null) && (
        <section className="card space-y-2 p-4">
          <h3 className="font-semibold">{isFa ? 'اندازه‌گیری‌ها در زمان خواب' : 'Readings during sleep'}</h3>
          <dl className="space-y-1">
            {restingBpm != null && <div className="flex justify-between"><dt>{isFa ? 'ضربان استراحت' : 'Resting heart rate'}</dt><dd>{restingBpm} bpm</dd></div>}
            {sleepBpm != null && <div className="flex justify-between"><dt>{isFa ? 'آخرین نبض ثبت‌شده در خواب' : 'Latest pulse during sleep'}</dt><dd>{sleepBpm} bpm</dd></div>}
            {respiratoryRate != null && <div className="flex justify-between"><dt>{isFa ? 'آخرین نرخ تنفس ثبت‌شده در خواب' : 'Latest respiratory rate during sleep'}</dt><dd>{respiratoryRate} {isFa ? 'نفس در دقیقه' : 'breaths/min'}</dd></div>}
            {hrvMs != null && <div className="flex justify-between"><dt>HRV</dt><dd>{hrvMs} ms</dd></div>}
            {spo2 != null && <div className="flex justify-between"><dt>SpO₂</dt><dd>{spo2}%</dd></div>}
          </dl>
        </section>
      )}

      {effectiveMode === 'live' && (
        <HealthConnectReadings key={currentIso} isFa={isFa} title={isFa ? 'بازه‌های ثبت‌شدهٔ خواب' : 'Recorded sleep sessions'}
          records={recordsData?.records[0]?.sessions}
          fields={ [['durationMinutes', 'مدت خواب', 'Asleep', isFa ? 'دقیقه' : 'min']] } />
      )}

      {/* 12. 7-Day Sleep Stage Stacked Trends Chart */}
      <SleepWeeklyStagesChart
        S={S}
        currentIso={currentIso}
        onSelectDay={setCurrentIso}
        history={effectiveMode === 'sample' ? null : recordsData?.history ?? {}}
        hasData={effectiveMode === 'sample' || Object.keys(recordsData?.history ?? {}).length > 0}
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
        debtMinutes={effectiveMode === 'sample' ? 15 : 0}
        consistency={{ score: effectiveMode === 'sample' ? 94 : 0 }}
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
