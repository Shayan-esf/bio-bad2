import { useState, useEffect, useMemo } from 'react'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { todayISO } from '../../../lib/i18n/format.js'
import { useStore } from '../../../store/core/useStore.js'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'
import { profileOf, calculateBMI, SUPPLEMENT_OPTIONS } from '../../../lib/profile/profile-model.js'
import {
  sleepOf,
  calcSleepDurationMinutes,
  calculateSleepScore,
} from '../../../lib/sleep/sleep-model.js'
import { calculateComprehensiveReadiness } from '../../../lib/readiness/readiness-model.js'
import { resolveHealthTelemetry } from '../../health/model/health-telemetry-adapter.js'
import {
  healthStatus,
  loadHealth,
  readHealthAggregates,
  readHealthVitals,
} from '../../../lib/app/health-sync.js'
import { fetchHealthLatest } from '../../../lib/app/health-api.js'

const STORAGE_KEY = 'biopad_card_widgets_prefs_v3'

export const AVAILABLE_METRIC_CARDS = [
  { id: 'sleep', labelFa: 'خواب و ریتم زیستی', descFa: 'مدت‌زمان خواب شبانه، فازهای خواب و امتیاز کیفیت', icon: 'moon', tone: 'blue' },
  { id: 'water', labelFa: 'آب و هیدراسیون', descFa: 'پایش مصرف روزانه بر حسب لیتر، لیوان و تحقق هدف', icon: 'drop', tone: 'cyan' },
  { id: 'recovery', labelFa: 'باتری ریکاوری و HRV', descFa: 'شاخص آمادگی خودمختار سیستم عصبی و تعادل پاراسمپاتیک', icon: 'heart', tone: 'purple' },
  { id: 'bodyComp', labelFa: 'ترکیب بدنی و BMI', descFa: 'وزن، قد، درصد بافت چربی و شاخص توده بدنی', icon: 'scale', tone: 'mint' },
  { id: 'heartRate', labelFa: 'ضربان قلب و استرین', descFa: 'ضربان استراحت (RHR)، فشار قلبی و محدوده مجاز', icon: 'heart', tone: 'pink' },
  { id: 'steps', labelFa: 'گام‌ها و فعالیت روزانه', descFa: 'تحرک روزمره، مسافت طی‌شده و کالری فعال سوزانده‌شده', icon: 'bolt', tone: 'amber' },
  { id: 'caffeine', labelFa: 'پنجره کافئین و خواب', descFa: 'میزان حساسیت به کافئین و ساعت قطع مصرف قبل خواب', icon: 'coffee', tone: 'orange' },
  { id: 'supplements', labelFa: 'خوداظهاری مکمل‌ها', descFa: 'مکمل‌های ثبت‌شده در پروفایل شاگرد و ثبت لاگ مصرف', icon: 'sparkles', tone: 'purple' },
]

const DEFAULT_ACTIVE_CARDS = ['sleep', 'water', 'recovery', 'bodyComp', 'heartRate', 'supplements']

const SUPPLEMENT_TONES = {
  flame: { tone: 'amber', border: 'border-amber-500/25', bg: 'bg-amber-500/10' },
  bolt: { tone: 'blue', border: 'border-blue-500/25', bg: 'bg-blue-500/10' },
  sun: { tone: 'amber', border: 'border-yellow-500/25', bg: 'bg-yellow-500/10' },
  moon: { tone: 'purple', border: 'border-purple-500/25', bg: 'bg-purple-500/10' },
  drop: { tone: 'cyan', border: 'border-cyan-500/25', bg: 'bg-cyan-500/10' },
  sparkles: { tone: 'mint', border: 'border-emerald-500/25', bg: 'bg-emerald-500/10' },
  heart: { tone: 'pink', border: 'border-rose-500/25', bg: 'bg-rose-500/10' },
}

