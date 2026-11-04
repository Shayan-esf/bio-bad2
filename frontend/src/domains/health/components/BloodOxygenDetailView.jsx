import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import DateStrip from '@shared/ui/DateStrip.jsx'
import HealthDevModeBar from './HealthDevModeBar.jsx'
import {
  OxygenMiniMetricsRow,
  OxygenTodayCard,
  OxygenVariationCard,
  OxygenDropsCard,
  OxygenShareModal,
  OxygenInfoModal
} from '../features/oxygen-details/index.js'
import { resolveOxygenData, MOCK_OXYGEN_DROPS } from '../lib/oxygen/oxygen-helper.js'
import { fetchHealthLatest, fetchHealthRecords, fetchHealthSummary } from '../platform/health-api.js'
import { HEALTH_SAMPLE_OXYGEN_DETAIL } from '../lib/health-dev-samples.js'
import { getSampleClockWindow } from '../lib/sample-clock-window.js'

export default function BloodOxygenDetailView() {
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

  const [backendData, setBackendData] = useState(null)
  const [recordsData, setRecordsData] = useState(null)
  const [summariesData, setSummariesData] = useState(null)
  const [dropsData, setDropsData] = useState(null)
  const [liveSpo2, setLiveSpo2] = useState(null)

  // Fetch telemetry records whenever selected date or reload changes
  useEffect(() => {
    let mounted = true
    setLoading(true)
    setFetchError(false)

    const dayStart = new Date(`${currentIso}T00:00:00`).getTime()
    const dayEnd = new Date(`${currentIso}T23:59:59.999`).getTime()
    const thirtyDaysAgo = dayEnd - 30 * 24 * 60 * 60 * 1000

    Promise.all([
      fetchHealthLatest().catch(() => null),
      fetchHealthRecords({ type: 'blood_oxygen', fromTime: dayStart, toTime: dayEnd, limit: 300 }).catch(() => null),
      fetchHealthSummary({ limit: 30 }).catch(() => null),
      fetchHealthRecords({ type: 'blood_oxygen_drops', fromTime: thirtyDaysAgo, toTime: dayEnd, limit: 500 }).catch(() => null)
    ])
      .then(([latestRes, recsRes, summaryRes, dropsRes]) => {
        if (!mounted) return
        if (!latestRes && !recsRes && !summaryRes && !dropsRes) {
          setFetchError(true)
          return
        }
        if (latestRes?.ok) setBackendData(latestRes)
        if (recsRes?.ok) setRecordsData(recsRes)
        if (summaryRes?.ok) setSummariesData(summaryRes)
        if (dropsRes?.ok) setDropsData(dropsRes)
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

  // Resolve telemetry data across multi-states (sample, empty, live server)
  const oxygenData = useMemo(() => {
    if (effectiveMode === 'sample') {
      const sample = resolveOxygenData({
        telemetry: {
          bloodOxygen: {
            hasData: true,
            spo2: liveSpo2 ?? HEALTH_SAMPLE_OXYGEN_DETAIL.spo2,
            minNightSpo2: HEALTH_SAMPLE_OXYGEN_DETAIL.minNightSpo2
          }
        },
        currentIso,
        clockWindow: getSampleClockWindow()
      })
      return {
        ...sample,
        hasData: true,
        spo2: liveSpo2 ?? HEALTH_SAMPLE_OXYGEN_DETAIL.spo2,
        minToday: HEALTH_SAMPLE_OXYGEN_DETAIL.minToday,
        maxToday: HEALTH_SAMPLE_OXYGEN_DETAIL.maxToday,
        avgToday: HEALTH_SAMPLE_OXYGEN_DETAIL.avgToday,
        durationUnder90Minutes: HEALTH_SAMPLE_OXYGEN_DETAIL.durationUnder90Minutes,
        dropsCount: HEALTH_SAMPLE_OXYGEN_DETAIL.dropsCount,
      }
    }

    if (effectiveMode === 'empty') {
      return {
        hasData: false,
        spo2: liveSpo2 ?? null,
        minToday: null,
        maxToday: null,
        avgToday: null,
        durationUnder90Minutes: null,
        dropsCount: null,
        dailySeries: [],
        dropsEvents: [],
      }
    }

    // Direct Live Server Data
    const isToday = currentIso === todayISO()
    const records = recordsData?.records || []
    const validSpo2s = records.map(r => Number(r.percentage || r.spo2 || r.value)).filter(v => !isNaN(v) && v > 0)
    const hasRecords = validSpo2s.length > 0
    const hasLatest = isToday && backendData?.latestVitals?.oxygenSaturation != null
    const hasData = hasRecords || hasLatest || (isToday && liveSpo2 != null)

    if (!hasData) {
      return {
        hasData: false,
        spo2: null,
        minToday: null,
        maxToday: null,
        avgToday: null,
        durationUnder90Minutes: null,
        dropsCount: null,
        dailySeries: [],
        dropsEvents: [],
      }
    }

    const cur = liveSpo2 != null
      ? liveSpo2
      : hasRecords
      ? validSpo2s[validSpo2s.length - 1]
      : Number(backendData.latestVitals.oxygenSaturation)

    const rawData = resolveOxygenData({
      telemetry: {
        bloodOxygen: {
          hasData: true,
          spo2: cur,
          minNightSpo2: 94
        }
      },
      currentIso
    })

    if (hasRecords) {
      rawData.minToday = Math.min(...validSpo2s)
      rawData.maxToday = Math.max(...validSpo2s)
      rawData.avgToday = Math.round(validSpo2s.reduce((a, b) => a + b, 0) / validSpo2s.length)
      const lowCount = validSpo2s.filter(v => v < 90).length
      rawData.durationUnder90Minutes = lowCount * 15
      rawData.dropsCount = lowCount > 0 ? Math.ceil(lowCount / 2) : 0
    }

    return {
      ...rawData,
      hasData: true,
      spo2: cur,
    }
  }, [effectiveMode, backendData, recordsData, currentIso, liveSpo2])

  const handleRateMeasured = (newRate) => {
    setLiveSpo2(newRate)
    toast(
      isFa
        ? `سنجش جدید ثبت شد: ${newRate}٪ اشباع اکسیژن`
        : `New reading recorded: ${newRate}% SpO2`
    )
  }

  return (
    <div className="narrow pb-24 select-none text-start relative min-h-screen">
      {/* 1. Ambient Background Glow Gradient (matching Flutter's _OxygenCloudBackground) */}
      <div
        className="pointer-events-none absolute -top-12 -inset-x-8 h-72 opacity-35 dark:opacity-20 blur-3xl -z-10"
        style={{
          background: 'radial-gradient(circle at 50% 15%, rgba(65, 176, 241, 0.4), rgba(6, 182, 212, 0.15), transparent 70%)'
        }}
      />

      {/* 2. Page Header */}
        <PageHeader
          title={isFa ? 'اکسیژن خون' : 'Blood Oxygen'}
          subtitle={
            isFa
              ? 'پایش تهویه ریوی و اشباع مویرگی'
              : 'Capillary oxygen saturation & nocturnal ventilation'
          }
          onBack={() => nav('/health')}
          actions={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowInfoModal(true)}
                className="w-9 h-9 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 text-[#0A090A] dark:text-white flex items-center justify-center transition-all border border-slate-200/60 dark:border-white/10 active:scale-95 cursor-pointer shadow-xs"
                title={isFa ? 'راهنمای بالینی SpO2' : 'SpO2 Clinical Guide'}
              >
                <Icon name="info" size={16} />
              </button>
              <button
                type="button"
                onClick={() => setShowShareModal(true)}
                className="w-9 h-9 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 text-[#0A090A] dark:text-white flex items-center justify-center transition-all border border-slate-200/60 dark:border-white/10 active:scale-95 cursor-pointer shadow-xs"
                title={isFa ? 'اشتراک‌گذاری گزارش' : 'Share Report'}
              >
                <Icon name="share" size={16} />
              </button>
            </div>
          }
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
                  {isFa ? 'خطا در ارتباط با سرور اکسیژن' : 'Failed to connect to oxygen server'}
                </div>
                <div className="text-[10.5px] text-[var(--label-2)] mt-0.5 truncate">
                  {isFa ? 'امکان بارگذاری سوابق اشباع اکسیژن میسر نشد' : 'Could not retrieve SpO2 telemetry records'}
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

        {/* 5. Date Navigation Strip */}
        <div className="mb-4 relative">
          <DateStrip
            selectedIso={currentIso}
            onSelectIso={setCurrentIso}
            S={S}
            tone="cyan"
            icon="drop"
            title={isFa ? 'تقویم پایش اکسیژن' : 'Oxygen Calendar'}
          />
          {loading && (
            <div className="absolute -bottom-1 inset-x-3 h-0.5 bg-cyan-500/20 rounded-full overflow-hidden">
              <div className="h-full bg-cyan-500 rounded-full animate-pulse w-full" />
            </div>
          )}
        </div>

        {/* 6. Modular Health Cards Stack */}
        <div className="space-y-4">
          {/* Mini 3-Metric Row */}
          <OxygenMiniMetricsRow
            durationUnder90={oxygenData.durationUnder90Minutes}
            dropsCount={oxygenData.dropsCount}
            minToday={oxygenData.minToday}
          />

          {/* Today Timeline Trend Card */}
          <OxygenTodayCard
            dailySeries={oxygenData.dailySeries}
            currentSpo2={oxygenData.spo2}
            clockWindow={oxygenData.clockWindow}
            hasData={oxygenData.hasData}
          />

          {/* Multi-Period Variation Trend Card */}
          <OxygenVariationCard
            backendSummaries={summariesData?.summaries || null}
            hasData={oxygenData.hasData}
          />

          {/* Desaturation Drops (<90%) Card */}
          <OxygenDropsCard
            drops={dropsData?.drops && dropsData.drops.length > 0 ? dropsData.drops : (oxygenData.dropsEvents || [])}
            totalMinutes={dropsData?.stats?.durationUnder90Minutes ?? summariesData?.stats?.totalDurationUnder90Minutes ?? (oxygenData.hasData ? oxygenData.durationUnder90Minutes : null)}
            nightsCount={dropsData?.stats?.dropsNightsCount ?? summariesData?.stats?.dropsNightsCount ?? (oxygenData.hasData ? oxygenData.dropsCount : null)}
            hasData={oxygenData.hasData}
          />
        </div>

      {/* 7. Modals */}
      <OxygenShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        spo2={oxygenData.spo2 || 98}
        minNightSpo2={oxygenData.minNightSpo2 || oxygenData.minToday || 94}
        avgToday={oxygenData.avgToday || 98}
        durationUnder90={oxygenData.durationUnder90Minutes || 0}
        dropsCount={oxygenData.dropsCount || 0}
        onCopySuccess={() =>
          toast(isFa ? 'گزارش اکسیژن در حافظه کپی شد' : 'Oxygen report copied to clipboard')
        }
      />

      <OxygenInfoModal
        isOpen={showInfoModal}
        onClose={() => setShowInfoModal(false)}
      />
    </div>
  )
}
