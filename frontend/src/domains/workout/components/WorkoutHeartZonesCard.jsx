import { useState, useEffect, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang, t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { BiometricDonutChart } from '@shared/ui/charts/index.js'
import { fetchHealthRecords, HealthConnectModalSheet } from '@domains/health/index.js'

/**
 * 5 Standard Heart Rate Zones (Karvonen / Astrand model)
 */
export const WORKOUT_ZONES_DEF = [
  {
    id: 'z1',
    key: 'warmup',
    nameFa: 'زون ۱: گرم‌کردن و ریکاوری',
    nameEn: 'Zone 1: Warm-up & Recovery',
    shortFa: 'گرم‌کردن',
    shortEn: 'Warm-up',
    rangeFa: 'کمتر از ۱۰۰ BPM',
    rangeEn: '< 100 BPM',
    color: '#06B6D4',
    bg: 'rgba(6, 182, 212, 0.12)',
    descFa: 'آمادگی اولیه قلبی-عروقی و ریکاوری فعال'
  },
  {
    id: 'z2',
    key: 'fatBurn',
    nameFa: 'زون ۲: چربی‌سوزی بهینه',
    nameEn: 'Zone 2: Optimal Fat Burn',
    shortFa: 'چربی‌سوزی',
    shortEn: 'Fat Burn',
    rangeFa: '۱۰۰ تا ۱۲۵ BPM',
    rangeEn: '100 - 125 BPM',
    color: '#10B981',
    bg: 'rgba(16, 185, 129, 0.12)',
    descFa: 'حداکثر اکسیداسیون اسیدهای چرب و تقویت میتوکندری'
  },
  {
    id: 'z3',
    key: 'cardio',
    nameFa: 'زون ۳: هوازی و استقامت',
    nameEn: 'Zone 3: Aerobic Cardio',
    shortFa: 'هوازی',
    shortEn: 'Aerobic',
    rangeFa: '۱۲۵ تا ۱۵۰ BPM',
    rangeEn: '125 - 150 BPM',
    color: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.12)',
    descFa: 'بهبود راندمان تنفسی و توان پمپاژ خون'
  },
  {
    id: 'z4',
    key: 'anaerobic',
    nameFa: 'زون ۴: بی‌هوازی / آستانه لاکتات',
    nameEn: 'Zone 4: Anaerobic Threshold',
    shortFa: 'بی‌هوازی',
    shortEn: 'Anaerobic',
    rangeFa: '۱۵۰ تا ۱۷۰ BPM',
    rangeEn: '150 - 170 BPM',
    color: '#F97316',
    bg: 'rgba(249, 115, 22, 0.12)',
    descFa: 'افزایش آستانه تحمل لاکتات و توان عضلانی'
  },
  {
    id: 'z5',
    key: 'peak',
    nameFa: 'زون ۵: بیشینه و اوج فشار',
    nameEn: 'Zone 5: Peak Intensity',
    shortFa: 'بیشینه',
    shortEn: 'Peak',
    rangeFa: 'بیش از ۱۷۰ BPM',
    rangeEn: '> 170 BPM',
    color: '#EF4444',
    bg: 'rgba(239, 68, 68, 0.12)',
    descFa: 'حداکثر فشار سیستم قلبی و تمرینات پرشدت اینتروال'
  }
]

/**
 * Generate plausible mock zones based on workout duration
 */
function generateMockZones(durationSec = 3000) {
  const dMin = Math.max(10, Math.round(durationSec / 60))
  // Distribution typical of strength + hypertrophy workout
  const p1 = 0.15 // 15% warmup
  const p2 = 0.44 // 44% fat burn
  const p3 = 0.25 // 25% aerobic
  const p4 = 0.12 // 12% anaerobic
  const p5 = 0.04 // 4% peak

  const z1Min = Math.round(dMin * p1)
  const z2Min = Math.round(dMin * p2)
  const z3Min = Math.round(dMin * p3)
  const z4Min = Math.round(dMin * p4)
  const z5Min = Math.max(1, dMin - (z1Min + z2Min + z3Min + z4Min))

  return {
    avgBpm: 134,
    maxBpm: 174,
    minBpm: 88,
    activeCalories: Math.round(dMin * 6.5),
    zones: [
      { ...WORKOUT_ZONES_DEF[0], percent: 15, minutes: z1Min },
      { ...WORKOUT_ZONES_DEF[1], percent: 44, minutes: z2Min },
      { ...WORKOUT_ZONES_DEF[2], percent: 25, minutes: z3Min },
      { ...WORKOUT_ZONES_DEF[3], percent: 12, minutes: z4Min },
      { ...WORKOUT_ZONES_DEF[4], percent: 4, minutes: z5Min }
    ]
  }
}

