import { useState, useEffect, useMemo } from 'react'
import { HEALTH_WEEKDAYS_FA, healthWeekDates } from '../lib/health-week.js'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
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
import HealthConnectReadings from './HealthConnectReadings.jsx'
import { fetchHealthDetailRecords } from '../platform/health-detail-data.js'
import { HEALTH_SAMPLE_STEPS_DETAIL } from '../lib/health-dev-samples.js'

export default function StepsDetailsView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const user = useStore((s) => s.user)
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
  const [showGoalsModal, setShowGoalsModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState(false)
  const [reloadCounter, setReloadCounter] = useState(0)

  // Daily target goals state
  const [goals, setGoals] = useState({
    steps: 10000,
    distance: 7,
    calories: 450,
    activeMinutes: 60,
  })

  // Telemetry backend responses
  const [stepsRecords, setStepsRecords] = useState(null)
  const userLogs = effectiveMode === 'sample' ? STEPS_DEFAULT_LOG : []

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

    // Direct Live Server Data / Health Connect
    const records = (stepsRecords?.records || []).filter(record => record.date <= currentIso && record.steps != null)
    const dayRecord = records.find(record => record.date === currentIso)
    const trends = list => list.map(record => ({ label: record.date.slice(5), date: record.date, steps: record.steps }))
    const weekBars = trends(records.filter(record => {
      const start = new Date(`${currentIso}T00:00:00`)
      start.setDate(start.getDate() - 6)
      return new Date(`${record.date}T00:00:00`) >= start
    }))
    return {
      hasData: dayRecord?.steps != null,
      todaySteps: Number(dayRecord?.steps ?? 0),
      distanceKm: dayRecord?.distanceMeters != null ? dayRecord.distanceMeters / 1000 : null,
      calories: dayRecord?.activeCalories ?? null,
      activeMinutes: dayRecord?.activeMinutes ?? null,
      hourly: (dayRecord?.hourlySteps ?? []).map(record => ({ hour: new Date(record.time).getHours(), steps: record.steps })),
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
  }, [effectiveMode, stepsRecords, currentIso, isFa])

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

      {/* 2. Page Header with Back, Share, and Settings Actions */}
      <PageHeader
        title={isFa ? 'گام‌شمار و تحرک روزانه' : 'Steps & Mobility'}
        subtitle={
          isFa
            ? 'پایش ۲۴ ساعته گام‌ها، مسافت، آهنگ حرکت و ریکاوری فعال'
            : '24-hour steps telemetry, mobility cadence & active recovery'
        }
        icon="steps"
        iconColor="emerald"
        iconSize="lg"
        onBack={() => nav(-1)}
        actions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowShareModal(true)}
              className="w-9 h-9 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] flex items-center justify-center transition-all border border-[var(--border)] active:scale-95 cursor-pointer shadow-xs"
              title={isFa ? 'اشتراک‌گذاری' : 'Share'}
            >
              <Icon name="share" size={15} />
            </button>
            <button
              type="button"
              onClick={() => setShowGoalsModal(true)}
              className="w-9 h-9 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] flex items-center justify-center transition-all border border-[var(--border)] active:scale-95 cursor-pointer shadow-xs"
              title={isFa ? 'تنظیم هدف‌ها' : 'Settings'}
            >
              <Icon name="gear" size={15} />
            </button>
          </div>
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

      {/* 5. Health Connect Sync Notification Banner if no data */}
      {!biometrics.hasData && effectiveMode === 'live' && !loading && (
        <div className="mb-4 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-[var(--label)] flex items-center gap-2.5">
          <Icon name="info" size={16} className="text-amber-600 shrink-0" />
          <span>
            {isFa
              ? 'داده‌ای برای این روز از Health Connect ثبت نشده است. می‌توانید با تغییر تاریخ یا از طریق منوی بالا حالت نمونه را برای بررسی فیچرها مشاهده کنید.'
              : 'No steps recorded in Health Connect for this day.'}
          </span>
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

      {/* Goals Modal */}
      <StepsGoalsModal
        isOpen={showGoalsModal}
        onClose={() => setShowGoalsModal(false)}
        initialGoals={goals}
        onSave={(newGoals) => {
          setGoals(newGoals)
          if (toast) toast(isFa ? 'هدف‌های روزانه به‌روزرسانی شد' : 'Goals saved')
        }}
      />
    </div>
  )
}