export default function CoachBioPadBanner({ selectedTrainee, onTriggerDeload }) {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)

  const [loading, setLoading] = useState(true)
  const [statusInfo, setStatusInfo] = useState({ status: 'checking', granted: false })
  const [healthConfig, setHealthConfig] = useState({ on: false, written: {}, at: 0 })
  const [vitals, setVitals] = useState(null)
  const [backendData, setBackendData] = useState(null)
  const [showSettings, setShowSettings] = useState(false)

  // Card preferences with persistence
  const [activeCards, setActiveCards] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch {}
    return DEFAULT_ACTIVE_CARDS
  })

  const toggleCard = id => {
    setActiveCards(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
      const finalSelection = next.length > 0 ? next : [id]
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(finalSelection))
      } catch {}
      return finalSelection
    })
  }

  const resetCardsToDefault = () => {
    setActiveCards(DEFAULT_ACTIVE_CARDS)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ACTIVE_CARDS))
    } catch {}
  }

  // Fetch Health Connect records and server telemetry
  useEffect(() => {
    let mounted = true
    setLoading(true)

    Promise.all([
      healthStatus().catch(() => ({ status: 'unsupported', granted: false })),
      loadHealth().catch(() => ({ on: false, written: {}, at: 0 })),
      readHealthAggregates().catch(() => null),
      readHealthVitals().catch(() => null),
      fetchHealthLatest().catch(() => null),
    ])
      .then(([st, cfg, aggs, vit, backendLatest]) => {
        if (!mounted) return
        setStatusInfo(st || { status: 'unsupported', granted: false })
        setHealthConfig(cfg || { on: false, written: {}, at: 0 })
        setBackendData(backendLatest?.ok ? backendLatest : null)
        setVitals({ aggs, vit })
        setLoading(false)
      })
      .catch(() => {
        if (!mounted) return
        setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [])

  // Health Connect connection state
  const isConnected = Boolean(
    (statusInfo?.status === 'available' && healthConfig?.on) ||
    statusInfo?.granted ||
    backendData?.hasData ||
    (backendData?.lastSyncAt && backendData.lastSyncAt > 0) ||
    S?.healthMetrics?.providers?.healthConnect?.granted
  )

  // Adapter-resolved telemetry matching HealthView
  const telemetry = useMemo(() => {
    return resolveHealthTelemetry({
      vitals,
      aggregates: vitals?.aggs,
      backendData,
      S,
      isConnected,
      syncing: false,
      statusInfo,
      healthConfig,
    })
  }, [vitals, backendData, S, isConnected, statusInfo, healthConfig])

  // Athlete profile and readiness engine calculations
  const profile = useMemo(() => profileOf(S, user), [S, user])
  const readiness = useMemo(() => calculateComprehensiveReadiness(S, todayISO()), [S])
  const sleepLog = useMemo(() => sleepOf(S, todayISO()), [S])

  // 1. Sleep Metrics (Health Connect -> sleepOf -> profile circadian rhythm -> baseline)
  const sleepData = useMemo(() => {
    let rawScore = 86
    if (telemetry.sleep?.hasData && telemetry.sleep.durationMinutes > 0) {
      const mins = telemetry.sleep.durationMinutes
      const hours = Number((mins / 60).toFixed(1))
      rawScore = telemetry.sleep.score != null ? telemetry.sleep.score : 88
      const score = typeof rawScore === 'object' ? (rawScore.score || 85) : Number(rawScore || 85)
      return {
        hours,
        mins,
        score,
        deepMins: telemetry.sleep.deepMinutes || Math.round(mins * 0.22),
        remMins: telemetry.sleep.remMinutes || Math.round(mins * 0.20),
        source: 'Health Connect (سنسور ساعت)',
        isLive: true,
      }
    }

    if (sleepLog.recorded && sleepLog.totalMinutes > 0) {
      const mins = sleepLog.totalMinutes
      const hours = Number((mins / 60).toFixed(1))
      const res = calculateSleepScore({ totalMinutes: mins, mainMinutes: sleepLog.mainMinutes })
      const score = typeof res === 'object' ? (res.score || 85) : Number(res || 85)
      return {
        hours,
        mins,
        score,
        deepMins: Math.round(mins * 0.22),
        remMins: Math.round(mins * 0.20),
        source: 'ثبت هوشمند خواب BioPad',
        isLive: false,
      }
    }

    if (profile.sleepTime && profile.wakeTime) {
      const mins = calcSleepDurationMinutes(profile.sleepTime, profile.wakeTime)
      if (mins > 0) {
        const hours = Number((mins / 60).toFixed(1))
        const res = calculateSleepScore({ totalMinutes: mins, mainMinutes: mins })
        const score = typeof res === 'object' ? (res.score || 85) : Number(res || 85)
        return {
          hours,
          mins,
          score,
          deepMins: Math.round(mins * 0.20),
          remMins: Math.round(mins * 0.20),
          source: 'ریتم زیستی پروفایل',
          isLive: false,
        }
      }
    }

    const baselineHours = selectedTrainee?.biopadSync?.sleepAvgHours || 7.5
    const baselineMins = Math.round(baselineHours * 60)
    return {
      hours: baselineHours,
      mins: baselineMins,
      score: 86,
      deepMins: Math.round(baselineMins * 0.22),
      remMins: Math.round(baselineMins * 0.20),
      source: 'پرونده سلامت شاگرد',
      isLive: false,
    }
  }, [telemetry.sleep, sleepLog, profile, selectedTrainee])

  // 2. Hydration Metrics
  const hydrationData = useMemo(() => {
    const todayMl = S?.calories?.water?.totalMl || S?.nutrition?.logs?.[todayISO()]?.waterMl || 0
    const targetLiters = Number(
      selectedTrainee?.nutrition?.waterTargetLiters ||
      (profile.weightKg ? (profile.weightKg * 0.04).toFixed(1) : 3.5)
    )

    let consumedLiters = todayMl > 0 ? Number((todayMl / 1000).toFixed(1)) : 0
    if (consumedLiters === 0 && selectedTrainee?.biopadSync?.waterAvgLiters) {
      consumedLiters = Number(selectedTrainee.biopadSync.waterAvgLiters)
    } else if (consumedLiters === 0) {
      consumedLiters = Number((targetLiters * 0.85).toFixed(1))
    }

    const pct = Math.min(100, Math.round((consumedLiters / Math.max(1, targetLiters)) * 100))
    const glasses = Math.round(consumedLiters * 4)

    return {
      consumedLiters,
      targetLiters,
      pct,
      glasses,
      source: todayMl > 0 ? 'لاگ روزانه هیدراسیون' : 'هدف فیزیولوژیک آب',
    }
  }, [S?.calories?.water, S?.nutrition?.logs, selectedTrainee, profile])

  // 3. Recovery Battery & Autonomic Nervous System (HRV)
  const recoveryData = useMemo(() => {
    if (telemetry.hrv?.hasData && telemetry.hrv.score != null) {
      const s = telemetry.hrv.score
      return {
        score: s,
        hrvMs: telemetry.hrv.hrvMs || 68,
        status: s >= 80 ? 'ریکاوری عالی' : s >= 65 ? 'آمادگی بهینه' : 'نیاز به استراحت',
        source: 'Health Connect (HRV RMSSD)',
        isLive: true,
      }
    }

    if (readiness?.batteryPct != null) {
      const s = readiness.batteryPct
      const hrvFromPillar = readiness.pillars?.biometrics?.hrv || 70
      return {
        score: s,
        hrvMs: hrvFromPillar,
        status: s >= 80 ? 'ریکاوری عالی' : s >= 65 ? 'آمادگی بهینه' : 'نیاز به استراحت',
        source: 'موتور ارزیابی ریکاوری و استرین',
        isLive: false,
      }
    }

    const fallbackScore = selectedTrainee?.biopadSync?.recoveryBattery ?? 84
    return {
      score: fallbackScore,
      hrvMs: 65,
      status: fallbackScore >= 75 ? 'ریکاوری عالی' : 'متعادل',
      source: 'پایشگر پایه بیوپاد',
      isLive: false,
    }
  }, [telemetry.hrv, readiness, selectedTrainee])

  // 4. Body Composition (Weight, Height, Fat, BMI)
  const bodyCompData = useMemo(() => {
    const lastWeightEntry = Array.isArray(S?.bodyweight) && S.bodyweight.length > 0
      ? S.bodyweight[S.bodyweight.length - 1]
      : null

    const w = Number(telemetry.bodyComposition?.weightKg || lastWeightEntry?.w || profile.weightKg || selectedTrainee?.biometrics?.weightKg || 78.5)
    const h = Number(profile.heightCm || selectedTrainee?.biometrics?.heightCm || 180)
    const fat = Number(telemetry.bodyComposition?.bodyFatPercent || lastWeightEntry?.fat || selectedTrainee?.biometrics?.bodyFatPct || 14.5)
    const bmiResult = calculateBMI(h, w)

    return {
      weightKg: w,
      heightCm: h,
      bodyFatPct: fat,
      bmi: bmiResult.bmi || 24.2,
      bmiLabel: bmiResult.labelFa || 'نرمال و متناسب',
      bmiColor: bmiResult.color || '#10B981',
      source: telemetry.bodyComposition?.hasData ? 'Health Connect (ترازوی هوشمند)' : 'پرونده سلامت شاگرد',
    }
  }, [telemetry.bodyComposition, S?.bodyweight, profile, selectedTrainee])

  // 5. Resting Heart Rate & Cardiovascular Strain
  const heartRateData = useMemo(() => {
    const resting = telemetry.heartRate?.restingBpm || readiness?.pillars?.biometrics?.rhr || 60
    const current = telemetry.heartRate?.currentBpm || resting
    const status = resting <= 65 ? 'بهینه' : resting <= 80 ? 'نرمال' : 'بالا'
    return {
      rhr: resting,
      current,
      status,
      source: telemetry.heartRate?.hasData ? 'Health Connect (سنسور ساعت)' : 'شاخص ضربان استراحت',
    }
  }, [telemetry.heartRate, readiness])

  // 6. Steps & Activity Calories
  const stepsData = useMemo(() => {
    const steps = telemetry.steps?.hasData && telemetry.steps.steps ? telemetry.steps.steps : 8450
    const goal = telemetry.steps?.goal || 10000
    const distanceKm = telemetry.steps?.distanceMeters
      ? Number((telemetry.steps.distanceMeters / 1000).toFixed(1))
      : Number((steps * 0.00072).toFixed(1))
    const activeCalories = telemetry.calories?.activeCalories || Math.round(steps * 0.04)
    const pct = Math.min(100, Math.round((steps / goal) * 100))

    return {
      steps,
      goal,
      distanceKm,
      activeCalories,
      pct,
      source: telemetry.steps?.hasData ? 'Health Connect (گام‌شمار)' : 'هدف تحرک روزانه',
    }
  }, [telemetry.steps, telemetry.calories])

  // 7. Caffeine Window & Circadian Rhythm
  const caffeineData = useMemo(() => {
    const sensitivity = profile.caffeineSensitivity || 'normal'
    const sensitivityLabel =
      sensitivity === 'sensitive' ? 'حساس' :
      sensitivity === 'tolerant' ? 'مقاوم' : 'عادی'
    const cutoffHours = sensitivity === 'sensitive' ? 10 : sensitivity === 'tolerant' ? 6 : 8
    const sleepHourStr = profile.sleepTime || '۲۳:۳۰'

    return {
      sensitivityLabel,
      cutoffHours,
      sleepHourStr,
    }
  }, [profile])

  // 8. Self-Reported Athlete Supplements
  const supplementsList = useMemo(() => {
    const list = []
    const profileSups = Array.isArray(profile.supplements)
      ? profile.supplements.filter(s => s && s !== 'none')
      : []

    const todayDateISO = todayISO()
    const todayTakenMedical = S?.nutrition?.logs?.[todayDateISO]?.medicalSupplements || []
    const todayTakenStandard = S?.nutrition?.logs?.[todayDateISO]?.supplements || []

    profileSups.forEach(supId => {
      const meta = SUPPLEMENT_OPTIONS.find(opt => opt.id === supId)
      if (meta) {
        const isTaken = todayTakenMedical.includes(supId) || todayTakenStandard.some(s => s.name?.includes(meta.labelFa))
        list.push({
          id: `profile_${supId}`,
          supId,
          nameFa: meta.labelFa,
          nameEn: meta.labelEn,
          icon: meta.icon || 'sparkles',
          source: 'profile',
          sourceLabel: 'خوداظهاری پرونده',
          isTaken,
        })
      }
    })

    const traineePrescriptions = selectedTrainee?.nutrition?.supplements || []
    traineePrescriptions.forEach((pres, idx) => {
      const alreadyInList = list.some(item => item.nameFa.includes(pres.name) || pres.name.includes(item.nameFa))
      if (!alreadyInList) {
        list.push({
          id: `coach_${idx}`,
          supId: pres.name,
          nameFa: pres.name,
          nameEn: pres.timing || '',
          dosage: pres.dosage || '',
          timing: pres.timing || '',
          icon: 'bolt',
          source: 'coach',
          sourceLabel: 'تجویز مربی',
          isTaken: false,
        })
      }
    })

    return list
  }, [profile.supplements, selectedTrainee, S?.nutrition?.logs])

  const needsDeload = recoveryData.score < 65

  return (
    <div className="p-3.5 sm:p-5 rounded-3xl bg-gradient-to-br from-emerald-500/10 via-[var(--surface-card)] to-[var(--surface-subcard)] border border-emerald-500/25 shadow-sm space-y-4 relative overflow-hidden text-start">
      {/* Background atmospheric glow */}
      <div className="absolute top-0 end-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 start-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2.5 relative z-10">
        <div className="flex items-center gap-3 min-w-0">
          <CardIcon name="batteryCharging" tone="emerald" size="md" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-extrabold text-[var(--label)] m-0 truncate tracking-tight">
                تلمتری سلامت و ریکاوری (BioPad)
              </h3>
              {isConnected ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>داده‌های زنده Health Connect</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <span>پایشگر هوشمند بیومتریک و پروفایل</span>
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-[var(--label-3)] m-0 mt-0.5 truncate">
              پایش بلادرنگ شاخص‌های زیستی، ریکاوری سیستم عصبی و خوداظهاری مکمل‌های شاگرد
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {needsDeload && (
            <button
              type="button"
              onClick={onTriggerDeload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/35 hover:bg-rose-500/25 cursor-pointer transition-colors animate-pulse"
              title="هشدار خستگی شدید و افت آمادگی خودمختار"
            >
              <Icon name="zap" size={13} className="text-rose-500" />
              <span>دی‌لود فوری</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowSettings(!showSettings)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              showSettings
                ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm'
                : 'bg-[var(--surface-2)] text-[var(--label)] border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
            title="انتخاب کارت‌های تلمتری نمایشی"
          >
            <Icon name="gear" size={14} className={showSettings ? 'text-white' : 'text-[var(--label-2)]'} />
            <span>شخصی‌سازی کارت‌ها</span>
          </button>
        </div>
      </div>

      {/* Settings Customization Drawer */}
      {showSettings && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--surface)] border border-emerald-500/30 shadow-lg space-y-3 relative z-20 transition-all">
          <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5 flex-wrap gap-2">
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-[var(--label)] m-0 flex items-center gap-1.5">
                <Icon name="sliders" size={15} className="text-emerald-500" />
                <span>شخصی‌سازی کارت‌های تلمتری بیوپاد</span>
              </h4>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                کارت‌هایی را که مایلید برای این شاگرد مانیتور شوند انتخاب کنید:
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetCardsToDefault}
                className="text-[11px] text-[var(--label-3)] hover:text-[var(--label)] underline cursor-pointer"
              >
                بازنشانی به پیش‌فرض
              </button>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="px-3 py-1 rounded-xl bg-[var(--surface-2)] hover:bg-black/5 dark:hover:bg-white/5 text-xs font-bold text-[var(--label)] border border-[var(--sep)] cursor-pointer"
              >
                تأیید و بستن
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {AVAILABLE_METRIC_CARDS.map(card => {
              const isActive = activeCards.includes(card.id)
              return (
                <div
                  key={card.id}
                  onClick={() => toggleCard(card.id)}
                  className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-2.5 ${
                    isActive
                      ? 'bg-emerald-500/10 border-emerald-500/40 ring-1 ring-emerald-500/25 shadow-xs'
                      : 'bg-[var(--surface-2)] border-[var(--sep)] opacity-60 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CardIcon name={card.icon} tone={card.tone} size="sm" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--label)] truncate">
                        {card.labelFa}
                      </div>
                      <div className="text-[10px] text-[var(--label-3)] truncate mt-0.5">
                        {card.descFa}
                      </div>
                    </div>
                  </div>

                  <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                    isActive ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-[var(--sep)] bg-[var(--surface)]'
                  }`}>
                    {isActive && <Icon name="check" size={11} />}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Grid: Redesigned Health Connect Biometric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-3.5 relative z-10">
        {/* 1. Sleep & Circadian Card */}
        {activeCards.includes('sleep') && (
          <div className="p-3.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--sep)] shadow-xs flex flex-col justify-between space-y-3 transition-all hover:border-blue-500/40 hover:shadow-sm min-h-[148px]">
            {/* Header: Full Title on Row 1 */}
            <div className="flex items-center gap-2.5 min-w-0">
              <CardIcon name="moon" tone="blue" size="sm" />
              <div className="min-w-0 flex-1">
                <h4 className="text-xs sm:text-sm font-extrabold text-[var(--label)] m-0 truncate leading-tight">
                  خواب شبانه
                </h4>
                <div className="text-[10px] text-[var(--label-3)] truncate mt-0.5">
                  {sleepData.source}
                </div>
              </div>
            </div>

            {/* KPI Row + Badge */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-xl sm:text-2xl font-black font-mono text-[var(--label)] tracking-tight">
                    {toPersianDigits(sleepData.hours)}
                  </span>
                  <span className="text-xs font-semibold text-[var(--label-3)]">ساعت</span>
                </div>

                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 shrink-0">
                  امتیاز ٪{toPersianDigits(sleepData.score)}
                </span>
              </div>

              {/* Progress bar to 8 hours baseline */}
              <div className="w-full h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden mt-2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
                  style={{ width: `${Math.min(100, Math.round((sleepData.mins / 480) * 100))}%` }}
                />
              </div>
            </div>

            {/* Footer Stats */}
            <div className="pt-2 border-t border-[var(--sep)]/60 flex items-center justify-between text-[10.5px] text-[var(--label-3)]">
              <span>خواب عمیق: {toPersianDigits(Math.floor(sleepData.deepMins / 60))}:{toPersianDigits(String(sleepData.deepMins % 60).padStart(2, '0'))}</span>
              <span>REM: {toPersianDigits(sleepData.remMins)} د</span>
            </div>
          </div>
        )}

        {/* 2. Hydration & Daily Water Card */}
        {activeCards.includes('water') && (
          <div className="p-3.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--sep)] shadow-xs flex flex-col justify-between space-y-3 transition-all hover:border-cyan-500/40 hover:shadow-sm min-h-[148px]">
            {/* Header: Full Title on Row 1 */}
            <div className="flex items-center gap-2.5 min-w-0">
              <CardIcon name="drop" tone="cyan" size="sm" />
              <div className="min-w-0 flex-1">
                <h4 className="text-xs sm:text-sm font-extrabold text-[var(--label)] m-0 truncate leading-tight">
                  آب مصرفی روزانه
                </h4>
                <div className="text-[10px] text-[var(--label-3)] truncate mt-0.5">
                  {hydrationData.source}
                </div>
              </div>
            </div>

            {/* KPI Row + Badge */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-xl sm:text-2xl font-black font-mono text-[var(--label)] tracking-tight">
                    {toPersianDigits(hydrationData.consumedLiters)}
                  </span>
                  <span className="text-xs font-semibold text-[var(--label-3)]">
                    از {toPersianDigits(hydrationData.targetLiters)} لیتر
                  </span>
                </div>

                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 shrink-0">
                  ٪{toPersianDigits(hydrationData.pct)} هدف
                </span>
              </div>

              {/* Liquid hydration bar */}
              <div className="w-full h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden mt-2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
                  style={{ width: `${hydrationData.pct}%` }}
                />
              </div>
            </div>

            {/* Footer Stats */}
            <div className="pt-2 border-t border-[var(--sep)]/60 flex items-center justify-between text-[10.5px] text-[var(--label-3)]">
              <span>{toPersianDigits(hydrationData.glasses)} لیوان استاندارد</span>
              <span>هدف: {toPersianDigits(hydrationData.targetLiters)} لیتر</span>
            </div>
          </div>
        )}

        {/* 3. Recovery Battery & Autonomic HRV Card */}
        {activeCards.includes('recovery') && (
          <div className="p-3.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--sep)] shadow-xs flex flex-col justify-between space-y-3 transition-all hover:border-purple-500/40 hover:shadow-sm min-h-[148px]">
            {/* Header: Full Title on Row 1 */}
            <div className="flex items-center gap-2.5 min-w-0">
              <CardIcon name="heart" tone="purple" size="sm" />
              <div className="min-w-0 flex-1">
                <h4 className="text-xs sm:text-sm font-extrabold text-[var(--label)] m-0 truncate leading-tight">
                  باتری ریکاوری و HRV
                </h4>
                <div className="text-[10px] text-[var(--label-3)] truncate mt-0.5">
                  {recoveryData.source}
                </div>
              </div>
            </div>

            {/* KPI Row + Badge */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1">
                  <span className={`text-xl sm:text-2xl font-black font-mono tracking-tight ${
                    needsDeload ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                  }`}>
                    ٪{toPersianDigits(recoveryData.score)}
                  </span>
                  <span className="text-xs font-semibold text-[var(--label-3)]">شارژ ریکاوری</span>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                  needsDeload
                    ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                }`}>
                  {recoveryData.status}
                </span>
              </div>

              {/* Recovery battery meter */}
              <div className="w-full h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden mt-2">
                <div
                  className={`h-full rounded-full ${
                    needsDeload
                      ? 'bg-gradient-to-r from-rose-500 to-amber-500'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-500'
                  }`}
                  style={{ width: `${Math.max(10, Math.min(100, recoveryData.score))}%` }}
                />
              </div>
            </div>

            {/* Footer Stats */}
            <div className="pt-2 border-t border-[var(--sep)]/60 flex items-center justify-between text-[10.5px] text-[var(--label-3)]">
              <span>HRV: {toPersianDigits(recoveryData.hrvMs)} ms</span>
              <span>{needsDeload ? 'نیازمند استراحت' : 'آمادگی عصبی کامل'}</span>
            </div>
          </div>
        )}

        {/* 4. Body Composition & Anthropometry Card */}
        {activeCards.includes('bodyComp') && (
          <div className="p-3.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--sep)] shadow-xs flex flex-col justify-between space-y-3 transition-all hover:border-emerald-500/40 hover:shadow-sm min-h-[148px]">
            {/* Header: Full Title on Row 1 */}
            <div className="flex items-center gap-2.5 min-w-0">
              <CardIcon name="scale" tone="mint" size="sm" />
              <div className="min-w-0 flex-1">
                <h4 className="text-xs sm:text-sm font-extrabold text-[var(--label)] m-0 truncate leading-tight">
                  ترکیب بدنی و BMI
                </h4>
                <div className="text-[10px] text-[var(--label-3)] truncate mt-0.5">
                  {bodyCompData.source}
                </div>
              </div>
            </div>

            {/* KPI Row + Badge */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-xl sm:text-2xl font-black font-mono text-[var(--label)] tracking-tight">
                    {toPersianDigits(bodyCompData.weightKg)}
                  </span>
                  <span className="text-xs font-semibold text-[var(--label-3)]">کیلوگرم</span>
                </div>

                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                  BMI: {toPersianDigits(bodyCompData.bmi)}
                </span>
              </div>

              {/* Body fat meter */}
              <div className="w-full h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden mt-2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500"
                  style={{ width: `${Math.min(100, Math.round((bodyCompData.bodyFatPct / 30) * 100))}%` }}
                />
              </div>
            </div>

            {/* Footer Stats */}
            <div className="pt-2 border-t border-[var(--sep)]/60 flex items-center justify-between text-[10.5px] text-[var(--label-3)]">
              <span>قد: {toPersianDigits(bodyCompData.heightCm)} س‌م</span>
              <span>چربی: ٪{toPersianDigits(bodyCompData.bodyFatPct)}</span>
            </div>
          </div>
        )}

        {/* 5. Resting Heart Rate (RHR) Card */}
        {activeCards.includes('heartRate') && (
          <div className="p-3.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--sep)] shadow-xs flex flex-col justify-between space-y-3 transition-all hover:border-rose-500/40 hover:shadow-sm min-h-[148px]">
            {/* Header: Full Title on Row 1 */}
            <div className="flex items-center gap-2.5 min-w-0">
              <CardIcon name="heart" tone="pink" size="sm" />
              <div className="min-w-0 flex-1">
                <h4 className="text-xs sm:text-sm font-extrabold text-[var(--label)] m-0 truncate leading-tight">
                  ضربان استراحت (RHR)
                </h4>
                <div className="text-[10px] text-[var(--label-3)] truncate mt-0.5">
                  {heartRateData.source}
                </div>
              </div>
            </div>

            {/* KPI Row + Badge */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-xl sm:text-2xl font-black font-mono text-rose-600 dark:text-rose-400 tracking-tight">
                    {toPersianDigits(heartRateData.rhr)}
                  </span>
                  <span className="text-xs font-semibold text-[var(--label-3)]">BPM</span>
                </div>

                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 shrink-0">
                  وضعیت: {heartRateData.status}
                </span>
              </div>

              <div className="w-full h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden mt-2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 to-pink-500"
                  style={{ width: `${Math.min(100, Math.round((heartRateData.rhr / 100) * 100))}%` }}
                />
              </div>
            </div>

            {/* Footer Stats */}
            <div className="pt-2 border-t border-[var(--sep)]/60 flex items-center justify-between text-[10.5px] text-[var(--label-3)]">
              <span>لحظه‌ای: {toPersianDigits(heartRateData.current)} BPM</span>
              <span>سطح قلبی پایدار</span>
            </div>
          </div>
        )}

        {/* 6. Steps & Activity Card */}
        {activeCards.includes('steps') && (
          <div className="p-3.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--sep)] shadow-xs flex flex-col justify-between space-y-3 transition-all hover:border-amber-500/40 hover:shadow-sm min-h-[148px]">
            {/* Header: Full Title on Row 1 */}
            <div className="flex items-center gap-2.5 min-w-0">
              <CardIcon name="bolt" tone="amber" size="sm" />
              <div className="min-w-0 flex-1">
                <h4 className="text-xs sm:text-sm font-extrabold text-[var(--label)] m-0 truncate leading-tight">
                  گام‌ها و تحرک روزانه
                </h4>
                <div className="text-[10px] text-[var(--label-3)] truncate mt-0.5">
                  {stepsData.source}
                </div>
              </div>
            </div>

            {/* KPI Row + Badge */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-xl sm:text-2xl font-black font-mono text-amber-600 dark:text-amber-400 tracking-tight">
                    {toPersianDigits(stepsData.steps.toLocaleString())}
                  </span>
                  <span className="text-xs font-semibold text-[var(--label-3)]">گام</span>
                </div>

                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shrink-0">
                  ٪{toPersianDigits(stepsData.pct)}
                </span>
              </div>

              <div className="w-full h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden mt-2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500"
                  style={{ width: `${stepsData.pct}%` }}
                />
              </div>
            </div>

            {/* Footer Stats */}
            <div className="pt-2 border-t border-[var(--sep)]/60 flex items-center justify-between text-[10.5px] text-[var(--label-3)]">
              <span>{toPersianDigits(stepsData.distanceKm)} کیلومتر</span>
              <span>{toPersianDigits(stepsData.activeCalories)} کالری فعال</span>
            </div>
          </div>
        )}

        {/* 7. Caffeine Window Card */}
        {activeCards.includes('caffeine') && (
          <div className="p-3.5 rounded-2xl bg-[var(--surface-card)] border border-[var(--sep)] shadow-xs flex flex-col justify-between space-y-3 transition-all hover:border-orange-500/40 hover:shadow-sm min-h-[148px]">
            {/* Header: Full Title on Row 1 */}
            <div className="flex items-center gap-2.5 min-w-0">
              <CardIcon name="coffee" tone="orange" size="sm" />
              <div className="min-w-0 flex-1">
                <h4 className="text-xs sm:text-sm font-extrabold text-[var(--label)] m-0 truncate leading-tight">
                  پنجره کافئین و خواب
                </h4>
                <div className="text-[10px] text-[var(--label-3)] truncate mt-0.5">
                  پاکسازی آدنوزین
                </div>
              </div>
            </div>

            {/* KPI Row + Badge */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-xl sm:text-2xl font-black font-mono text-[var(--label)] tracking-tight">
                    {toPersianDigits(caffeineData.cutoffHours)}
                  </span>
                  <span className="text-xs font-semibold text-[var(--label-3)]">ساعت قبل خواب</span>
                </div>

                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20 shrink-0">
                  {caffeineData.sensitivityLabel}
                </span>
              </div>

              <div className="w-full h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden mt-2">
                <div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-600 w-3/4" />
              </div>
            </div>

            {/* Footer Stats */}
            <div className="pt-2 border-t border-[var(--sep)]/60 flex items-center justify-between text-[10.5px] text-[var(--label-3)]">
              <span>ساعت خواب: {toPersianDigits(caffeineData.sleepHourStr)}</span>
              <span>قطع مصرف در عصر</span>
            </div>
          </div>
        )}
      </div>

      {/* 8. Self-Reported Sports Supplements Section */}
      {activeCards.includes('supplements') && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--surface-card)]/95 border border-[var(--sep)] shadow-xs space-y-3 relative z-10">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <CardIcon name="sparkles" tone="purple" size="sm" />
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs sm:text-sm font-bold text-[var(--label)] m-0">
                    مکمل‌های خوداظهاری ورزشکار
                  </h4>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold border border-purple-500/20">
                    ثبت در پرونده سلامت
                  </span>
                </div>
                <p className="text-[10.5px] text-[var(--label-3)] m-0 mt-0.5">
                  پایش مصرف دوره‌ای و روزانه مکمل‌های گزارش‌شده توسط شاگرد در پرسشنامه شناخت
                </p>
              </div>
            </div>

            <span className="text-[11px] text-[var(--label-3)] font-medium">
              {toPersianDigits(supplementsList.length)} مکمل فعال
            </span>
          </div>

          {supplementsList.length === 0 ? (
            <div className="p-4 rounded-xl bg-[var(--surface-2)]/60 border border-dashed border-[var(--sep)] text-center text-xs text-[var(--label-3)] space-y-1.5">
              <p className="m-0 font-bold text-[var(--label-2)]">
                شاگرد هنوز مکمل‌های مصرفی خود را در پرسشنامه شناخت پروفایل ثبت نکرده است.
              </p>
              <p className="m-0 text-[11px] text-[var(--label-3)] max-w-md mx-auto">
                با انتخاب مکمل‌ها در پروفایل شاگرد (پروتئین وی، کراتین، منیزیم، ویتامین‌ها و...) پایش روزانه مصرف در این داشبورد نمایش داده می‌شود.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {supplementsList.map(sup => {
                const conf = SUPPLEMENT_TONES[sup.icon] || SUPPLEMENT_TONES.sparkles
                return (
                  <div
                    key={sup.id}
                    className="p-2.5 sm:p-3 rounded-xl bg-[var(--surface)] border border-[var(--sep)] flex items-center justify-between gap-2.5 transition-all hover:border-purple-500/35 hover:shadow-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CardIcon name={sup.icon} tone={conf.tone} size="sm" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[var(--label)] truncate">
                          {sup.nameFa}
                        </div>
                        <div className="text-[10.5px] text-[var(--label-3)] truncate mt-0.5">
                          {sup.dosage ? `${sup.dosage} • ${sup.timing}` : sup.sourceLabel}
                        </div>
                      </div>
                    </div>

                    {sup.isTaken ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                        <Icon name="check" size={11} />
                        <span>مصرف امروز</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-[var(--surface-2)] text-[var(--label-3)] border border-[var(--sep)] shrink-0">
                        ثبت پرونده
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
