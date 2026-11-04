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
  TemperatureLiveMeasurementCard,
  TemperatureMiniMetricsRow,
  TemperatureAssistantCard,
  TemperatureTrendChartCard,
  TemperatureWeeklyChartCard,
  TemperatureEducationalCard,
  TemperatureShareModal,
  TemperatureInfoModal
} from '../features/temperature-details/index.js'
import { resolveTemperatureData } from '../lib/temperature/temperature-helper.js'
import { fetchHealthLatest, fetchHealthRecords } from '../platform/health-api.js'
import { HEALTH_SAMPLE_TEMPERATURE_DETAIL } from '../lib/health-dev-samples.js'
import { getSampleClockWindow } from '../lib/sample-clock-window.js'

export default function SkinTemperatureDetailsView() {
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
  const [liveDelta, setLiveDelta] = useState(null)

  // Fetch telemetry records whenever selected date or reload changes
  useEffect(() => {
    let mounted = true
    setLoading(true)
    setFetchError(false)

    const dayStart = new Date(`${currentIso}T00:00:00`).getTime()
    const dayEnd = new Date(`${currentIso}T23:59:59.999`).getTime()

    Promise.all([
      fetchHealthLatest({ timeout: 1500 }).catch(() => null),
      fetchHealthRecords({ type: 'skin_temperature', fromTime: dayStart, toTime: dayEnd, limit: 300, timeout: 1500 }).catch(() => null),
    ])
      .then(([latestRes, recsRes]) => {
        if (!mounted) return
        if (!latestRes && !recsRes) {
          setFetchError(true)
          return
        }
        if (latestRes?.ok) setBackendData(latestRes)
        if (recsRes?.ok) setRecordsData(recsRes)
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
  const temperatureData = useMemo(() => {
    if (effectiveMode === 'sample') {
      const sample = resolveTemperatureData({
        telemetry: {
          skinTemperature: {
            hasData: true,
            deltaCelsius: liveDelta ?? HEALTH_SAMPLE_TEMPERATURE_DETAIL.deltaCelsius,
            baselineCelsius: HEALTH_SAMPLE_TEMPERATURE_DETAIL.baselineCelsius
          }
        },
        currentIso,
        clockWindow: getSampleClockWindow()
      })
      return {
        ...sample,
        hasData: true,
        deltaCelsius: liveDelta ?? HEALTH_SAMPLE_TEMPERATURE_DETAIL.deltaCelsius,
        nightAvg: HEALTH_SAMPLE_TEMPERATURE_DETAIL.avgDelta + 0.18,
        dayAvg: HEALTH_SAMPLE_TEMPERATURE_DETAIL.avgDelta - 0.15,
        baselineDiff: HEALTH_SAMPLE_TEMPERATURE_DETAIL.avgDelta,
      }
    }

    if (effectiveMode === 'empty') {
      return {
        hasData: false,
        deltaCelsius: liveDelta ?? null,
        baselineDiff: null,
        nightAvg: null,
        dayAvg: null,
        dailySeries: [],
        status: { key: 'unknown', labelFa: 'ثبت نشده', labelEn: 'No Data' }
      }
    }

    // Direct Live Server Data
    const isToday = currentIso === todayISO()
    const records = recordsData?.records || []
    const validTemps = records.map(r => Number(r.deltaCelsius ?? r.temperatureDelta ?? r.value)).filter(v => !isNaN(v))
    const hasRecords = validTemps.length > 0
    const hasLatest = isToday && backendData?.latestVitals?.skinTemperature != null
    const hasData = hasRecords || hasLatest || (isToday && liveDelta != null)

    if (!hasData) {
      return {
        hasData: false,
        deltaCelsius: null,
        baselineDiff: null,
        nightAvg: null,
        dayAvg: null,
        dailySeries: [],
        status: { key: 'unknown', labelFa: 'ثبت نشده', labelEn: 'No Data' }
      }
    }

    const cur = liveDelta != null
      ? liveDelta
      : hasRecords
      ? validTemps[validTemps.length - 1]
      : Number(backendData.latestVitals.skinTemperature)

    const rawData = resolveTemperatureData({
      telemetry: {
        skinTemperature: {
          hasData: true,
          deltaCelsius: cur,
          baselineCelsius: 36.6
        }
      },
      currentIso
    })

    if (hasRecords) {
      const nightTemps = validTemps.slice(0, Math.floor(validTemps.length / 3))
      const dayTemps = validTemps.slice(Math.floor(validTemps.length / 3))
      if (nightTemps.length > 0) {
        rawData.nightAvg = Number((nightTemps.reduce((a, b) => a + b, 0) / nightTemps.length).toFixed(2))
      }
      if (dayTemps.length > 0) {
        rawData.dayAvg = Number((dayTemps.reduce((a, b) => a + b, 0) / dayTemps.length).toFixed(2))
      }
      rawData.baselineDiff = Number((validTemps.reduce((a, b) => a + b, 0) / validTemps.length).toFixed(2))
    }

    return {
      ...rawData,
      hasData: true,
      deltaCelsius: cur,
    }
  }, [effectiveMode, backendData, recordsData, currentIso, liveDelta])

  const handleDeltaMeasured = (newDelta) => {
    setLiveDelta(newDelta)
    toast(
      isFa
        ? `انحراف دمای جدید کالیبره شد: ${newDelta > 0 ? '+' : ''}${newDelta} °C`
        : `New calibrated deviation: ${newDelta > 0 ? '+' : ''}${newDelta} °C`
    )
  }

  return (
    <div className="narrow pb-24 select-none text-start relative min-h-screen">
      {/* 1. Ambient Background Glow Gradient (matching Flutter wallpaper) */}
      <div
        className="pointer-events-none absolute -top-12 -inset-x-8 h-72 opacity-25 dark:opacity-15 blur-xl -z-10"
        style={{
          background: 'radial-gradient(circle at 50% 15%, rgba(245, 158, 11, 0.3), rgba(251, 146, 60, 0.1), transparent 70%)'
        }}
      />

      {/* 2. Page Header */}
        <PageHeader
          title={isFa ? 'دمای پوست' : 'Skin Temperature'}
          subtitle={
            isFa
              ? 'پایش انحراف دمای مچ دست نسبت به خط پایه خواب'
              : 'Wrist skin temperature deviation from baseline'
          }
          onBack={() => nav('/health')}
          actions={
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowInfoModal(true)}
                className="w-9 h-9 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-900 dark:text-white flex items-center justify-center transition-all border border-slate-200/60 dark:border-white/10 active:scale-95 cursor-pointer shadow-xs"
                title={isFa ? 'راهنمای بالینی دمای پوست' : 'Skin Temp Clinical Guide'}
              >
                <Icon name="info" size={16} />
              </button>
              <button
                type="button"
                onClick={() => setShowShareModal(true)}
                className="w-9 h-9 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-900 dark:text-white flex items-center justify-center transition-all border border-slate-200/60 dark:border-white/10 active:scale-95 cursor-pointer shadow-xs"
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
                  {isFa ? 'خطا در ارتباط با سرور دمای پوست' : 'Failed to connect to skin temp server'}
                </div>
                <div className="text-[10.5px] text-[var(--label-2)] mt-0.5 truncate">
                  {isFa ? 'امکان بارگذاری سوابق زیستی دما میسر نشد' : 'Could not retrieve temperature telemetry records'}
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
            tone="amber"
            icon="thermometer"
            title={isFa ? 'تقویم پایش دما' : 'Temperature Calendar'}
          />
          {loading && (
            <div className="absolute -bottom-1 inset-x-3 h-0.5 bg-amber-500/20 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full animate-pulse w-full" />
            </div>
          )}
        </div>

        {/* 6. Modular Health Cards Stack */}
        <div className="space-y-4">
          {/* Assistant Card */}
          <TemperatureAssistantCard
            deltaCelsius={temperatureData.deltaCelsius}
            nightAvg={temperatureData.nightAvg}
            hasData={temperatureData.hasData}
          />

          {/* Live Calibration Card */}
          <TemperatureLiveMeasurementCard
            initialDelta={temperatureData.deltaCelsius != null ? temperatureData.deltaCelsius : 0.2}
            onDeltaMeasured={handleDeltaMeasured}
          />

          {/* Mini 3-Metric Row */}
          <TemperatureMiniMetricsRow
            baselineDiff={temperatureData.baselineDiff}
            nightAvg={temperatureData.nightAvg}
            dayAvg={temperatureData.dayAvg}
          />

          {/* Trend Chart Card */}
          <TemperatureTrendChartCard
            dailySeries={temperatureData.dailySeries}
            currentDelta={temperatureData.deltaCelsius != null ? temperatureData.deltaCelsius : 0.2}
            clockWindow={temperatureData.clockWindow}
            hasData={temperatureData.hasData}
          />

          {/* Weekly Variation Card */}
          <TemperatureWeeklyChartCard hasData={temperatureData.hasData} />

          {/* Educational Card */}
          <TemperatureEducationalCard />
        </div>

      {/* 7. Modals */}
      <TemperatureShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        delta={temperatureData.deltaCelsius != null ? temperatureData.deltaCelsius : 0.2}
        status={temperatureData.status}
        onCopySuccess={() =>
          toast(isFa ? 'گزارش دمای پوست در حافظه کپی شد' : 'Skin temperature report copied')
        }
      />

      <TemperatureInfoModal
        isOpen={showInfoModal}
        onClose={() => setShowInfoModal(false)}
      />
    </div>
  )
}
