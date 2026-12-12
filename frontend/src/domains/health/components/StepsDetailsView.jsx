import { useState, useEffect, useMemo, useRef } from 'react'
import { HEALTH_WEEKDAYS_FA, healthWeekDates } from '../lib/health-week.js'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import DateStrip from '@shared/ui/DateStrip.jsx'
import Icon from '@shared/ui/Icon.jsx'
import HealthDevModeBar from './HealthDevModeBar.jsx'
import {
  StepsGoalRingCard,
  StepsHourlyCard,
  StepsTrendCard,
  StepsStreakCard,
  StepsPaceCard,
  StepsBadgesCard,
  StepsLogSection,
  StepsEducationalCard,
  StepsShareModal,
  StepsGoalsModal,
} from '../features/steps-details/index.js'
import {
  STEPS_HOURLY_DEMO,
  STEPS_CADENCE_DEMO,
  STEPS_DAILY_BADGES,
  STEPS_MONTHLY_BADGES,
  STEPS_DEFAULT_LOG,
} from '../lib/steps/steps-helper.js'
import { evaluateStepsBadges } from '@domains/badges/index.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import HealthConnectReadings from './HealthConnectReadings.jsx'
import { fetchHealthDetailRecords } from '../platform/health-detail-data.js'
import {
  estimateMobilityFromSteps,
  getPhoneActivityStatus,
  requestPhoneActivityPermission,
  subscribePhoneSteps,
} from '../platform/phone-activity.js'
import { HEALTH_SAMPLE_STEPS_DETAIL } from '../lib/health-dev-samples.js'

