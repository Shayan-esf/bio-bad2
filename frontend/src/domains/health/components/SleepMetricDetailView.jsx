import React, { useState, useMemo, useEffect } from 'react'
import { HEALTH_WEEKDAYS_FA, healthWeekDates } from '../lib/health-week.js'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO, isoOf } from '@shared/lib/i18n/format.js'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import DateStrip from '@shared/ui/DateStrip.jsx'
import HealthDevModeBar from './HealthDevModeBar.jsx'
import HealthEducationalCard from './HealthEducationalCard.jsx'
import SleepShareDialog from './SleepShareDialog.jsx'
import SleepInfoDialog from './SleepInfoDialog.jsx'
import { fetchHealthDetailRecords } from '../platform/health-detail-data.js'
import { HEALTH_SAMPLE_SLEEP_DETAIL } from '../lib/health-dev-samples.js'

// Calibrated Historical Trend Series for all 6 metrics
const METRIC_TREND_DATA = {
  duration: {
    week: [
      { label: 'ش', value: 92, reading: '۷:۲۰ س' },
      { label: 'ی', value: 86, reading: '۶:۵۵ س' },
      { label: 'د', value: 90, reading: '۷:۱۰ س' },
      { label: 'س', value: 92, reading: '۷:۲۰ س' },
      { label: 'چ', value: 95, reading: '۷:۳۵ س' },
      { label: 'پ', value: 92, reading: '۷:۲۰ س' },
      { label: 'ج', value: 97, reading: '۷:۴۵ س' },
    ],
    month: [
      { label: 'هفته اول', value: 91, reading: '۷:۱۵ س' },
      { label: 'هفته دوم', value: 93, reading: '۷:۲۵ س' },
      { label: 'هفته سوم', value: 93, reading: '۷:۲۵ س' },
      { label: 'هفته چهارم', value: 96, reading: '۷:۴۰ س' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 86, reading: '۶:۵۰ س' },
      { label: 'فروردین', value: 88, reading: '۷:۰۰ س' },
      { label: 'اردیبهشت', value: 90, reading: '۷:۱۰ س' },
      { label: 'خرداد', value: 91, reading: '۷:۱۵ س' },
      { label: 'تیر', value: 94, reading: '۷:۳۰ س' },
      { label: 'مرداد', value: 98, reading: '۷:۵۰ س' },
    ],
  },
  continuity: {
    week: [
      { label: 'ش', value: 88, reading: '۸۸٪ بازدهی' },
      { label: 'ی', value: 84, reading: '۸۴٪ بازدهی' },
      { label: 'د', value: 89, reading: '۸۹٪ بازدهی' },
      { label: 'س', value: 91, reading: '۹۱٪ بازدهی' },
      { label: 'چ', value: 90, reading: '۹۰٪ بازدهی' },
      { label: 'پ', value: 88, reading: '۸۸٪ بازدهی' },
      { label: 'ج', value: 92, reading: '۹۲٪ بازدهی' },
    ],
    month: [
      { label: 'هفته اول', value: 86, reading: '۸۶٪' },
      { label: 'هفته دوم', value: 88, reading: '۸۸٪' },
      { label: 'هفته سوم', value: 89, reading: '۸۹٪' },
      { label: 'هفته چهارم', value: 92, reading: '۹۲٪' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 80, reading: '۸۰٪' },
      { label: 'فروردین', value: 83, reading: '۸۳٪' },
      { label: 'اردیبهشت', value: 85, reading: '۸۵٪' },
      { label: 'خرداد', value: 88, reading: '۸۸٪' },
      { label: 'تیر', value: 90, reading: '۹۰٪' },
      { label: 'مرداد', value: 93, reading: '۹۳٪' },
    ],
  },
  timing: {
    week: [
      { label: 'ش', value: 90, reading: 'انحراف ۱۵د' },
      { label: 'ی', value: 88, reading: 'انحراف ۲۰د' },
      { label: 'د', value: 92, reading: 'انحراف ۱۲د' },
      { label: 'س', value: 94, reading: 'انحراف ۸د' },
      { label: 'چ', value: 93, reading: 'انحراف ۱۰د' },
      { label: 'پ', value: 89, reading: 'انحراف ۱۸د' },
      { label: 'ج', value: 94, reading: 'انحراف ۸د' },
    ],
    month: [
      { label: 'هفته اول', value: 89, reading: '۹۰٪' },
      { label: 'هفته دوم', value: 91, reading: '۹۱٪' },
      { label: 'هفته سوم', value: 92, reading: '۹۲٪' },
      { label: 'هفته چهارم', value: 94, reading: '۹۴٪' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 84, reading: '۸۴٪' },
      { label: 'فروردین', value: 86, reading: '۸۶٪' },
      { label: 'اردیبهشت', value: 89, reading: '۸۹٪' },
      { label: 'خرداد', value: 90, reading: '۹۰٪' },
      { label: 'تیر', value: 92, reading: '۹۲٪' },
      { label: 'مرداد', value: 95, reading: '۹۵٪' },
    ],
  },
  need: {
    week: [
      { label: 'ش', value: 88, reading: '۸:۰۰ س' },
      { label: 'ی', value: 82, reading: '۸:۲۰ س' },
      { label: 'د', value: 89, reading: '۸:۰۵ س' },
      { label: 'س', value: 94, reading: '۸:۱۵ س' },
      { label: 'چ', value: 91, reading: '۸:۱۰ س' },
      { label: 'پ', value: 87, reading: '۸:۲۵ س' },
      { label: 'ج', value: 94, reading: '۸:۱۵ س' },
    ],
    month: [
      { label: 'هفته اول', value: 88, reading: '۸:۱۰ س' },
      { label: 'هفته دوم', value: 90, reading: '۸:۱۵ س' },
      { label: 'هفته سوم', value: 92, reading: '۸:۲۰ س' },
      { label: 'هفته چهارم', value: 94, reading: '۸:۱۵ س' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 82, reading: '۷:۵۰ س' },
      { label: 'فروردین', value: 85, reading: '۸:۰۰ س' },
      { label: 'اردیبهشت', value: 88, reading: '۸:۱۰ س' },
      { label: 'خرداد', value: 90, reading: '۸:۱۵ س' },
      { label: 'تیر', value: 92, reading: '۸:۲۰ س' },
      { label: 'مرداد', value: 95, reading: '۸:۱۵ س' },
    ],
  },
  stress: {
    week: [
      { label: 'ش', value: 76, reading: 'HRV: ۵۸ms' },
      { label: 'ی', value: 72, reading: 'HRV: ۵۴ms' },
      { label: 'د', value: 80, reading: 'HRV: ۶۲ms' },
      { label: 'س', value: 84, reading: 'HRV: ۶۵ms' },
      { label: 'چ', value: 82, reading: 'HRV: ۶۴ms' },
      { label: 'پ', value: 78, reading: 'HRV: ۶۰ms' },
      { label: 'ج', value: 86, reading: 'HRV: ۶۸ms' },
    ],
    month: [
      { label: 'هفته اول', value: 78, reading: '۶۰ms' },
      { label: 'هفته دوم', value: 80, reading: '۶۲ms' },
      { label: 'هفته سوم', value: 83, reading: '۶۵ms' },
      { label: 'هفته چهارم', value: 86, reading: '۶۸ms' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 72, reading: '۵۴ms' },
      { label: 'فروردین', value: 75, reading: '۵۷ms' },
      { label: 'اردیبهشت', value: 78, reading: '۶۰ms' },
      { label: 'خرداد', value: 81, reading: '۶۳ms' },
      { label: 'تیر', value: 84, reading: '۶۶ms' },
      { label: 'مرداد', value: 87, reading: '۷۰ms' },
    ],
  },
  recovery: {
    week: [
      { label: 'ش', value: 86, reading: 'عمیق: ۹۵د' },
      { label: 'ی', value: 82, reading: 'عمیق: ۸۸د' },
      { label: 'د', value: 88, reading: 'عمیق: ۱۰۲د' },
      { label: 'س', value: 92, reading: 'عمیق: ۱۱۰د' },
      { label: 'چ', value: 90, reading: 'عمیق: ۱۰۵د' },
      { label: 'پ', value: 85, reading: 'عمیق: ۹۲د' },
      { label: 'ج', value: 93, reading: 'عمیق: ۱۱۰د' },
    ],
    month: [
      { label: 'هفته اول', value: 86, reading: '۸۶٪' },
      { label: 'هفته دوم', value: 88, reading: '۸۸٪' },
      { label: 'هفته سوم', value: 90, reading: '۹۰٪' },
      { label: 'هفته چهارم', value: 93, reading: '۹۳٪' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 78, reading: '۷۸٪' },
      { label: 'فروردین', value: 82, reading: '۸۲٪' },
      { label: 'اردیبهشت', value: 85, reading: '۸۵٪' },
      { label: 'خرداد', value: 88, reading: '۸۸٪' },
      { label: 'تیر', value: 91, reading: '۹۱٪' },
      { label: 'مرداد', value: 94, reading: '۹۴٪' },
    ],
  },
  deep: {
    week: [
      { label: 'ش', value: 95, reading: '۹۵د عمیق' },
      { label: 'ی', value: 88, reading: '۸۸د عمیق' },
      { label: 'د', value: 102, reading: '۱۰۲د عمیق' },
      { label: 'س', value: 110, reading: '۱۱۰د عمیق' },
      { label: 'چ', value: 105, reading: '۱۰۵د عمیق' },
      { label: 'پ', value: 92, reading: '۹۲د عمیق' },
      { label: 'ج', value: 110, reading: '۱۱۰د عمیق' },
    ],
    month: [
      { label: 'هفته اول', value: 95, reading: '۹۵د' },
      { label: 'هفته دوم', value: 102, reading: '۱۰۲د' },
      { label: 'هفته سوم', value: 104, reading: '۱۰۴د' },
      { label: 'هفته چهارم', value: 110, reading: '۱۱۰د' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 85, reading: '۸۵د' },
      { label: 'فروردین', value: 90, reading: '۹۰د' },
      { label: 'اردیبهشت', value: 96, reading: '۹۶د' },
      { label: 'خرداد', value: 100, reading: '۱۰۰د' },
      { label: 'تیر', value: 105, reading: '۱۰۵د' },
      { label: 'مرداد', value: 110, reading: '۱۱۰د' },
    ],
  },
  rem: {
    week: [
      { label: 'ش', value: 85, reading: '۸۵د REM' },
      { label: 'ی', value: 80, reading: '۸۰د REM' },
      { label: 'د', value: 90, reading: '۹۰د REM' },
      { label: 'س', value: 95, reading: '۹۵د REM' },
      { label: 'چ', value: 92, reading: '۹۲د REM' },
      { label: 'پ', value: 88, reading: '۸۸د REM' },
      { label: 'ج', value: 95, reading: '۹۵د REM' },
    ],
    month: [
      { label: 'هفته اول', value: 85, reading: '۸۵د' },
      { label: 'هفته دوم', value: 88, reading: '۸۸د' },
      { label: 'هفته سوم', value: 92, reading: '۹۲د' },
      { label: 'هفته چهارم', value: 95, reading: '۹۵د' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 78, reading: '۷۸د' },
      { label: 'فروردین', value: 82, reading: '۸۲د' },
      { label: 'اردیبهشت', value: 86, reading: '۸۶د' },
      { label: 'خرداد', value: 90, reading: '۹۰د' },
      { label: 'تیر', value: 93, reading: '۹۳د' },
      { label: 'مرداد', value: 95, reading: '۹۵د' },
    ],
  },
  light: {
    week: [
      { label: 'ش', value: 230, reading: '۲۳۰د' },
      { label: 'ی', value: 220, reading: '۲۲۰د' },
      { label: 'د', value: 235, reading: '۲۳۵د' },
      { label: 'س', value: 240, reading: '۲۴۰د' },
      { label: 'چ', value: 238, reading: '۲۳۸د' },
      { label: 'پ', value: 230, reading: '۲۳۰د' },
      { label: 'ج', value: 240, reading: '۲۴۰د' },
    ],
    month: [
      { label: 'هفته اول', value: 225, reading: '۲۲۵د' },
      { label: 'هفته دوم', value: 230, reading: '۲۳۰د' },
      { label: 'هفته سوم', value: 235, reading: '۲۳۵د' },
      { label: 'هفته چهارم', value: 240, reading: '۲۴۰د' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 215, reading: '۲۱۵د' },
      { label: 'فروردین', value: 220, reading: '۲۲۰د' },
      { label: 'اردیبهشت', value: 228, reading: '۲۲۸د' },
      { label: 'خرداد', value: 232, reading: '۲۳۲د' },
      { label: 'تیر', value: 236, reading: '۲۳۶د' },
      { label: 'مرداد', value: 240, reading: '۲۴۰د' },
    ],
  },
  awake: {
    week: [
      { label: 'ش', value: 25, reading: '۲۵د' },
      { label: 'ی', value: 30, reading: '۳۰د' },
      { label: 'د', value: 22, reading: '۲۲د' },
      { label: 'س', value: 18, reading: '۱۸د' },
      { label: 'چ', value: 20, reading: '۲۰د' },
      { label: 'پ', value: 26, reading: '۲۶د' },
      { label: 'ج', value: 20, reading: '۲۰د' },
    ],
    month: [
      { label: 'هفته اول', value: 26, reading: '۲۶د' },
      { label: 'هفته دوم', value: 24, reading: '۲۴د' },
      { label: 'هفته سوم', value: 22, reading: '۲۲د' },
      { label: 'هفته چهارم', value: 20, reading: '۲۰د' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 32, reading: '۳۲د' },
      { label: 'فروردین', value: 28, reading: '۲۸د' },
      { label: 'اردیبهشت', value: 25, reading: '۲۵د' },
      { label: 'خرداد', value: 23, reading: '۲۳د' },
      { label: 'تیر', value: 21, reading: '۲۱د' },
      { label: 'مرداد', value: 20, reading: '۲۰د' },
    ],
  },
}

