import React, { useState, useMemo, useEffect } from 'react'
import { HEALTH_WEEKDAYS_FA, healthWeekDates } from '../lib/health-week.js'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO, isoOf } from '@shared/lib/i18n/format.js'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import DateStrip from '@shared/ui/DateStrip.jsx'
import HealthDevModeBar from './HealthDevModeBar.jsx'
import HealthEducationalCard from './HealthEducationalCard.jsx'
import SleepShareDialog from './SleepShareDialog.jsx'
import SleepInfoDialog from './SleepInfoDialog.jsx'
import { fetchHealthDetailRecords } from '../platform/health-detail-data.js'
import { HEALTH_SAMPLE_SLEEP_DETAIL } from '../lib/health-dev-samples.js'

import { METRIC_TREND_DATA } from './sleep-metric-trend-data.js'
import SleepMetricTrendChart from './SleepMetricTrendChart.jsx'
import { buildSleepMetricConfigs } from './sleep-metric-configs.js'

/**
 * Dedicated Full Screen View for each Sleep Metric
 * Corresponding to Delband's 6 detail screens:
 * (Duration, Continuity, Timing, Need, Stress, Recovery)
 */
export default function SleepMetricDetailView() {
  const { metricId: pathMetricId } = useParams()
  const location = useLocation()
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

  const effectiveMode = !MOBILE && isDevAdmin ? devMode : 'live'

  // Resolve metric ID from params or URL path
  const metricId = useMemo(() => {
    if (pathMetricId) return pathMetricId
    const parts = location.pathname.split('/').filter(Boolean)
    const last = parts[parts.length - 1]
    if (['duration', 'continuity', 'deep', 'rem', 'light', 'awake', 'timing', 'need', 'stress', 'recovery'].includes(last)) {
      return last
    }
    return 'duration'
  }, [pathMetricId, location.pathname])

  const [currentIso, setCurrentIso] = useState(() => location.state?.healthDate || todayISO())
  const [selectedPeriod, setSelectedPeriod] = useState('week') // 'week' | 'month' | 'sixMonths'
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const [recordsData, setRecordsData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const [reloadCounter, setReloadCounter] = useState(0)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    setFetchError(false)
    setRecordsData(null)


    Promise.all([
      fetchHealthDetailRecords({ date: currentIso, type: 'sleep', limit: 70, historyDays: 7, historyThrough: isFa ? healthWeekDates(currentIso)[6] : undefined }).catch(() => null),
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
  }, [currentIso, reloadCounter])

  const retryFetch = () => setReloadCounter(c => c + 1)

  // Multi-state Sleep Metric Resolution
  const metricState = useMemo(() => {
    if (effectiveMode === 'sample') {
      return {
        hasData: true,
        durationMinutes: HEALTH_SAMPLE_SLEEP_DETAIL.durationMinutes,
        sleepEfficiency: HEALTH_SAMPLE_SLEEP_DETAIL.efficiency,
        restingBpm: HEALTH_SAMPLE_SLEEP_DETAIL.restingBpm,
        hrvMs: HEALTH_SAMPLE_SLEEP_DETAIL.hrvMs,
        deepMinutes: HEALTH_SAMPLE_SLEEP_DETAIL.deepMinutes,
        remMinutes: HEALTH_SAMPLE_SLEEP_DETAIL.remMinutes,
        lightMinutes: 235,
        awakeMinutes: 20,
        score: HEALTH_SAMPLE_SLEEP_DETAIL.score,
      }
    }

    if (effectiveMode === 'empty') {
      return {
        hasData: false,
        durationMinutes: null,
        sleepEfficiency: null,
        restingBpm: null,
        hrvMs: null,
        deepMinutes: null,
        remMinutes: null,
        lightMinutes: null,
        awakeMinutes: null,
        score: null,
      }
    }

    const rec = recordsData?.records?.[0]
    const hasData = rec?.durationMinutes != null

    if (!hasData) {
      return {
        hasData: false,
        durationMinutes: null,
        sleepEfficiency: null,
        restingBpm: null,
        hrvMs: null,
        deepMinutes: null,
        remMinutes: null,
        lightMinutes: null,
        awakeMinutes: null,
        score: null,
      }
    }


    return {
      hasData: true,
      durationMinutes: rec.durationMinutes || rec.sleepMinutes || 0,
      sleepEfficiency: rec.efficiency ?? rec.sleepEfficiency ?? null,
      restingBpm: rec.restingBpm ?? null,
      hrvMs: rec.hrvMs ?? null,
      deepMinutes: rec.deepMinutes ?? rec.deepSleepMinutes ?? null,
      remMinutes: rec.remMinutes ?? rec.remSleepMinutes ?? null,
      lightMinutes: rec.lightMinutes ?? rec.lightSleepMinutes ?? null,
      awakeMinutes: rec.awakeMinutes ?? null,
      score: rec.score ?? rec.sleepScore ?? null,
      bedTime: rec.bedTime,
      wakeTime: rec.wakeTime,
    }
  }, [effectiveMode, recordsData, currentIso])

  const {
    hasData,
    durationMinutes,
    sleepEfficiency,
    restingBpm,
    hrvMs,
    deepMinutes,
    remMinutes,
    lightMinutes,
    awakeMinutes,
    score,
  } = metricState
  const targetMinutes = 480
  const consistencyScore = hasData && sleepEfficiency ? Math.round(sleepEfficiency) : 0
  const needMinutes = targetMinutes

  const metricConfigs = buildSleepMetricConfigs({
    isFa,
    hasData,
    durationMinutes,
    sleepEfficiency,
    restingBpm,
    hrvMs,
    deepMinutes,
    remMinutes,
    lightMinutes,
    awakeMinutes,
    targetMinutes,
    consistencyScore,
    needMinutes,
  })

  const currentCfg = { ...(metricConfigs[metricId] || metricConfigs.duration) }
  const sample = effectiveMode === 'sample'
  const historyFields = {
    duration: 'durationMinutes', continuity: 'sleepEfficiency', deep: 'deepMinutes',
    rem: 'remMinutes', light: 'lightMinutes', awake: 'awakeMinutes',
  }
  if (!sample) {
    if (metricId === 'timing') {
      currentCfg.scoreText = '–'
      currentCfg.heroReading = metricState.bedTime && metricState.wakeTime
        ? `${metricState.bedTime} → ${metricState.wakeTime}`
        : '–'
      currentCfg.heroSub = ''
      currentCfg.statusLabel = ''
    } else if (metricId === 'duration') {
      currentCfg.heroSub = t("Sleep goal: 8 hours")
      currentCfg.statusLabel = ''
    } else if (metricId === 'continuity') {
      currentCfg.heroSub = awakeMinutes == null ? '' : t('{0} min awake', isFa ? toPersianDigits(awakeMinutes) : awakeMinutes)
      currentCfg.statusLabel = ''
    } else if (!historyFields[metricId]) {
      currentCfg.heroReading = '–'
      currentCfg.scoreText = '–'
      currentCfg.heroSub = ''
      currentCfg.statusLabel = ''
    }
  }
  const trendSeries = sample
    ? METRIC_TREND_DATA[metricId]?.[selectedPeriod] ?? METRIC_TREND_DATA.duration.week
    : isFa && selectedPeriod === 'week'
      ? healthWeekDates(currentIso).map((date, index) => ({
          label: HEALTH_WEEKDAYS_FA[index],
          value: recordsData?.history?.[date]?.[historyFields[metricId]] ?? null,
        }))
      : Object.entries(recordsData?.history ?? {}).sort(([a], [b]) => a.localeCompare(b)).flatMap(([date, record]) => {
      const value = record[historyFields[metricId]]
      return value == null || selectedPeriod !== 'week' ? [] : [{ label: date.slice(5), value }]
    })

  return (
    <div className="narrow pb-24 select-none text-start transition-all duration-300">
      {/* 1. Standard Page Header */}
      <PageHeader
        title={currentCfg.title}
        subtitle={t("Sleep sensor metrics")}
        icon={currentCfg.icon}
        iconColor="purple"
        iconSize="lg"
        onBack={() => nav(-1)}
        onShare={() => setShowShareDialog(true)}
        shareTitle={t('Share {0}', currentCfg.title)}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={t('Guide: {0}', currentCfg.title)}
        actions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="iconbtn text-blue-600 dark:text-blue-400"
              onClick={() => {
                const q = isFa
                  ? `شاخص «${currentCfg.title}» خواب من رو تحلیل کن و بگو چطور کیفیت خواب و ریکاوری امشب رو بهتر کنم؟`
                  : `Analyze my sleep metric (${currentCfg.title}) and tell me how to improve recovery tonight.`
                nav(`/assistant?q=${encodeURIComponent(q)}`)
              }}
              aria-label={t("Ask AI Assistant")}
              title={t("Ask AI Assistant")}
            >
              <IllustratedIcon name="sparkles" size={21} />
            </button>
            <span
              className="px-2.5 py-1 rounded-xl text-[11px] font-black text-white shadow-2xs"
              style={{ backgroundColor: currentCfg.color }}
            >
              {currentCfg.scoreText}
            </span>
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
                {t("Failed to fetch sleep telemetry")}
              </div>
              <div className="text-[10.5px] text-[var(--label-2)] mt-0.5 truncate">
                {t("Could not read data from Health Connect")}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={retryFetch}
            className="px-3 py-1 rounded-xl bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 transition-all cursor-pointer shadow-xs shrink-0"
          >
            {t("Retry")}
          </button>
        </div>
      )}

      {/* 4. Date Navigation Strip */}
      <div className="mb-4 relative">
        <DateStrip
          selectedIso={currentIso}
          onSelectIso={setCurrentIso}
          S={S}
          tone="indigo"
          icon="moon"
          title={t("Sleep Calendar")}
        />
        {loading && (
          <div className="absolute -bottom-1 inset-x-3 h-0.5 bg-indigo-500/20 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 rounded-full animate-pulse w-full" />
          </div>
        )}
      </div>

      {/* 3. Hero Target & Reading Card */}
      <div className="card p-5 mb-4 rounded-3xl bg-gradient-to-br from-indigo-500/[0.08] via-sky-500/[0.04] to-[var(--surface)] border border-purple-500/25 shadow-xs">
        <div className="flex items-center justify-between mb-2">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            {currentCfg.statusLabel}
          </span>
          <span className="text-[11.5px] font-bold text-[var(--label-2)]">
            {t("Wearable Telemetry")}
          </span>
        </div>

        <div className="text-[30px] font-black text-[var(--label)] tracking-tight">
          {currentCfg.heroReading}
        </div>
        <p className="m-0 mt-1.5 text-[12px] font-medium text-[var(--label-2)] leading-relaxed">
          {currentCfg.heroSub}
        </p>
      </div>

      <SleepMetricTrendChart
        metricId={metricId}
        currentCfg={currentCfg}
        selectedPeriod={selectedPeriod}
        setSelectedPeriod={setSelectedPeriod}
        hasData={hasData}
        trendSeries={trendSeries}
        isFa={isFa}
        sample={sample}
      />

      {/* 5. AI Clinical & Athletic Assistant Insight Card */}
      {sample && <div className="card p-5 mb-4 rounded-3xl bg-purple-500/[0.06] dark:bg-purple-500/10 border border-purple-500/15 space-y-2.5">
        <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
          <IllustratedIcon name="lightbulb" size={24} />
          <h4 className="m-0 text-[14px] font-black text-[var(--label)]">
            {currentCfg.assistantHeadline}
          </h4>
        </div>
        <p className="m-0 text-[12.5px] leading-relaxed text-[var(--label)] font-medium">
          {currentCfg.assistantDescription}
        </p>

        {currentCfg.assistantAction && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => toast?.(t("Sleep plan updated"))}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 text-white text-[12.5px] font-black cursor-pointer active:scale-[0.98] transition-all shadow-xs"
            >
              {currentCfg.assistantAction}
            </button>
          </div>
        )}
      </div>}

      {/* 6. Physiological & Educational Science Card */}
      <HealthEducationalCard
        title={currentCfg.scienceHeadline || (t("Sleep Physiology Guide"))}
        subtitle={t("Clinical sleep stages & neuro-recovery guide")}
        icon="bookOpen"
        tone="purple"
        items={[
          {
            id: 'sleep-science',
            title: currentCfg.scienceHeadline || (t("Clinical Science")),
            desc: currentCfg.scienceDescription
          }
        ]}
        initialExpandedIndex={0}
        className="mb-4"
      />

      {/* Share Dialog */}
      <SleepShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        totalMinutes={durationMinutes}
        needMinutes={targetMinutes}
        sleepScore={score ?? 0}
        qualityLabel={currentCfg.statusLabel}
        bedTime={toPersianDigits(metricState.bedTime ?? (sample ? '23:30' : '--:--'))}
        wakeTime={toPersianDigits(metricState.wakeTime ?? (sample ? '07:15' : '--:--'))}
        debtMinutes={Math.max(0, targetMinutes - (durationMinutes ?? targetMinutes))}
        consistency={{ score: consistencyScore }}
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

