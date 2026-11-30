import { useState, useMemo, useEffect } from 'react'
import { healthWeekDates } from '../lib/health-week.js'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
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
import { recordTime } from '../model/provider-records.js'
import { BiometricTimelineChart } from '@shared/ui/charts/index.js'
import HealthConnectReadings from './HealthConnectReadings.jsx'
import { fetchHealthDetailRecords } from '../platform/health-detail-data.js'
import { HEALTH_SAMPLE_OXYGEN_DETAIL } from '../lib/health-dev-samples.js'
import { getSampleClockWindow } from '../lib/sample-clock-window.js'

export default function BloodOxygenDetailView() {
  const nav = useNavigate()
  const { state: routeState } = useLocation()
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

  const effectiveMode = !MOBILE && isDevAdmin ? devMode : 'live'

  const [currentIso, setCurrentIso] = useState(() => routeState?.healthDate || todayISO())
  const [showShareModal, setShowShareModal] = useState(false)
  const [showInfoModal, setShowInfoModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const [reloadCounter, setReloadCounter] = useState(0)

  const [recordsData, setRecordsData] = useState(null)

  // Fetch telemetry records whenever selected date or reload changes
  useEffect(() => {
    let mounted = true
    setLoading(true)
    setFetchError(false)
    setRecordsData(null)


    Promise.all([
      fetchHealthDetailRecords({ date: currentIso, type: 'blood_oxygen', historyDays: 30, historyThrough: isFa ? healthWeekDates(currentIso)[6] : undefined, force: reloadCounter > 0 }).catch(() => null),
    ])
      .then(([recsRes]) => {
        if (!mounted) return
        if (!recsRes?.ok) {
          setFetchError(true)
          return
        }
        setRecordsData(recsRes?.ok ? recsRes : null)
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
  }, [currentIso, reloadCounter, isFa])

  const retryFetch = () => setReloadCounter(c => c + 1)

  // Resolve telemetry data across multi-states (sample, empty, Health Connect)
  const oxygenData = useMemo(() => {
    if (effectiveMode === 'sample') {
      const sample = resolveOxygenData({
        telemetry: {
          bloodOxygen: {
            hasData: true,
            spo2: HEALTH_SAMPLE_OXYGEN_DETAIL.spo2,
            minNightSpo2: HEALTH_SAMPLE_OXYGEN_DETAIL.minNightSpo2
          }
        },
        currentIso,
        clockWindow: getSampleClockWindow()
      })
      return {
        ...sample,
        hasData: true,
        spo2: HEALTH_SAMPLE_OXYGEN_DETAIL.spo2,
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

    // Health Connect records
    const records = recordsData?.records || []
    const dailySeries = records.map(record => {
      const measurement = new Date(recordTime(record))
      if (!Number.isFinite(measurement.getTime())) return null
      const hour = measurement.getHours() + measurement.getMinutes() / 60
      const time = measurement.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      return { value: Number(record.percentage ?? record.spo2 ?? record.value), time, hour }
    }).filter(point => point && Number.isFinite(point.value) && point.value > 0 && point.value <= 100)
      .sort((a, b) => a.hour - b.hour)
    const validSpo2s = dailySeries.map(point => point.value)
    const hasRecords = validSpo2s.length > 0
    const hasData = hasRecords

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

    const cur = validSpo2s.at(-1)

    return {
      hasData: true,
      spo2: cur,
      dailySeries,
      minToday: hasRecords ? Math.min(...validSpo2s) : null,
      maxToday: hasRecords ? Math.max(...validSpo2s) : null,
      avgToday: hasRecords ? Math.round(validSpo2s.reduce((a, b) => a + b, 0) / validSpo2s.length) : null,
      durationUnder90Minutes: null,
      dropsCount: null,
      dropsEvents: [],
    }
  }, [effectiveMode, recordsData, currentIso])

  const oxygenChartDomain = useMemo(() => {
    const latestHour = oxygenData.dailySeries.at(-1)?.hour ?? 0
    // Past dates cover a full day; today's axis ends at the most recent actual reading.
    const end = currentIso === todayISO()
      ? Math.max(1, Math.min(24, Math.ceil(latestHour)))
      : 24
    return { start: 0, end }
  }, [oxygenData.dailySeries, currentIso])

  const oxygenChartTicks = useMemo(() => {
    const { end } = oxygenChartDomain
    const step = end <= 6 ? 1 : end <= 12 ? 2 : 4
    const hours = []
    for (let hour = 0; hour < end; hour += step) hours.push(hour)
    if (hours.at(-1) !== end) hours.push(end)
    return hours.map(hour => ({
      hour,
      label: new Date(2000, 0, 1, Math.floor(hour), Math.round((hour % 1) * 60))
        .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }))
  }, [oxygenChartDomain])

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
        {!MOBILE && isDevAdmin && (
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
                  {isFa ? 'خطا در خواندن داده از Health Connect' : 'Failed to read from Health Connect'}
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
          {effectiveMode === 'sample' ? <OxygenTodayCard
            dailySeries={oxygenData.dailySeries}
            currentSpo2={oxygenData.spo2}
            clockWindow={oxygenData.clockWindow}
            hasData={oxygenData.hasData}
          /> : (
            <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface-1)] p-4">
              <h3 className="mb-3 font-semibold">{isFa ? 'اندازه‌گیری‌های اکسیژن خون' : 'Blood oxygen readings'}</h3>
              <p className="text-2xl font-bold">{oxygenData.spo2 == null ? '—' : `${oxygenData.spo2}%`}</p>
              {oxygenData.dailySeries.length > 0 && <BiometricTimelineChart
                data={oxygenData.dailySeries}
                xDomain={oxygenChartDomain}
                xTicks={oxygenChartTicks}
                minVal={Math.min(85, oxygenData.minToday)}
                maxVal={100}
                showDots
                scrollable={true}
                minWidth={580}
                initialScroll="end"
                lineColor="#0891b2"
                unit="%"
                height={155}
              />}
            </section>
          )}

          {effectiveMode === 'live' && (
            <HealthConnectReadings key={currentIso} isFa={isFa} records={recordsData?.records.filter(record => record.percentage > 0 && record.percentage <= 100)}
              fields={ [['percentage', '', '', '%']] } />
          )}

          {/* Multi-Period Variation Trend Card */}
          <OxygenVariationCard
            backendSummaries={recordsData?.summaries || null}
            selectedDate={currentIso}
            sample={effectiveMode === 'sample'}
            hasData={effectiveMode === 'sample' || Boolean(recordsData?.summaries?.length)}
          />

          {/* Desaturation Drops (<90%) Card */}
          {effectiveMode === 'sample' && <OxygenDropsCard
            drops={oxygenData.dropsEvents}
            totalMinutes={oxygenData.durationUnder90Minutes}
            nightsCount={oxygenData.dropsCount}
            hasData={oxygenData.hasData}
          />}
        </div>

      {/* 7. Modals */}
      <OxygenShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        spo2={oxygenData.spo2}
        minNightSpo2={oxygenData.minNightSpo2 ?? null}
        avgToday={oxygenData.avgToday}
        durationUnder90={oxygenData.durationUnder90Minutes}
        dropsCount={oxygenData.dropsCount}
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