export default function StepsDetailsView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const user = useStore((s) => s.user)
  const savedActivityGoals = useStore((s) => s.S?.goals?.activity)
  const update = useStore((s) => s.update)
  const toast = useUI((s) => s.toast)

  // Dev / Admin preview simulation mode
  const isDevAdmin =
    isLocalhost() ||
    Boolean(user?.admin) ||
    Boolean(user?.isLocalAdmin) ||
    (typeof window !== 'undefined' && window.location.search.includes('dev=1'))

  const [devMode, setDevMode] = useState(() => {
    try {
      return sessionStorage.getItem('biopod_health_dev_mode') || 'live'
    } catch {
      return 'live'
    }
  })

  const effectiveMode = !MOBILE && isDevAdmin ? devMode : 'live'

  const [currentIso, setCurrentIso] = useState(todayISO())
  const [showShareModal, setShowShareModal] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const [showGoalsModal, setShowGoalsModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const [reloadCounter, setReloadCounter] = useState(0)

  // Daily target goals state
  const goals = useMemo(() => ({
    steps: 10000,
    distance: 7,
    calories: 450,
    activeMinutes: 60,
    ...(savedActivityGoals || {}),
  }), [savedActivityGoals])

  // Telemetry backend responses
  const [stepsRecords, setStepsRecords] = useState(null)
  const [phoneStatus, setPhoneStatus] = useState(null)
  const [livePhoneSteps, setLivePhoneSteps] = useState(null)
  const [liveCadenceSpm, setLiveCadenceSpm] = useState(0)
  const cadenceTimerRef = useRef(null)
  const S = useStore((s) => s.S)
  const userLogs = effectiveMode === 'sample' ? STEPS_DEFAULT_LOG : []

  useEffect(() => {
    if (!MOBILE) return
    let mounted = true
    getPhoneActivityStatus().then((st) => {
      if (mounted) setPhoneStatus(st)
    }).catch(() => {})
    return () => { mounted = false }
  }, [reloadCounter])

  useEffect(() => {
    if (!MOBILE || effectiveMode !== 'live' || !phoneStatus?.available || currentIso !== todayISO()) {
      setLivePhoneSteps(null)
      setLiveCadenceSpm(0)
      return
    }
    return subscribePhoneSteps(({ steps, cadenceSpm }) => {
      if (steps != null) setLivePhoneSteps(Number(steps))
      if (cadenceSpm > 0) {
        setLiveCadenceSpm(cadenceSpm)
        if (cadenceTimerRef.current) clearTimeout(cadenceTimerRef.current)
        cadenceTimerRef.current = setTimeout(() => setLiveCadenceSpm(0), 6000)
      }
    })
  }, [effectiveMode, phoneStatus?.available, currentIso])

  useEffect(() => () => {
    if (cadenceTimerRef.current) clearTimeout(cadenceTimerRef.current)
  }, [])

  const handleRequestPhonePermission = async () => {
    const res = await requestPhoneActivityPermission()
    const nextStatus = await getPhoneActivityStatus().catch(() => null)
    if (nextStatus) setPhoneStatus(nextStatus)
    if (res?.granted) {
      setReloadCounter(c => c + 1)
      if (toast) toast(isFa ? 'دسترسی فعالیت بدنی فعال شد' : 'Physical activity permission granted')
    } else if (res?.permissionState === 'denied') {
      if (toast) toast(isFa ? 'دسترسی فعالیت بدنی رد شد؛ از تنظیمات گوشی فعال کنید' : 'Physical activity permission denied')
    }
  }

  useEffect(() => {
    let mounted = true
    setLoading(true)
    setFetchError(false)
    setStepsRecords(null)

    Promise.all([
      fetchHealthDetailRecords({ date: currentIso, type: 'steps', limit: 30, force: reloadCounter > 0 }).catch(() => null),
    ])
      .then(([stepsRes]) => {
        if (!mounted) return
        if (!stepsRes?.ok) setFetchError(true)
        setStepsRecords(stepsRes?.ok ? stepsRes : null)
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

  // Multi-state Biometrics Resolution (Sample, Empty, Live Server)
  const biometrics = useMemo(() => {
    if (effectiveMode === 'sample') {
      return {
        hasData: true,
        todaySteps: HEALTH_SAMPLE_STEPS_DETAIL.todaySteps,
        distanceKm: HEALTH_SAMPLE_STEPS_DETAIL.todayKilometres,
        calories: HEALTH_SAMPLE_STEPS_DETAIL.todayCalories,
        activeMinutes: HEALTH_SAMPLE_STEPS_DETAIL.todayActiveMinutes,
        hourly: STEPS_HOURLY_DEMO,
        cadence: STEPS_CADENCE_DEMO,
        weekBars: HEALTH_SAMPLE_STEPS_DETAIL.weekBars,
        trendSeries: {
          week: HEALTH_SAMPLE_STEPS_DETAIL.weekBars,
          month: HEALTH_SAMPLE_STEPS_DETAIL.monthBars,
          sixMonths: HEALTH_SAMPLE_STEPS_DETAIL.sixMonthsBars,
        },
      }
    }

    if (effectiveMode === 'empty') {
      return {
        hasData: false,
        todaySteps: 0,
        distanceKm: 0,
        calories: 0,
        activeMinutes: 0,
        hourly: STEPS_HOURLY_DEMO.map((h) => ({ ...h, steps: 0 })),
        cadence: Array(24).fill(0),
        weekBars: [
          { label: 'ش', steps: 0 },
          { label: 'ی', steps: 0 },
          { label: 'د', steps: 0 },
          { label: 'س', steps: 0 },
          { label: 'چ', steps: 0 },
          { label: 'پ', steps: 0 },
          { label: 'ج', steps: 0 },
        ],
        trendSeries: { week: [], month: [], sixMonths: [] },
      }
    }

    // Direct Live Server Data / Health Connect / Phone Activity Sensor
    const records = (stepsRecords?.records || []).filter(record => record.date <= currentIso && record.steps != null)
    const dayRecord = records.find(record => record.date === currentIso)
    const isTodayLive = currentIso === todayISO() && livePhoneSteps != null
    const usingPhoneSensor = dayRecord?.stepsSource === 'phone_sensor' || (isTodayLive && dayRecord?.steps == null)
    const resolvedSteps = isTodayLive && usingPhoneSensor
      ? Math.max(Number(dayRecord?.steps ?? 0), livePhoneSteps)
      : Number(dayRecord?.steps ?? 0)
    const est = usingPhoneSensor ? estimateMobilityFromSteps(resolvedSteps, S) : null
    const trends = list => list.map(record => ({ label: record.date.slice(5), date: record.date, steps: record.steps }))
    const weekBars = trends(records.filter(record => {
      const start = new Date(`${currentIso}T00:00:00`)
      start.setDate(start.getDate() - 6)
      return new Date(`${record.date}T00:00:00`) >= start
    }))
    return {
      hasData: dayRecord?.steps != null || isTodayLive,
      todaySteps: resolvedSteps,
      distanceKm: dayRecord?.distanceMeters != null
        ? dayRecord.distanceMeters / 1000
        : (est?.distanceMeters != null ? est.distanceMeters / 1000 : null),
      calories: dayRecord?.activeCalories ?? est?.activeCalories ?? null,
      activeMinutes: dayRecord?.activeMinutes ?? est?.activeMinutes ?? null,
      hourly: (dayRecord?.hourlySteps ?? []).map(record => ({ hour: record.hour ?? new Date(record.time).getHours(), steps: record.steps })),
      cadence: [],
      weekBars,
      trendSeries: {
        week: isFa && weekBars.length ? healthWeekDates(currentIso).map((date, index) => ({
          date,
          label: HEALTH_WEEKDAYS_FA[index],
          steps: records.find(record => record.date === date)?.steps ?? null,
        })) : weekBars,
        month: trends(records.slice(-30)), sixMonths: [] },
    }
  }, [effectiveMode, stepsRecords, currentIso, isFa, livePhoneSteps, S])

  // Consecutive days meeting steps goal
  const streak = useMemo(() => {
    let count = 0
    const bars = biometrics.weekBars || []
    for (let i = bars.length - 1; i >= 0; i--) {
      if ((bars[i].steps || 0) >= goals.steps) {
        count++
      } else {
        break
      }
    }
    return count
  }, [biometrics.weekBars, goals.steps])

  // Dynamic evaluation of steps & mobility badges from real telemetry
  const evaluatedScopes = useMemo(() => {
    return evaluateStepsBadges({
      todaySteps: biometrics.todaySteps,
      goalSteps: goals.steps,
      hoursData: biometrics.hourly,
      cadenceData: biometrics.cadence,
      records: stepsRecords?.records || [],
      streak,
    })
  }, [
    biometrics.todaySteps,
    goals.steps,
    biometrics.hourly,
    biometrics.cadence,
    stepsRecords,
    streak,
  ])

  const activeBadgesList = useMemo(() => {
    return evaluatedScopes.flatMap(s => s.badges || [])
  }, [evaluatedScopes])

  return (
    <div className="narrow pb-24 select-none text-start relative min-h-screen">
      {/* 1. Ambient Green Glowing Horizon Backdrop */}
      <div
        className="pointer-events-none absolute -top-16 inset-x-0 h-72 opacity-30 dark:opacity-20 bg-gradient-to-b from-emerald-500/35 via-teal-500/15 to-transparent blur-2xl -z-10"
        aria-hidden="true"
      />

      {/* 2. Page Header with Back, Info, Share, and Settings Actions */}
      <PageHeader
        title={isFa ? 'گام‌شمار' : 'Steps'}
        subtitle={isFa ? 'تحرک و گام‌های روزانه' : 'Daily steps & mobility'}
        icon="steps"
        iconColor="emerald"
        iconSize="lg"
        onBack={() => nav(-1)}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی گام‌شمار و NEAT' : 'Steps & NEAT science guide'}
        onShare={() => setShowShareModal(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری گزارش گام‌ها' : 'Share steps report'}
        actions={
          <button
            type="button"
            onClick={() => setShowGoalsModal(true)}
            className="iconbtn"
            aria-label={isFa ? 'تنظیم هدف‌ها' : 'Settings'}
            title={isFa ? 'تنظیم هدف‌ها' : 'Settings'}
          >
            <Icon name="gear" size={15} />
          </button>
        }
      />

      {/* 3. Dev Mode Simulation Bar (Localhost / Admin) */}
      {!MOBILE && isDevAdmin && (
        <HealthDevModeBar
          mode={devMode}
          onModeChange={(m) => {
            setDevMode(m)
            try {
              sessionStorage.setItem('biopod_health_dev_mode', m)
            } catch {}
          }}
          compact
        />
      )}

      {/* 4. Interactive Date Strip */}
      <div className="my-3">
        <DateStrip
          selectedDate={currentIso}
          onDateSelect={setCurrentIso}
          tone="emerald"
        />
      </div>

      {/* 5. Physical Activity / Health Connect Status Banner */}
      {effectiveMode === 'live' && MOBILE && phoneStatus?.available && currentIso === todayISO() && (
        <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-[var(--label)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
            <span className="font-bold truncate">
              {isFa ? 'حسگر فعالیت بدنی گوشی فعال است' : 'Phone Physical Activity sensor active'}
            </span>
          </div>
          {liveCadenceSpm > 0 && (
            <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-extrabold shrink-0">
              {isFa ? `${toPersianDigits(liveCadenceSpm)} گام/دقیقه` : `${liveCadenceSpm} spm`}
            </span>
          )}
        </div>
      )}

      {!biometrics.hasData && effectiveMode === 'live' && !loading && (
        <div className="mb-4 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-[var(--label)] flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <Icon name="info" size={16} className="text-amber-600 shrink-0" />
            <span>
              {MOBILE && phoneStatus?.hasStepCounter && !phoneStatus?.granted
                ? (isFa
                    ? 'برای شمارش خودکار گام‌ها با گوشی، دسترسی «فعالیت بدنی» را فعال کنید.'
                    : 'Enable Physical Activity permission to count steps directly from your phone.')
                : (isFa
                    ? 'داده‌ای برای این روز ثبت نشده است. می‌توانید با تغییر تاریخ یا اتصال Health Connect اطلاعات را ببینید.'
                    : 'No steps recorded for this day.')}
            </span>
          </div>
          {MOBILE && phoneStatus?.hasStepCounter && !phoneStatus?.granted && (
            <button
              type="button"
              onClick={handleRequestPhonePermission}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-extrabold shrink-0 cursor-pointer transition-colors"
            >
              {isFa ? 'فعال‌سازی' : 'Enable'}
            </button>
          )}
        </div>
      )}

      {/* 6. Modular Cards Stack */}
      <div className="space-y-4">
        {/* Card 1: 24-Tick Goal Ring */}
        <StepsGoalRingCard
          goals={goals}
          currentValues={{
            steps: biometrics.todaySteps,
            distance: biometrics.distanceKm,
            calories: biometrics.calories,
            activeMinutes: biometrics.activeMinutes,
          }}
          onEditGoals={() => setShowGoalsModal(true)}
        />

        {/* Card 2: Hourly and Cumulative Distribution */}
        {biometrics.hourly.length > 0 && <StepsHourlyCard hoursData={biometrics.hourly} dailyGoal={goals.steps} />}

        {/* Card 3: Activity Achievement Badges */}
        <StepsBadgesCard
          scopes={evaluatedScopes}
          onShare={() => setShowShareModal(true)}
        />

        {/* Card 4: Historical Trend with Embedded Log Section */}
        <StepsTrendCard
          trendData={biometrics.trendSeries}
          dailyGoal={goals.steps}
        >
          <StepsLogSection
            logs={userLogs}
            onAddLog={() => {
              if (toast) toast(isFa ? 'امکان ثبت لاگ دستی فعال شد' : 'Manual log opened')
            }}
          />
        </StepsTrendCard>

        {/* Card 5: Weekly Habit Streak */}
        <StepsStreakCard
          weekBars={biometrics.weekBars}
          dailyGoal={goals.steps}
          lastWeekTotal={effectiveMode === 'sample' ? 58200 : null}
        />

        {/* Card 6: Walking Cadence & Brisk Zone */}
        {effectiveMode === 'sample' && <StepsPaceCard cadenceData={biometrics.cadence} />}

        {effectiveMode === 'live' && (
          <HealthConnectReadings key={currentIso} isFa={isFa} title={isFa ? 'گام‌های ثبت‌شده به تفکیک ساعت' : 'Recorded steps by hour'}
            records={stepsRecords?.records.find(record => record.date === currentIso)?.hourlySteps}
            sourceNames={stepsRecords?.records.find(record => record.date === currentIso)?.stepSources}
            fields={ [['steps', 'گام', 'Steps', '']] } />
        )}

        {/* Card 7: Educational Deep Dive */}
        <StepsEducationalCard />
      </div>

      {/* Share Modal */}
      <StepsShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        todaySteps={biometrics.todaySteps}
        goalSteps={goals.steps}
        distanceKm={biometrics.distanceKm}
        calories={biometrics.calories}
        activeMinutes={biometrics.activeMinutes}
        badges={activeBadgesList}
        onCopySuccess={() => {
          if (toast) toast(isFa ? 'گزارش در حافظه کپی شد' : 'Copied to clipboard')
        }}
      />

      {/* Info Dialog */}
      <PageInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
        isFa={isFa}
        icon="steps"
        tone="emerald"
        category={isFa ? 'تحرک و NEAT' : 'Mobility & NEAT'}
        title={isFa ? 'راهنمای علمی گام‌شمار و تحرک روزانه' : 'Steps & Daily Mobility Guide'}
        bannerTitle={isFa ? 'اهمیت فعالیت غیروَرزشی (NEAT):' : 'Why NEAT Matters:'}
        bannerTag="7,000 – 10,000+"
        bannerText={isFa
          ? 'گام‌های روزانه بخش بزرگی از کالری‌سوزی غیرتمرینی (NEAT) را تشکیل می‌دهند، حساسیت به انسولین را بالا می‌برند و ریکاوری عضلانی بین جلسات تمرین را تسریع می‌کنند.'
          : 'Daily steps drive non-exercise energy expenditure (NEAT), improve insulin sensitivity, and accelerate active recovery between workouts.'}
        pillars={isFa ? [
          {
            tone: 'emerald',
            icon: 'steps',
            tag: 'آستانه سلامت',
            title: '۱. محدوده طلایی ۷ تا ۱۰ هزار گام روزانه',
            formula: 'هر ۱۰۰۰ گام ≈ ۰.۷ تا ۰.۸ کیلومتر و ۳۰ تا ۴۵ کیلوکالری',
            desc: 'پژوهش‌های قلبی-عروقی نشان می‌دهند رسیدن به ۷۰۰۰ تا ۱۰۰۰۰ گام در روز بیشترین اثر را در کاهش ریسک متابولیک و بهبود سلامت قلب دارد.',
            chips: ['سلامت قلب', 'چربی‌سوزی پایدار', 'کاهش کم‌تحرکی'],
          },
          {
            tone: 'blue',
            icon: 'bolt',
            tag: 'آهنگ گام',
            title: '۲. ریتم پیاده‌روی تند (Cadence > ۱۰۰ گام/دقیقه)',
            formula: 'پیاده‌روی تند ۱۰ تا ۱۵ دقیقه‌ای بعد از وعده غذا',
            desc: 'بالا بردن آهنگ گام به بالای ۱۰۰ گام در دقیقه، ضربان قلب را وارد زون هوازی سبک کرده و پیک قند خون پس از غذا را به شکل محسوسی کنترل می‌کند.',
            chips: ['کنترل قند خون', 'زون هوازی سبک', 'ریکاوری فعال'],
          },
        ] : [
          {
            tone: 'emerald',
            icon: 'steps',
            tag: 'Daily Target',
            title: '1. The 7,000–10,000 Step Sweet Spot',
            formula: '1,000 steps ≈ 0.7–0.8 km · ~30–45 kcal',
            desc: 'Reaching 7k–10k daily steps delivers major cardiometabolic benefits and supports fat loss without adding recovery fatigue.',
            chips: ['Heart health', 'NEAT burn', 'Active recovery'],
          },
          {
            tone: 'blue',
            icon: 'bolt',
            tag: 'Cadence',
            title: '2. Brisk Walking Cadence (100+ spm)',
            formula: '10–15 min brisk walk post-meal',
            desc: 'Sustaining 100+ steps per minute improves glucose uptake after meals and builds aerobic base.',
            chips: ['Post-meal walk', 'Aerobic base', 'Glucose control'],
          },
        ]}
      />

      {/* Goals Modal */}
      <StepsGoalsModal
        isOpen={showGoalsModal}
        onClose={() => setShowGoalsModal(false)}
        initialGoals={goals}
        onSave={(newGoals) => {
          update(state => {
            if (!state.goals) state.goals = {}
            state.goals.activity = newGoals
          })
          if (toast) toast(isFa ? 'هدف‌های روزانه به‌روزرسانی شد' : 'Goals saved')
        }}
      />
    </div>
  )
}