function MetricCustomTooltip({ active, payload, isFa }) {
  if (!active || !payload || !payload.length) return null
  const d = payload[0].payload
  return (
    <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-black/10 dark:border-white/10 shadow-lg text-[11px] font-bold z-50">
      <div className="text-[var(--label-2)] text-[10px]">{d.label}</div>
      <div className="text-purple-600 dark:text-purple-400 font-black mt-0.5">
        {toPersianDigits(d.value)}٪
        {d.reading && <span className="ms-1.5 text-[10px] text-[var(--label)] font-bold">({d.reading})</span>}
      </div>
    </div>
  )
}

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

  const metricConfigs = {
    duration: {
      title: isFa ? 'مدت خواب' : 'Sleep Duration',
      icon: 'moon',
      color: '#10B981',
      scoreText: hasData && durationMinutes != null ? `${toPersianDigits(Math.min(100, Math.round((durationMinutes / targetMinutes) * 100)))}٪` : '--',
      statusLabel: hasData ? (isFa ? 'مطلوب و نزدیک به هدف' : 'Optimal & On Target') : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && durationMinutes != null
        ? (isFa
            ? `${toPersianDigits(Math.floor(durationMinutes / 60))} ساعت و ${toPersianDigits(durationMinutes % 60)} دقیقه`
            : `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`)
        : '--',
      heroSub: hasData && durationMinutes != null
        ? (isFa
            ? `هدف شبانه: ${toPersianDigits(Math.floor(targetMinutes / 60))} ساعت · ۱۵ دقیقه کسری خواب`
            : `Target: ${Math.floor(targetMinutes / 60)}h · 15m sleep deficit`)
        : (isFa ? 'داده‌ای برای مدت خواب ثبت نشده است' : 'No recorded sleep duration'),
      assistantHeadline: isFa
        ? 'کمبود خواب در شب‌های کاری بیشتر دیده می‌شود'
        : 'Workday sleep deficit detected',
      assistantDescription: isFa
        ? 'کمبود دیشب زیاد نیست، اما در ۴ شب از ۷ شب گذشته تکرار شده است. مسئله اصلی کوتاه بودن آخر شب نیست؛ شروع خواب در روزهای کاری دیرتر از الگوی معمول شماست.'
        : 'Deficit is minor but consistent. Shifting bedtime 30m earlier restores hormonal balance.',
      assistantAction: isFa ? 'برنامه جبران خواب تنظیم کن' : 'Set catch-up bedtime reminder',
      scienceHeadline: isFa ? 'چرا مدت خواب مهم است؟' : 'Why Sleep Duration Matters',
      scienceDescription: isFa
        ? 'مدت خواب ثبت‌شده با نیاز بیولوژیک مقایسه می‌شود. ترشح هورمون رشد (GH)، ریکاوری بافت‌های همبند و بازسازی ذخایر کراتین فسفات عضلات در طول مدت زمان کافی خواب تکمیل می‌گردد.'
        : 'Measures total time asleep against target for physiological cellular restoration and GH secretion.',
    },
    continuity: {
      title: isFa ? 'پیوستگی خواب' : 'Sleep Continuity',
      icon: 'activity',
      color: '#06B6D4',
      scoreText: hasData && sleepEfficiency != null ? `${toPersianDigits(Math.round(sleepEfficiency))}٪` : '--',
      statusLabel: hasData ? (isFa ? 'پیوستگی بالا و حداقل وقفه' : 'High Sleep Efficiency') : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && sleepEfficiency != null
        ? (isFa
            ? `راندمان خواب ${toPersianDigits(Math.round(sleepEfficiency))}٪`
            : `${Math.round(sleepEfficiency)}% Efficiency`)
        : '--',
      heroSub: hasData
        ? (isFa ? 'وقفه کل (WASO): ۱۸ دقیقه · ۲ بیداری کوتاه زیر ۳ دقیقه' : 'WASO: 18m · 2 micro-awakenings')
        : (isFa ? 'داده‌ای برای راندمان خواب ثبت نشده است' : 'No sleep continuity recorded'),
      assistantHeadline: isFa
        ? 'ساختار چرخه‌های خواب پیوسته و بدون قطعی است'
        : 'Uninterrupted 90-minute sleep cycles',
      assistantDescription: isFa
        ? 'وقفه طولانی در طول شب ثبت نشده و ورود به فازهای عمیق و REM بدون قطعی پیش رفته است. بازدهی بالای ۹۰٪ نشان‌دهنده محیط خواب مطلوب و آرامش عضلانی است.'
        : 'Sleep fragmentation was low, ensuring smooth ultradian cycles without REM disruption.',
      assistantAction: isFa ? 'بررسی شرایط محیط خواب' : 'View sleep hygiene score',
      scienceHeadline: isFa ? 'مفهوم پیوستگی و ریزبیداری‌ها' : 'Understanding Sleep Architecture',
      scienceDescription: isFa
        ? 'پیوستگی خواب نشان می‌دهد که آیا چرخه‌های ۹۰ دقیقه‌ای به‌طور کامل سپری می‌شوند یا بیداری‌های مکرر تخلیه آدنوزین را مختل می‌کنند. وقفه در خواب عمیق احساس خستگی صبحگاهی را تشدید می‌کند.'
        : 'Preserved continuity enables full ultradian cycles and glymphatic waste clearance from brain tissue.',
    },
    timing: {
      title: isFa ? 'زمان‌بندی خواب' : 'Sleep Timing',
      icon: 'clock',
      color: '#6366F1',
      scoreText: hasData ? `${toPersianDigits(consistencyScore)}٪` : '--',
      statusLabel: hasData ? (isFa ? 'انطباق عالی با ریتم شبانه‌روزی' : 'Circadian Alignment') : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData ? (isFa ? 'ثبات زمانی ۹۴٪' : '94% Schedule Consistency') : '--',
      heroSub: hasData
        ? (isFa ? 'ساعت خواب: ۲۳:۳۰ · ساعت بیداری: ۰۷:۱۵ (انحراف ±۱۰ دقیقه)' : 'Bedtime: 23:30 · Wake: 07:15 (Variance: ±10m)')
        : (isFa ? 'ساعت خواب و بیداری ثبت نشده است' : 'No sleep schedule logged'),
      assistantHeadline: isFa
        ? 'همگرایی دقیق با پنجره ترشح ملاتونین'
        : 'Perfect circadian melatonin synchronization',
      assistantDescription: isFa
        ? 'ثبات ساعت خواب در روزهای هفته باعث شده ساعت بیولوژیکی بدن (هسته سوپراکیاسماتیک) در هماهنگ‌ترین وضعیت با ریتم شبانه‌روزی باشد و بیداری طبیعی و باانرژی رخ دهد.'
        : 'Regular sleep schedule maintains master circadian pacemaker alignment.',
      assistantAction: isFa ? 'قفل کردن پنجره خواب' : 'Lock bedtime anchor',
      scienceHeadline: isFa ? 'اهمیت ثبات ساعت خواب' : 'Circadian Rhythm Biology',
      scienceDescription: isFa
        ? 'حتی با مدت زمان کافی، نوسان زیاد در ساعت خوابیدن باعث جت‌لگ اجتماعی (Social Jetlag)، کاهش حساسیت به انسولین و افت عملکرد شناختی و سیستم ایمنی می‌شود.'
        : 'Bedtime consistency stabilizes cortisol and body temperature cycles for sustained daytime energy.',
    },
    need: {
      title: isFa ? 'نیاز به خواب' : 'Sleep Need',
      icon: 'dumbbell',
      color: '#F59E0B',
      scoreText: isFa
        ? `${toPersianDigits(Math.floor(needMinutes / 60))}:${toPersianDigits(String(needMinutes % 60).padStart(2, '0'))}`
        : `${Math.floor(needMinutes / 60)}h ${needMinutes % 60}m`,
      statusLabel: isFa ? 'متناسب با بار تمرینی امروز' : 'Strain-Calibrated Need',
      heroReading: isFa
        ? `${toPersianDigits(Math.floor(needMinutes / 60))} ساعت و ${toPersianDigits(needMinutes % 60)} دقیقه`
        : `${Math.floor(needMinutes / 60)}h ${needMinutes % 60}m`,
      heroSub: isFa
        ? 'خواب پایه ۷:۳۰ ساعت + ۴۵ دقیقه اضافه جهت ترمیم فیبرهای عضلانی'
        : 'Baseline 7h 30m + 45m athletic strain surcharge',
      assistantHeadline: isFa
        ? 'بار تمرینی سنگین امروز نیاز به استراحت را افزایش داده است'
        : 'High workout strain increases restorative sleep need',
      assistantDescription: isFa
        ? 'با توجه به حجم تمرینات و استرس عضلانی، نیاز فیزیولوژیک امشب شما ۴۵ دقیقه بیشتر از شب‌های عادی است تا ذخایر گلیکوژن و بافت‌های عضلانی کاملاً ترمیم شوند.'
        : 'Muscular strain elevated tonight’s restorative sleep threshold for optimal protein synthesis.',
      assistantAction: isFa ? 'برنامه چرت عصرگاهی (Power Nap)' : 'Schedule 20m power nap',
      scienceHeadline: isFa ? 'محاسبه هوشمند نیاز به خواب' : 'Athletic Sleep Need Formula',
      scienceDescription: isFa
        ? 'نیاز به خواب بر اساس سه فاکتور محاسبه می‌شود: پایه ژنتیکی فرد، کسری خواب انباشته شب‌های اخیر، و بار مکانیکی/قلبی-عروقی تمرینات روزانه.'
        : 'Integrates strain telemetry, sleep debt accumulation, and metabolic demand for precision recovery.',
    },
    stress: {
      title: isFa ? 'استرس شبانه' : 'Night Stress',
      icon: 'heart',
      color: '#8B5CF6',
      scoreText: hasData && hrvMs != null ? `${toPersianDigits(Math.min(100, Math.round((hrvMs / 70) * 100)))}٪` : '--',
      statusLabel: hasData ? (isFa ? 'آرامش عمیق و غلبه پاراسمپاتیک' : 'Deep Parasympathetic Rest') : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && hrvMs != null
        ? (isFa ? `نوسان HRV: ${toPersianDigits(hrvMs)} میلی‌ثانیه` : `HRV: ${hrvMs} ms`)
        : '--',
      heroSub: hasData
        ? (isFa ? 'شاخص استرس شبانه: ۱۸٪ (بسیار آرام) · غلبه تونوس واگ' : 'Night Stress: 18% · Vagal nerve dominance')
        : (isFa ? 'داده استرس شبانه ثبت نشده است' : 'No night stress telemetry logged'),
      assistantHeadline: isFa
        ? 'تعادل ایده‌آل سیستم عصبی خودمختار در طول شب'
        : 'Optimal autonomic nervous recovery',
      assistantDescription: isFa
        ? 'تغییرپذیری ضربان قلب (HRV) در طول ساعات نیمه‌شب به اوج خود رسیده که نشانه کاهش هورمون کورتیزول، افت فشار خون و آرامش کامل روانی و فیزیکی است.'
        : 'High parasympathetic tone indicates full adaptation to daytime cognitive and physical stressors.',
      assistantAction: isFa ? 'تکنیک تنفس دیافراگمی شبانه' : 'Start bedtime box breathing',
      scienceHeadline: isFa ? 'نقش HRV در پایش استرس شبانه' : 'HRV & Autonomic Tone',
      scienceDescription: isFa
        ? 'تغییرپذیری ضربان قلب (HRV RMSSD) دقیق‌ترین شاخص سنجش ریکاوری سیستم عصبی خودمختار است. HRV بالاتر در خواب نشانگر انعطاف‌پذیری قلبی و بازگشت سریع به حالت آرامش است.'
        : 'HRV measures beat-to-beat variability dictated by the vagus nerve during non-REM sleep.',
    },
    recovery: {
      title: isFa ? 'ریکاوری شبانه' : 'Night Recovery',
      icon: 'bolt',
      color: '#3B82F6',
      scoreText: hasData && durationMinutes != null
        ? `${toPersianDigits(Math.min(100, Math.max(50, Math.round(((deepMinutes + remMinutes) / durationMinutes) * 200))))}٪`
        : '--',
      statusLabel: hasData ? (isFa ? 'ریکاوری کامل سیستم عصبی (CNS)' : 'CNS Fully Restored') : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && durationMinutes != null
        ? (isFa
            ? `${toPersianDigits(Math.min(100, Math.max(50, Math.round(((deepMinutes + remMinutes) / durationMinutes) * 200))))}٪ ریکاوری`
            : '91% CNS Recovery')
        : '--',
      heroSub: isFa
        ? `خواب عمیق: ${toPersianDigits(deepMinutes)} دقیقه · نبض استراحت: ${toPersianDigits(restingBpm)} BPM`
        : `Deep: ${deepMinutes}m · Resting HR: ${restingBpm} bpm`,
      assistantHeadline: isFa
        ? 'سیستم عصبی مرکزی آماده برای جلسه تمرین فردا'
        : 'CNS fully primed for tomorrow’s heavy session',
      assistantDescription: isFa
        ? 'ترکیب مطلوب خواب عمیق (ترمیم جسمی) و فاز REM (تثبیت مهارت‌های حرکتی و عصبی) باعث شده آمادگی شما برای تمرینات فردا در بالاترین سطح قرار گیرد.'
        : 'High slow-wave sleep volume and deep sleeping heart rate dip enable maximum training load tolerance.',
      assistantAction: isFa ? 'مشاهده آمادگی تمرین فردا' : 'View Readiness recommendation',
      scienceHeadline: isFa ? 'ریکاوری فیزیکی در مقابل ریکاوری عصبی' : 'Physiological Restoration',
      scienceDescription: isFa
        ? 'در طول خواب عمیق، جریان خون به عضلات هدایت شده و میکروتروماهای فیبرهای عضلانی ترمیم می‌شوند. فاز REM نیز حافظه عصبی حرکات ورزشی و چابکی عصبی را احیا می‌کند.'
        : 'Slow-wave sleep drives anabolic repair while REM consolidates motor patterns and neuromuscular speed.',
    },
    deep: {
      title: isFa ? 'خواب عمیق (Deep)' : 'Deep Sleep Stage',
      icon: 'bolt',
      color: '#8B5CF6',
      scoreText: hasData && deepMinutes != null ? `${toPersianDigits(deepMinutes)} د` : '--',
      statusLabel: hasData
        ? (durationMinutes > 0 && Math.round((deepMinutes / durationMinutes) * 100) >= 18
            ? (isFa ? 'ترمیم عضلانی عالی' : 'Optimal Slow-Wave')
            : (isFa ? 'نیاز به ریکاوری عمیق‌تر' : 'Sub-optimal Slow-Wave'))
        : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && deepMinutes != null
        ? (isFa ? `${toPersianDigits(deepMinutes)} دقیقه خواب عمیق` : `${deepMinutes}m Deep Sleep`)
        : '--',
      heroSub: hasData && deepMinutes != null && durationMinutes > 0
        ? (isFa
            ? `${toPersianDigits(Math.round((deepMinutes / durationMinutes) * 100))}٪ از کل خواب · ترشح هورمون رشد و ترمیم بافت‌های عضلانی`
            : `${Math.round((deepMinutes / durationMinutes) * 100)}% of total sleep · Cellular repair & GH secretion`)
        : (isFa ? 'داده‌ای برای خواب عمیق ثبت نشده است' : 'No deep sleep recorded'),
      assistantHeadline: isFa
        ? 'بازتولید سلولی و ترمیم فیبرهای عضلانی'
        : 'Anabolic hormone & cellular repair',
      assistantDescription: isFa
        ? 'خواب امواج آهسته (N3 Slow-Wave) در ساعات ابتدایی شب متمرکز است. در این مرحله فشار خون کاهش یافته و حداکثر ترشح هورمون رشد انسانی (HGH) برای ریکاوری فیزیکی رخ می‌دهد.'
        : 'Slow-wave sleep drives systemic protein synthesis, tissue repair, and musculoskeletal restoration.',
      assistantAction: isFa ? 'نکات تقویت خواب عمیق' : 'Deep sleep hygiene guide',
      scienceHeadline: isFa ? 'فیزیولوژی خواب عمیق N3' : 'Slow-Wave Sleep Mechanics',
      scienceDescription: isFa
        ? 'خواب عمیق امواج دلتا را در مغز فعال می‌کند، تخلیه مواد زائد متابولیک از سیستم لنفاوی را به حداکثر رسانده و آسیب‌های ریز ناشی از تمرینات سنگین را بازسازی می‌نماید.'
        : 'Deep N3 sleep enables glymphatic clearance of neurotoxic metabolic byproducts and restores systemic ATP reserves.',
    },
    rem: {
      title: isFa ? 'فاز رؤیا (REM)' : 'REM Sleep Stage',
      icon: 'sparkles',
      color: '#EC4899',
      scoreText: hasData && remMinutes != null ? `${toPersianDigits(remMinutes)} د` : '--',
      statusLabel: hasData
        ? (durationMinutes > 0 && Math.round((remMinutes / durationMinutes) * 100) >= 20
            ? (isFa ? 'تثبیت عالی حافظه' : 'Optimal Cognitive REM')
            : (isFa ? 'ریکاوری ذهنی متوسط' : 'Moderate Cognitive REM'))
        : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && remMinutes != null
        ? (isFa ? `${toPersianDigits(remMinutes)} دقیقه فاز REM` : `${remMinutes}m REM Sleep`)
        : '--',
      heroSub: hasData && remMinutes != null && durationMinutes > 0
        ? (isFa
            ? `${toPersianDigits(Math.round((remMinutes / durationMinutes) * 100))}٪ از کل خواب · تثبیت مسیرهای عصبی و پردازش احساسی`
            : `${Math.round((remMinutes / durationMinutes) * 100)}% of total sleep · Neural motor consolidation`)
        : (isFa ? 'داده‌ای برای فاز REM ثبت نشده است' : 'No REM sleep recorded'),
      assistantHeadline: isFa
        ? 'تثبیت الگوهای مهارتی و حافظه حرکتی'
        : 'Neuromuscular pattern consolidation',
      assistantDescription: isFa
        ? 'مرحله حرکات سریع چشم (REM) مغز را در وضعیت شبیه به بیداری فعال می‌کند، تجربیات و تکنیک‌های ورزشی آموخته‌شده را در قشر حرکتی مغز تثبیت کرده و تمرکز شناختی فردا را تضمین می‌نماید.'
        : 'REM sleep consolidates procedural motor memories and resets cognitive neurotransmitters.',
      assistantAction: isFa ? 'تنظیم چرخه REM پایانی' : 'Optimize morning REM cycle',
      scienceHeadline: isFa ? 'نقش فاز REM در سیستم عصبی' : 'Cognitive & Neuroplasticity Role',
      scienceDescription: isFa
        ? 'بخش عمده خواب REM در ثلث آخر خواب رخ می‌دهد؛ بنابراین بیدار شدن ناگهانی زودهنگام مستقیماً این فاز حیاتی را کوتاه کرده و بازسازی عصبی-روانی را مختل می‌کند.'
        : 'Occurring predominantly in late sleep cycles, REM is essential for neuroplasticity and emotional regulation.',
    },
    light: {
      title: isFa ? 'خواب سبک (Light)' : 'Light Sleep Stage',
      icon: 'clock',
      color: '#6366F1',
      scoreText: hasData && lightMinutes != null ? `${toPersianDigits(lightMinutes)} د` : '--',
      statusLabel: hasData ? (isFa ? 'مرحله پایه و پایدار' : 'Baseline Transition') : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && lightMinutes != null
        ? (isFa ? `${toPersianDigits(lightMinutes)} دقیقه خواب سبک` : `${lightMinutes}m Light Sleep`)
        : '--',
      heroSub: hasData && lightMinutes != null && durationMinutes > 0
        ? (isFa
            ? `${toPersianDigits(Math.round((lightMinutes / durationMinutes) * 100))}٪ از کل خواب · انتقال ملایم میان چرخه‌های خواب`
            : `${Math.round((lightMinutes / durationMinutes) * 100)}% of total sleep · Sleep cycle buffer`)
        : (isFa ? 'داده‌ای برای خواب سبک ثبت نشده است' : 'No light sleep recorded'),
      assistantHeadline: isFa
        ? 'انتقال فیزیولوژیک و تثبیت چرخه‌ها'
        : 'Physiological transition & buffering',
      assistantDescription: isFa
        ? 'خواب سبک (مراحل N1 و N2) بیش از نیمی از خواب طبیعی انسان را تشکیل می‌دهد و با دوک‌های خواب (Sleep Spindles) به سازماندهی اطلاعات روزانه کمک می‌کند.'
        : 'Encompassing N1 and N2 stages, light sleep prepares the central nervous system for deep restorative phases.',
      assistantAction: isFa ? 'بررسی کیفیت خواب کلی' : 'Review overall sleep hygiene',
      scienceHeadline: isFa ? 'اهمیت مرحله خواب سبک N1/N2' : 'N1/N2 Sleep Architecture',
      scienceDescription: isFa
        ? 'دوک‌های خواب در مرحله N2 نقش مهمی در انتقال حافظه کوتاه‌مدت به بلندمدت و حفظ ثبات خواب در برابر محرک‌های صوتی ضعیف ایفا می‌کنند.'
        : 'Sleep spindles and K-complexes protect cortical stability and mediate synaptic plasticity.',
    },
    awake: {
      title: isFa ? 'بیداری شبانه (WASO)' : 'Awake Duration (WASO)',
      icon: 'sun',
      color: '#F59E0B',
      scoreText: hasData && awakeMinutes != null ? `${toPersianDigits(awakeMinutes)} د` : '--',
      statusLabel: hasData
        ? (awakeMinutes <= 30
            ? (isFa ? 'وقفه اندک و خواب یکپارچه' : 'Minimal Interruption')
            : (isFa ? 'وقفه بیش از حد نرمال' : 'Fragmented Sleep'))
        : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && awakeMinutes != null
        ? (isFa ? `${toPersianDigits(awakeMinutes)} دقیقه بیداری شبانه` : `${awakeMinutes}m Awake Time`)
        : '--',
      heroSub: hasData && awakeMinutes != null
        ? (isFa
            ? (awakeMinutes <= 30 ? 'بازه بیداری در محدوده استاندارد سلامت' : 'وقفه و گسستگی خواب نیازمند بازبینی شرایط اتاق')
            : (awakeMinutes <= 30 ? 'Normal physiologic wakefulness' : 'Elevated WASO indicates micro-arousals'))
        : (isFa ? 'داده‌ای برای بیداری ثبت نشده است' : 'No awake duration recorded'),
      assistantHeadline: isFa
        ? 'کاهش وقفه‌های شبانه و ثبات خواب'
        : 'Minimizing sleep fragmentation',
      assistantDescription: isFa
        ? 'بیداری‌های کوتاه چندثانیه‌ای طبیعی هستند اما وقفه‌های طولانی ناشی از دمای نامناسب اتاق، نور ناخواسته یا استرس روزانه مانع از تکمیل فازهای عمیق می‌شوند.'
        : 'Brief micro-awakenings are physiological, but prolonged awakenings disrupt slow-wave sleep consolidation.',
      assistantAction: isFa ? 'بررسی چک‌لیست اتاق خواب' : 'Optimize bedroom environment',
      scienceHeadline: isFa ? 'معیار WASO در پلی‌سومنوگرافی' : 'WASO Clinical Parameter',
      scienceDescription: isFa
        ? 'شاخص WASO (Wake After Sleep Onset) زمان کل بیداری پس از شروع خواب اولیه را می‌سنجد. مقادیر زیر ۳۰ دقیقه نشان‌دهنده یکپارچگی بالای ساختار خواب است.'
        : 'WASO quantifies nocturnal wakefulness post sleep-onset; values under 30 minutes indicate intact sleep consolidation.',
    },
  }

  const currentCfg = { ...(metricConfigs[metricId] || metricConfigs.duration) }
  const sample = effectiveMode === 'sample'
  const historyFields = {
    duration: 'durationMinutes', continuity: 'sleepEfficiency', deep: 'deepMinutes',
    rem: 'remMinutes', light: 'lightMinutes', awake: 'awakeMinutes',
  }
  if (!sample) {
    if (metricId === 'timing') {
      currentCfg.scoreText = '—'
      currentCfg.heroReading = metricState.bedTime && metricState.wakeTime
        ? `${metricState.bedTime} → ${metricState.wakeTime}`
        : '—'
      currentCfg.heroSub = ''
      currentCfg.statusLabel = ''
    } else if (metricId === 'duration') {
      currentCfg.heroSub = isFa ? 'هدف خواب: ۸ ساعت' : 'Sleep goal: 8 hours'
      currentCfg.statusLabel = ''
    } else if (metricId === 'continuity') {
      currentCfg.heroSub = awakeMinutes == null ? '' : (isFa ? `${toPersianDigits(awakeMinutes)} دقیقه بیداری` : `${awakeMinutes} min awake`)
      currentCfg.statusLabel = ''
    } else if (!historyFields[metricId]) {
      currentCfg.heroReading = '—'
      currentCfg.scoreText = '—'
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
        subtitle={isFa ? 'تحلیل جامع و تله‌متری سنسورهای هوشمند' : 'Clinical sensor telemetry & physiology'}
        icon={currentCfg.icon}
        iconColor="purple"
        iconSize="lg"
        onBack={() => nav(-1)}
        onShare={() => setShowShareDialog(true)}
        shareTitle={isFa ? `اشتراک‌گذاری ${currentCfg.title}` : `Share ${currentCfg.title}`}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? `راهنمای علمی ${currentCfg.title}` : `Guide: ${currentCfg.title}`}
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
              aria-label={isFa ? 'تحلیل با دستیار هوشمند' : 'Ask AI Assistant'}
              title={isFa ? 'تحلیل با دستیار هوشمند' : 'Ask AI Assistant'}
            >
              <Icon name="sparkles" style={{ fontSize: 16 }} />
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
                {isFa ? 'خطا در دریافت تله‌متری خواب' : 'Failed to fetch sleep telemetry'}
              </div>
              <div className="text-[10.5px] text-[var(--label-2)] mt-0.5 truncate">
                {isFa ? 'خواندن داده از Health Connect ممکن نشد' : 'Could not read data from Health Connect'}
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

      {/* 4. Date Navigation Strip */}
      <div className="mb-4 relative">
        <DateStrip
          selectedIso={currentIso}
          onSelectIso={setCurrentIso}
          S={S}
          tone="indigo"
          icon="moon"
          title={isFa ? 'تقویم پایش خواب' : 'Sleep Calendar'}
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
            {isFa ? 'سنجش شبانه سنسور' : 'Wearable Telemetry'}
          </span>
        </div>

        <div className="text-[30px] font-black text-[var(--label)] tracking-tight">
          {currentCfg.heroReading}
        </div>
        <p className="m-0 mt-1.5 text-[12px] font-medium text-[var(--label-2)] leading-relaxed">
          {currentCfg.heroSub}
        </p>
      </div>

      {/* 4. Historical Trend Chart with Period Tabs */}
      <div className="card p-5 mb-4 rounded-3xl bg-[var(--surface)] border border-black/[0.06] dark:border-white/[0.08] shadow-xs">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Icon name="chart" style={{ fontSize: 16, color: currentCfg.color }} />
            <span className="text-[13.5px] font-black text-[var(--label)]">
              {isFa ? 'روند تاریخی شاخص' : 'Historical Trend'}
            </span>
          </div>

          {/* Period Selector Tabs */}
          <div className="flex items-center p-1 rounded-2xl bg-[var(--surface-2)] gap-1">
            <button
              type="button"
              onClick={() => setSelectedPeriod('week')}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
                selectedPeriod === 'week'
                  ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-2xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {isFa ? 'هفته' : 'Week'}
            </button>
            <button
              type="button"
              onClick={() => setSelectedPeriod('month')}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
                selectedPeriod === 'month'
                  ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-2xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {isFa ? 'ماه' : 'Month'}
            </button>
            <button
              type="button"
              onClick={() => setSelectedPeriod('sixMonths')}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
                selectedPeriod === 'sixMonths'
                  ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-2xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {isFa ? '۶ ماه' : '6 Months'}
            </button>
          </div>
        </div>

        {/* Recharts Area Canvas */}
        <div className="h-44 w-full pt-2" dir="ltr">
          {!hasData || !trendSeries.some(point => point.value != null) ? (
            <div className="h-full w-full rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-4 text-center bg-slate-50/50 dark:bg-slate-800/40">
              <span className="text-[11px] font-bold text-slate-900 dark:text-white">
                {isFa ? 'داده‌ای برای روند تاریخی ثبت نشده است' : 'No historical data recorded for this metric'}
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                {isFa ? 'ساعت هوشمند را برای همگام‌سازی خواب متصل کنید' : 'Connect wearable to sync sleep telemetry'}
              </span>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendSeries} margin={{ top: 8, right: 10, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id={`grad-page-${metricId}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={currentCfg.color} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={currentCfg.color} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                <XAxis
                  dataKey="label"
                  interval={isFa && selectedPeriod === 'week' ? 0 : undefined}
                  reversed={isFa && selectedPeriod !== 'sixMonths'}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10, fill: 'var(--label-2)' }}
                />
                <YAxis
                  domain={sample ? [50, 100] : [0, 'auto']}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 9.5, fill: 'var(--label-2)' }}
                  tickFormatter={val => toPersianDigits(val)}
                  width={32}
                />
                <Tooltip content={<MetricCustomTooltip isFa={isFa} />} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={currentCfg.color}
                  strokeWidth={2.5}
                  fill={`url(#grad-page-${metricId})`}
                  activeDot={{ r: 5, fill: currentCfg.color, stroke: '#ffffff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 5. AI Clinical & Athletic Assistant Insight Card */}
      {sample && <div className="card p-5 mb-4 rounded-3xl bg-purple-500/[0.06] dark:bg-purple-500/10 border border-purple-500/15 space-y-2.5">
        <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
          <Icon name="sparkles" style={{ fontSize: 17 }} />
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
              onClick={() => toast?.(isFa ? 'برنامه خواب با موفقیت تنظیم شد' : 'Sleep plan updated')}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 text-white text-[12.5px] font-black cursor-pointer active:scale-[0.98] transition-all shadow-xs"
            >
              {currentCfg.assistantAction}
            </button>
          </div>
        )}
      </div>}

      {/* 6. Physiological & Educational Science Card */}
      <HealthEducationalCard
        title={currentCfg.scienceHeadline || (isFa ? 'دانشنامه فیزیولوژی خواب' : 'Sleep Physiology Guide')}
        subtitle={isFa ? 'راهنمای علمی مراحل خواب و ریکاوری' : 'Clinical sleep stages & neuro-recovery guide'}
        icon="bookOpen"
        tone="purple"
        items={[
          {
            id: 'sleep-science',
            title: currentCfg.scienceHeadline || (isFa ? 'مبانی بالینی خواب' : 'Clinical Science'),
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