export default function WorkoutHeartZonesCard({ workout }) {
  const isFa = baseLang(getLang()) === 'fa'
  const [loading, setLoading] = useState(true)
  const [realStats, setRealStats] = useState(null)
  const [showConnectModal, setShowConnectModal] = useState(false)

  // Detect developer, localhost or admin preview environment
  const isDevOrAdmin = useMemo(() => {
    if (typeof window === 'undefined') return false
    const h = window.location.hostname
    const p = window.location.port
    return h === 'localhost' || h === '127.0.0.1' || p === '5173' || window.location.search.includes('mock=1')
  }, [])

  const workoutDurationSec = useMemo(() => {
    if (workout?.end && workout?.start && workout.end > workout.start) {
      return Math.round((workout.end - workout.start) / 1000)
    }
    return 3000 // 50 min fallback
  }, [workout])

  // Fetch telemetry records for the exact workout time window
  useEffect(() => {
    let mounted = true
    const start = Number(workout?.start)
    const end = Number(workout?.end)

    if (!start || !end || end <= start) {
      setLoading(false)
      return
    }

    setLoading(true)
    fetchHealthRecords({
      type: 'heart_rate',
      fromTime: start,
      toTime: end,
      limit: 200
    })
      .then(res => {
        if (!mounted) return
        if (res?.ok && Array.isArray(res.records) && res.records.length > 5) {
          // Parse zones from real samples
          const records = res.records
          let sum = 0, minB = Infinity, maxB = -Infinity
          const counts = [0, 0, 0, 0, 0]

          for (const r of records) {
            const bpm = Number(r.bpm)
            if (Number.isFinite(bpm)) {
              sum += bpm
              if (bpm < minB) minB = bpm
              if (bpm > maxB) maxB = bpm
              if (bpm < 100) counts[0]++
              else if (bpm <= 125) counts[1]++
              else if (bpm <= 150) counts[2]++
              else if (bpm <= 170) counts[3]++
              else counts[4]++
            }
          }

          const total = records.length
          const dMin = Math.round(workoutDurationSec / 60)
          const zones = WORKOUT_ZONES_DEF.map((z, i) => {
            const pct = total > 0 ? Math.round((counts[i] / total) * 100) : 0
            const mins = Math.round((pct / 100) * dMin)
            return { ...z, percent: pct, minutes: mins }
          })

          setRealStats({
            avgBpm: Math.round(sum / total),
            minBpm: minB,
            maxBpm: maxB,
            activeCalories: Math.round(dMin * 6.8),
            zones
          })
        } else {
          setRealStats(null)
        }
      })
      .catch(() => {
        if (mounted) setRealStats(null)
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [workout, workoutDurationSec])

  // Determine active data source
  const hasRealData = Boolean(realStats && realStats.zones?.length)
  const isMockActive = !hasRealData && isDevOrAdmin
  const activeData = useMemo(() => {
    if (hasRealData) return realStats
    if (isMockActive) return generateMockZones(workoutDurationSec)
    return null
  }, [hasRealData, isMockActive, realStats, workoutDurationSec])

  // Find dominant zone
  const dominantZone = useMemo(() => {
    if (!activeData?.zones?.length) return null
    return [...activeData.zones].sort((a, b) => b.percent - a.percent)[0]
  }, [activeData])

  // Donut chart segments
  const donutSegments = useMemo(() => {
    if (!activeData?.zones?.length) return []
    return activeData.zones.map(z => ({
      id: z.id,
      color: z.color,
      percentage: z.percent,
      value: z.minutes,
      label: isFa ? z.nameFa : z.nameEn
    }))
  }, [activeData, isFa])

  // If loading
  if (loading) {
    return (
      <div className="card mb-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 animate-pulse text-start">
        <div className="h-5 w-48 bg-slate-200 dark:bg-slate-800 rounded-md mb-3" />
        <div className="h-28 bg-slate-100 dark:bg-slate-800/50 rounded-xl" />
      </div>
    )
  }

  // UNSYNCED / NO HEALTH CONNECT PRODUCTION STATE
  if (!activeData) {
    return (
      <div className="card mb-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 shadow-xs text-start">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
              <Icon name="heart" size={16} />
            </span>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white m-0">
              {isFa ? 'زون‌های ضربان قلب و چربی‌سوزی' : 'Heart Rate & Fat Burn Zones'}
            </h3>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500">
            Health Connect
          </span>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-white/10 text-center">
          <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-500 mx-auto mb-2 flex items-center justify-center">
            <Icon name="sensors" size={20} />
          </div>
          <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
            {isFa ? 'داده‌های ضربان قلب برای این تمرین همگام نشده است' : 'Heart rate telemetry not synced for this session'}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-3 leading-relaxed">
            {isFa
              ? 'برای مشاهده درصد زون‌های چربی‌سوزی، هوازی و کالری مصرفی، ساعت هوشمند خود را به Google Health Connect متصل کنید.'
              : 'Connect your smartwatch or fitness band to Health Connect to automatically see fat burn & cardio zones.'}
          </p>
          <button
            type="button"
            onClick={() => setShowConnectModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 active:scale-95 transition-all cursor-pointer shadow-xs"
          >
            <Icon name="sparkles" size={13} />
            <span>{isFa ? 'اتصال ساعت به Health Connect' : 'Connect Health Connect'}</span>
          </button>
        </div>

        <HealthConnectModalSheet
          isOpen={showConnectModal}
          onClose={() => setShowConnectModal(false)}
        />
      </div>
    )
  }

  // ACTIVE ZONES REPORT VIEW (REAL OR MOCK/ADMIN)
  return (
    <div className="card mb-4 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 shadow-xs text-start">
      {/* 1. Header Row */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
            <Icon name="heart" size={16} />
          </span>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white m-0 leading-tight">
              {isFa ? 'زون‌های ضربان قلب و چربی‌سوزی' : 'Heart Rate & Fat Burn Zones'}
            </h3>
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
              {isFa ? 'تحلیل راندمان مصرف چربی و شدت تمرین' : 'Metabolic burn & exertion distribution'}
            </span>
          </div>
        </div>

        {/* Source Badge */}
        {isMockActive ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span>{isFa ? 'شبیه‌ساز (Admin/Local)' : 'Mock Telemetry'}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Health Connect</span>
          </span>
        )}
      </div>

      {/* 2. Donut Chart + Core Metrics */}
      <div className="p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 mb-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* SVG Donut Component */}
        <BiometricDonutChart
          segments={donutSegments}
          size={116}
          strokeWidth={13}
          centerValue={activeData.avgBpm}
          centerLabel={`BPM ${isFa ? 'میانگین' : 'AVG'}`}
        />

        {/* Core KPI Metrics Grid */}
        <div className="grid grid-cols-3 gap-2 flex-1 w-full text-center">
          <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5">
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mb-0.5">
              {isFa ? 'بیشینه ضربان' : 'Peak BPM'}
            </div>
            <div className="text-sm font-black text-slate-900 dark:text-white">
              {toPersianDigits(activeData.maxBpm)} <span className="text-[9px] font-normal text-slate-400">bpm</span>
            </div>
          </div>

          <div className="p-2 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/50 dark:border-emerald-500/10">
            <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mb-0.5">
              {isFa ? 'زون چربی‌سوزی' : 'Fat Burn Zone'}
            </div>
            <div className="text-sm font-black text-emerald-700 dark:text-emerald-300">
              {toPersianDigits(activeData.zones[1]?.minutes || 0)} <span className="text-[9px] font-normal">{isFa ? 'دقیقه' : 'min'}</span>
            </div>
          </div>

          <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-white/5">
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mb-0.5">
              {isFa ? 'کالری فعال' : 'Active Cal'}
            </div>
            <div className="text-sm font-black text-slate-900 dark:text-white">
              {toPersianDigits(activeData.activeCalories)} <span className="text-[9px] font-normal text-slate-400">kcal</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bar Chart Breakdown for each of 5 zones */}
      <div className="space-y-2.5">
        {activeData.zones.map(z => (
          <div
            key={z.id}
            className="p-2.5 rounded-xl bg-slate-50/60 dark:bg-slate-800/30 border border-slate-200/40 dark:border-white/5 transition-all"
          >
            <div className="flex items-center justify-between text-xs mb-1.5">
              {/* Zone title & dot */}
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow-xs" style={{ backgroundColor: z.color }} />
                <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                  {isFa ? z.nameFa : z.nameEn}
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium hidden sm:inline">
                  ({isFa ? z.rangeFa : z.rangeEn})
                </span>
              </div>

              {/* Time & Percentage */}
              <div className="flex items-center gap-2 shrink-0 font-bold">
                <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                  {toPersianDigits(z.minutes)} {isFa ? 'دقیقه' : 'min'}
                </span>
                <span className="text-slate-900 dark:text-white font-black text-xs min-w-[28px] text-end">
                  {toPersianDigits(z.percent)}٪
                </span>
              </div>
            </div>

            {/* Horizontal Progress Bar */}
            <div className="w-full h-2 bg-slate-200/70 dark:bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.max(2, z.percent)}%`,
                  backgroundColor: z.color
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* 4. Insight Footer */}
      {dominantZone && (
        <div className="mt-3.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/50 dark:border-white/5 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <Icon name="sparkles" size={14} className="text-amber-500 shrink-0" />
          <span>
            {isFa
              ? `زون غالب این تمرین «${dominantZone.shortFa}» (${toPersianDigits(dominantZone.percent)}٪ زمان) بوده است؛ ${dominantZone.descFa}.`
              : `Primary focus was ${dominantZone.shortEn} (${dominantZone.percent}% of session); ${dominantZone.descFa}.`}
          </span>
        </div>
      )}
    </div>
  )
}
