import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import DateStrip from '@shared/ui/DateStrip.jsx'
import Icon from '@shared/ui/Icon.jsx'
import HealthDevModeBar from './HealthDevModeBar.jsx'
import {
  HeartMiniMetricsRow,
  HeartBreathingAssistantCard,
  HeartRateTimelineCard,
  HrvTrendCard,
  RestingHeartRateCard,
  HeartEducationalCard,
  HeartShareModal,
  HeartInfoModal,
} from '../features/heart-details/index.js'
import { fetchHealthLatest, fetchHealthRecords } from '../platform/health-api.js'
import { HEALTH_SAMPLE_HEART_DETAIL } from '../lib/health-dev-samples.js'
import { getSampleClockWindow } from '../lib/sample-clock-window.js'

export default function HeartRateDetailsView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const toast = useUI(s => s.toast)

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
  const [showShareModal, setShowShareModal] = useState(false)
  const [showInfoModal, setShowInfoModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const [reloadCounter, setReloadCounter] = useState(0)

  // Telemetry backend responses
  const [latestData, setLatestData] = useState(null)
  const [hrData, setHrData] = useState(null)
  const [rhrData, setRhrData] = useState(null)
  const [hrvData, setHrvData] = useState(null)
  const [liveBpm, setLiveBpm] = useState(null)

  // Fetch telemetry whenever selected date or component mounts
  useEffect(() => {
    let mounted = true
    setLoading(true)
    setFetchError(false)

    const dayStart = new Date(`${currentIso}T00:00:00`).getTime()
    const dayEnd = new Date(`${currentIso}T23:59:59.999`).getTime()

    Promise.all([
      fetchHealthLatest().catch(() => null),
      fetchHealthRecords({ type: 'heart_rate', fromTime: dayStart, toTime: dayEnd, limit: 300 }).catch(() => null),
      fetchHealthRecords({ type: 'resting_heart_rate', limit: 30 }).catch(() => null),
      fetchHealthRecords({ type: 'hrv', limit: 30 }).catch(() => null),
    ])
      .then(([latestRes, hrRes, rhrRes, hrvRes]) => {
        if (!mounted) return
        if (!latestRes && !hrRes && !rhrRes && !hrvRes) {
          setFetchError(true)
          return
        }
        if (latestRes?.ok) setLatestData(latestRes)
        if (hrRes?.ok) setHrData(hrRes)
        if (rhrRes?.ok) setRhrData(rhrRes)
        if (hrvRes?.ok) setHrvData(hrvRes)
      })
      .catch(() => {
        if (mounted) setFetchError(true)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [currentIso, reloadCounter])

  const retryFetch = () => setReloadCounter(c => c + 1)

  // Multi-state Biometrics Resolution (Sample, Empty, Live Server)
  const biometrics = useMemo(() => {
    if (effectiveMode === 'sample') {
      return {
        hasData: true,
        restingBpm: HEALTH_SAMPLE_HEART_DETAIL.restingBpm,
        baselineHrv: HEALTH_SAMPLE_HEART_DETAIL.baselineHrv,
        hrvMs: HEALTH_SAMPLE_HEART_DETAIL.hrvMs,
        minBpm: HEALTH_SAMPLE_HEART_DETAIL.minBpm,
        maxBpm: HEALTH_SAMPLE_HEART_DETAIL.maxBpm,
        avgBpm: HEALTH_SAMPLE_HEART_DETAIL.avgBpm,
        currentBpm: liveBpm ?? HEALTH_SAMPLE_HEART_DETAIL.currentBpm,
        telemetrySamples: HEALTH_SAMPLE_HEART_DETAIL.telemetrySamples,
        rhrRecords: HEALTH_SAMPLE_HEART_DETAIL.rhrRecords,
        hrvRecords: HEALTH_SAMPLE_HEART_DETAIL.hrvRecords,
        clockWindow: getSampleClockWindow(),
      }
    }

    if (effectiveMode === 'empty') {
      return {
        hasData: false,
        restingBpm: null,
        baselineHrv: null,
        hrvMs: null,
        minBpm: null,
        maxBpm: null,
        avgBpm: null,
        currentBpm: liveBpm ?? null,
        telemetrySamples: [],
        rhrRecords: [],
        hrvRecords: [],
      }
    }

    // Direct Live Server Data
    const isToday = currentIso === todayISO()
    const records = hrData?.records || []
    const validBpms = records.map(r => Number(r.bpm)).filter(b => !isNaN(b) && b > 0)
    const hasRecords = validBpms.length > 0
    const hasLatestVitals = isToday && (latestData?.latestHeartRate?.bpm != null || latestData?.latestVitals?.heartRate != null)
    const hasData = hasRecords || hasLatestVitals || (isToday && liveBpm != null)

    let cur = null
    if (isToday && liveBpm != null) {
      cur = liveBpm
    } else if (validBpms.length > 0) {
      cur = validBpms[validBpms.length - 1]
    } else if (isToday && latestData?.latestHeartRate?.bpm != null) {
      cur = Math.round(Number(latestData.latestHeartRate.bpm))
    } else if (isToday && latestData?.latestVitals?.heartRate != null) {
      cur = Math.round(Number(latestData.latestVitals.heartRate))
    }

    const minBpm = hasRecords ? (hrData?.stats?.minBpm ?? Math.min(...validBpms)) : null
    const maxBpm = hasRecords ? (hrData?.stats?.maxBpm ?? Math.max(...validBpms)) : null
    const avgBpm = hasRecords
      ? (hrData?.stats?.avgBpm ?? Math.round(validBpms.reduce((a, b) => a + b, 0) / validBpms.length))
      : (isToday ? cur : null)

    const restingBpm = rhrData?.stats?.latestRestingHeartRate != null && isToday
      ? Math.round(rhrData.stats.latestRestingHeartRate)
      : (isToday && latestData?.latestVitals?.restingHeartRate != null ? Math.round(Number(latestData.latestVitals.restingHeartRate)) : null)

    const baselineHrv = hrvData?.stats?.baselineHrvRmssd != null
      ? Math.round(hrvData.stats.baselineHrvRmssd)
      : (latestData?.latestVitals?.hrvRmssd != null ? Math.round(Number(latestData.latestVitals.hrvRmssd)) : null)

    const hrvMs = hasRecords
      ? (hrvData?.stats?.latestHrvRmssd != null ? Math.round(hrvData.stats.latestHrvRmssd) : null)
      : (isToday && latestData?.latestVitals?.hrvRmssd != null ? Math.round(Number(latestData.latestVitals.hrvRmssd)) : null)

    let computedSamples = null
    if (records.length >= 4) {
      const buckets = {}
      for (const r of records) {
        const t = Number(r.t || r.timestamp || 0)
        const date = new Date(t)
        const hourVal = date.getHours() + date.getMinutes() / 60
        const hourSlot = Math.floor(hourVal)
        if (!buckets[hourSlot]) {
          buckets[hourSlot] = { hour: hourVal, bpms: [] }
        }
        buckets[hourSlot].bpms.push(Number(r.bpm))
      }
      computedSamples = Object.values(buckets).map(b => {
        const min = Math.min(...b.bpms)
        const max = Math.max(...b.bpms)
        const avg = Math.round(b.bpms.reduce((sum, v) => sum + v, 0) / b.bpms.length)
        return {
          hour: b.hour,
          minBpm: min,
          maxBpm: max,
          averageBpm: avg,
        }
      })
    }

    return {
      hasData,
      restingBpm,
      baselineHrv,
      hrvMs,
      minBpm,
      maxBpm,
      avgBpm,
      currentBpm: cur,
      telemetrySamples: computedSamples,
      rhrRecords: rhrData?.records || [],
      hrvRecords: hrvData?.records || [],
    }
  }, [effectiveMode, hrData, latestData, rhrData, hrvData, liveBpm])

  const {
    hasData,
    restingBpm,
    baselineHrv,
    hrvMs,
    minBpm,
    maxBpm,
    avgBpm,
    currentBpm,
    telemetrySamples,
    rhrRecords,
    hrvRecords,
  } = biometrics

  return (
    <div className="narrow pb-24 select-none text-start relative min-h-screen">
      {/* 1. Subtle glowing mountain/radial backdrop at top (Delband reverse engineered) */}
      <div
        className="pointer-events-none absolute -top-16 inset-x-0 h-72 opacity-35 dark:opacity-20 bg-gradient-to-b from-rose-500/30 via-purple-500/15 to-transparent blur-2xl -z-10"
        aria-hidden="true"
      />

      {/* 2. Page Header with Back, Share, and Info */}
      <PageHeader
        title={isFa ? 'ضربان قلب و HRV' : 'Heart Rate & HRV'}
        subtitle={
          isFa
            ? 'پایش ۲۴ ساعته نبض، تغییرپذیری ضربان و ریکاوری سیستم عصبی'
            : '24-hour cardiac telemetry & autonomic recovery'
        }
        icon="heart"
        iconColor="rose"
        iconSize="lg"
        onBack={() => nav(-1)}
        onShare={() => setShowShareModal(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری خلاصه قلبی' : 'Share cardio summary'}
        onInfo={() => setShowInfoModal(true)}
        infoTitle={isFa ? 'راهنمای علمی شاخص‌های قلبی' : 'Cardio science guide'}
      />

      {/* 3. Dev Mode Controller (Visible on localhost & admin) */}
      {isDevAdmin && (
        <HealthDevModeBar
          mode={devMode}
          onModeChange={handleDevModeChange}
        />
      )}

      {/* 4. Error State Banner */}
      {fetchError && effectiveMode === 'live' && (
        <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-start flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <Icon name="alert" className="text-rose-600 dark:text-rose-400 shrink-0" size={18} />
            <div className="min-w-0">
              <div className="text-[12px] font-bold text-rose-700 dark:text-rose-300 truncate">
                {isFa ? 'خطا در ارتباط با سرور تله‌متری' : 'Failed to connect to telemetry server'}
              </div>
              <div className="text-[10.5px] text-[var(--label-2)] mt-0.5 truncate">
                {isFa ? 'امکان بارگذاری سوابق زیستی از سرور میسر نشد' : 'Could not retrieve biometric records'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={retryFetch}
            className="px-3 py-1 rounded-xl bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 transition-all cursor-pointer shadow-xs shrink-0"
          >
            {isFa ? 'تلاش مجدد' : 'Retry'}
          </button>
        </div>
      )}

      {/* 5. Persian Date Strip */}
      <div className="mb-4 relative">
        <DateStrip
          selectedIso={currentIso}
          onSelectIso={setCurrentIso}
          S={S}
          tone="rose"
          icon="heart"
        />
        {loading && (
          <div className="absolute -bottom-1 inset-x-3 h-0.5 bg-rose-500/20 rounded-full overflow-hidden">
            <div className="h-full bg-rose-500 rounded-full animate-pulse w-full" />
          </div>
        )}
      </div>

      {/* 6. Cards Stack */}
      <div className="space-y-4">
        {/* A. AI Heart & Autonomic Coach Banner */}
        <HeartBreathingAssistantCard
          avgBpm={avgBpm}
          restingBpm={restingBpm}
          hasData={hasData}
          onAssistantClick={() => nav('/assistant')}
        />

        {/* B. Mini Metrics Row (Max, Avg, Min) */}
        <HeartMiniMetricsRow
          maxBpm={maxBpm}
          avgBpm={avgBpm}
          minBpm={minBpm}
        />

        {/* D. Heart Rate Timeline & Zones Card (Delband-exact 296x181 geometry) */}
        <HeartRateTimelineCard
          currentBpm={currentBpm}
          restingBpm={restingBpm}
          telemetrySamples={telemetrySamples}
          clockWindow={biometrics.clockWindow}
          hasData={hasData}
          onInsightTap={() => nav('/assistant')}
        />

        {/* E. HRV Trend & CNS Balance Card (Delband-exact 296x181 geometry) */}
        <HrvTrendCard
          baselineMs={baselineHrv || 58}
          telemetryRecords={hrvRecords}
          hasData={hasData}
          onInsightTap={() => nav('/assistant')}
        />

        {/* F. Resting Heart Rate (RHR) Card (Delband-exact 296x181 geometry) */}
        <RestingHeartRateCard
          baselineBpm={restingBpm || 58}
          telemetryRecords={rhrRecords}
          hasData={hasData}
          onInsightTap={() => nav('/assistant')}
        />

        {/* G. Educational & Science Guide Card */}
        <HeartEducationalCard />
      </div>

      {/* 7. Modals */}
      <HeartShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        currentBpm={currentBpm}
        restingBpm={restingBpm}
        minBpm={minBpm}
        maxBpm={maxBpm}
        hrvMs={hrvMs}
        onCopySuccess={() =>
          toast(isFa ? 'گزارش قلبی در حافظه کپی شد' : 'Cardio report copied to clipboard')
        }
      />

      <HeartInfoModal
        isOpen={showInfoModal}
        onClose={() => setShowInfoModal(false)}
      />
    </div>
  )
}
