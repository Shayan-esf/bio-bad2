import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import {
  effectiveRoutines, effectiveRoutineIds, nextTrainingDay,
  lastBW, workoutVolume, setsDone
} from '@domains/workout/lib/history/history.js'
import { fmtDur, todayISO, isoOf, weekStartOf, SATURDAY, weekDayOffset, trRoutineName } from '@shared/lib/i18n/format.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { dayOverrideSheet, startFlow, beginWorkout } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import ToolsShortcutPeek from '@domains/tools/components/ToolsShortcutPeek.jsx'
import {
  HomeFolder,
  NutritionPeek,
  HomeStretchPeek,
  PainReliefPeek,
  VideoCoursesPeek,
} from '@shared/ui'
import { queueOf, queueView, weekTally } from '@domains/sync/lib/queue.js'
import { scheduleModeOf, rotationIds } from '@domains/workout/lib/rotation.js'
import { findRoutineSubstitution, computePlannedSessionsPerWeek } from '@domains/today/features/week-strip/lib/routine-substitution.js'
import { useConnectionTrouble } from '@domains/sync/components/SyncBanner.jsx'

// Modular Feature Components
import ReadinessHeroCard from '@domains/today/features/readiness/ReadinessHeroCard.jsx'
import MorningCheckInBanner from '@domains/today/features/readiness/MorningCheckInBanner.jsx'
import RoutineQueueSection from '@domains/today/features/routine-queue/RoutineQueueSection.jsx'
import TodayWorkoutHeroCard from '@domains/today/features/workout-hero/TodayWorkoutHeroCard.jsx'
import WorkoutStartCountdown from '@domains/today/features/workout-hero/components/WorkoutStartCountdown.jsx'
import { ThirtyDayChallengesSection } from '@domains/today/features/thirty-day-challenges/index.js'
import { isHomeSectionVisible } from '@domains/subscription/lib/home-visibility.js'
import TodayOnboardingChecklistCard, {
  getOnboardingChecklistItems,
  shouldShowOnboardingChecklist,
} from '@domains/today/features/daily-goals/TodayOnboardingChecklistCard.jsx'
import { markOnboardingChecklistDone } from '@domains/auth/lib/first-run.js'
import DailyStatsCards from '@domains/today/features/daily-stats/DailyStatsCards.jsx'
import { calculateTargetStreak } from '@domains/today/features/streak/streak-calc.js'
import TodaySmartTipBanner from '@domains/today/features/smart-tip/TodaySmartTipBanner.jsx'
import CalorieTodayCard from '@domains/today/features/calories/CalorieTodayCard.jsx'
import TodayArticlesCard from '@domains/today/features/articles/TodayArticlesCard.jsx'
import { WorkplaceStretchCard } from '@domains/today/features/workplace-stretch/index.js'
import {
  DailyNoteCard,
  SleepTodayCard,
  TodaySolarSection,
  detectTodayEvents,
} from '@domains/today/index.js'
import TodayDedicatedCoachCard from '@domains/today/features/coach/TodayDedicatedCoachCard.jsx'
import CoachPanelEntryCard from '@domains/today/features/coach-panel/CoachPanelEntryCard.jsx'
import TodayChallengesCard from '@domains/today/features/challenges/TodayChallengesCard.jsx'
import { isAddonActive } from '@domains/addons/lib/addon-store.js'
import { isLocalhost } from '@app/lib/dev-auth.js'

export default function TodayView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const presenterMode = useStore(s => s.presenterMode)
  const update = useStore(s => s.update)
  const trouble = useConnectionTrouble()

  // Clean name without literal "(مدیر)" suffix
  const cleanName = useMemo(() => {
    if (!user?.name) return ''
    return user.name.replace(/\s*\((?:مدیر|ادمین|admin)\)/gi, '').trim()
  }, [user?.name])


  const today = new Date()
  const isGuest = !user || (typeof window !== 'undefined' && localStorage.getItem('gym_guest') === '1')
  const hasPersonalRoutines = useMemo(() => (S?.routines || []).some(r => r?.ex && r.ex.length), [S?.routines])

  const todayRoutines = effectiveRoutines(S, todayISO())
  const routine = todayRoutines[0] || null
  const todayName = todayRoutines.map(r => trRoutineName(r.name)).join(' + ')
  const bw = lastBW(S)
  const prevBW = S?.bodyweight?.length > 1 ? S.bodyweight[S.bodyweight.length - 2] : null
  const delta = bw && prevBW ? bw.w - prevBW.w : null

  const isFa = baseLang(getLang()) === 'fa'
  const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
  const todayKey = today.toDateString()
  const wkStart = useMemo(() => {
    const d = new Date(today)
    d.setDate(today.getDate() - weekDayOffset(today.getDay(), ws))
    return d
  }, [todayKey, ws])
  const wkEnd = useMemo(() => {
    const d = new Date(wkStart)
    d.setDate(wkStart.getDate() + 6)
    return d
  }, [wkStart])

  const doneDays = useMemo(() => new Set((S?.workouts || []).map(w => w.d)), [S?.workouts])
  const loggedToday = useMemo(() => (S?.workouts || []).filter(w => w.d === todayISO()), [S?.workouts])
  const queueIds = queueOf(S)?.ids || []
  const coveredToday = id => !queueIds.includes(id) && loggedToday.some(w => (Array.isArray(w.routineIds) ? w.routineIds : [w.routineId]).includes(id))
  const doneToday = (todayRoutines.length > 0 && todayRoutines.every(r => coveredToday(r.id)) && loggedToday.at(-1)) || null

  const queue = queueView(S, todayISO())
  const rotating = scheduleModeOf(S) === 'rotation'
  const liveQ = queueOf(S)
  const plannerQueue = !!queue && !liveQ?.rotationId
  const managedQueue = !!liveQ && !!S?.rotation && liveQ.rotationId === S.rotation.id

  const startIso = isoOf(wkStart)
  const endIso = isoOf(wkEnd)
  const doneThisWeek = useMemo(() => {
    const days = new Set()
    for (const w of S?.workouts || []) {
      if (w?.d && w.d >= startIso && w.d <= endIso) days.add(w.d)
    }
    return days.size
  }, [S?.workouts, startIso, endIso])

  const plannedPerWeek = useMemo(() => {
    return computePlannedSessionsPerWeek(S, wkStart)
  }, [S, wkStart])

  const currentWeekTarget = plannedPerWeek
  const currentDateIso = todayISO()
  const { sessionStreak, frozenDays } = useMemo(() => calculateTargetStreak({
    S,
    today: new Date(currentDateIso + 'T12:00:00'),
    plannedPerWeek: currentWeekTarget,
  }), [S, currentDateIso, currentWeekTarget])
  const streakCount = isFa ? toPersianDigits(sessionStreak) : sessionStreak
  const streakLabel = isFa
    ? `${streakCount} جلسه پیوسته، مشاهده آمار تمرین`
    : `${streakCount} ${sessionStreak === 1 ? 'session' : 'sessions'} in a row, view workout stats`
  const weekComplete = currentWeekTarget > 0 && doneThisWeek >= currentWeekTarget
  const bwPoints = (S?.bodyweight || []).slice(-30).map(b => ({ t: b.t || new Date(b.d).getTime(), y: b.w, d: b.d }))

  const weekGoalPct = plannedPerWeek > 0
    ? Math.min(100, Math.round((doneThisWeek / plannedPerWeek) * 100))
    : (doneThisWeek > 0 ? 100 : 0)

  const [pendingRoutineIds, setPendingRoutineIds] = useState(null)
  const queueWorkoutStart = ids => setPendingRoutineIds(pending => pending ?? ids)

  const onToday = () => {
    if (S?.active) nav('/workout')
    else if (doneToday) nav('/workout/detail/' + (doneToday.id || doneToday.start || doneToday.d), { state: { workout: doneToday } })
    else if (todayRoutines.length) queueWorkoutStart(effectiveRoutineIds(S, todayISO()))
    else dayOverrideSheet(todayISO(), id => queueWorkoutStart([id]))
  }

  const doneVol = doneToday ? (Number.isFinite(doneToday.vol) ? doneToday.vol : workoutVolume(doneToday)) : 0
  const doneSetsCount = doneToday ? (setsDone(doneToday) || 0) : 0
  const doneDuration = doneToday?.end && doneToday?.start && doneToday.end > doneToday.start ? fmtDur(doneToday.end - doneToday.start) : null
  const plannedExCount = useMemo(() => todayRoutines.reduce((acc, r) => acc + (r.ex?.length || 0), 0), [todayRoutines])

  const onQueueStart = id => {
    if (S?.active) nav('/workout')
    else startFlow([id])
  }

  const hasNotifications = useMemo(() => {
    try {
      const dismissed = JSON.parse(sessionStorage.getItem('biopod_dismissed_smart_events') || '[]')
      const evs = detectTodayEvents({
        S,
        today: todayISO(),
        currentHour: new Date().getHours(),
        todayRoutines,
        doneToday,
        todayName,
      })
      return evs.some(e => !dismissed.includes(e.id))
    } catch {
      return false
    }
  }, [S, todayRoutines, doneToday, todayName])

  const showOnboardingChecklist = shouldShowOnboardingChecklist(S, user?.id, presenterMode)
  const onboardingChecklistComplete = useMemo(
    () => getOnboardingChecklistItems(S).every(item => item.done),
    [S]
  )

  useEffect(() => {
    if (user?.id && onboardingChecklistComplete) {
      markOnboardingChecklistDone(user.id)
    }
  }, [user?.id, onboardingChecklistComplete])

  return (
    <div className="narrow page-sections today-home-sections">
      {pendingRoutineIds && (
        <WorkoutStartCountdown
          routineName={pendingRoutineIds.map(id => S?.routines?.find(r => r.id === id)?.name).filter(Boolean).map(trRoutineName).join(' + ')}
          onCancel={() => setPendingRoutineIds(null)}
          onComplete={() => {
            setPendingRoutineIds(null)
            const current = useStore.getState().S
            if (current.active) nav('/workout')
            else if (pendingRoutineIds.every(id => current.routines?.some(routine => routine.id === id))) {
              beginWorkout(pendingRoutineIds)
            }
          }}
        />
      )}
      {/* 1. Header with BioPad Mark & Welcome */}
      <header className="page-header-sticky-wrapper flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <img src="/biopod_mark.svg" alt="" width={28} height={28} className="h-7 w-7 flex-none" />
          <h1 className="m-0 min-w-0 truncate text-[22px] font-extrabold leading-tight tracking-tight text-[var(--label)] min-[420px]:text-[26px]">
              {user ? t('Hi {0}', cleanName || user.name) : 'بیو پاد'}
          </h1>
          <button
            type="button"
            className="group inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-xl focus-visible:outline-2 focus-visible:outline-blue-500"
            onClick={() => nav('/stats')}
            aria-label={streakLabel}
            title={streakLabel}
          >
            <span dir="ltr" className={`inline-flex h-7 min-w-10 items-center justify-center gap-1 rounded-full px-2 text-xs font-bold leading-none tabular-nums transition-colors motion-reduce:transition-none ${sessionStreak
              ? 'bg-amber-500/12 text-amber-800 group-hover:bg-amber-500/20 dark:text-amber-200'
              : 'bg-[var(--surface-2)] text-[var(--label-2)] group-hover:bg-[var(--surface-3)]'}`}>
              <Icon name="flame" size={14} />
              {streakCount}
            </span>
          </button>
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            className="iconbtn relative flex-none"
            onClick={() => nav('/notifications')}
            aria-label={t('Notifications')}
            title={t('Notifications')}
          >
            <Icon name="bell" />
            {hasNotifications && <span className="tab-dot" aria-hidden="true" />}
          </button>
          <button
            className="iconbtn relative flex-none"
            onClick={() => nav('/settings')}
            aria-label={trouble ? t('Settings') + ', ' + t('Connection problem') : t('Settings')}
            title={t('Settings')}
          >
            <Icon name="gear" />
            {trouble && <span className="tab-dot" aria-hidden="true" />}
          </button>
        </div>
      </header>

      {/* The coach's own panel door — only for a coach, a ghost session or an admin */}
      {!presenterMode && <CoachPanelEntryCard />}

      {/* Dedicated Coach Status & Follow-up Banner (hidden in Lite Presenter Mode) */}
      {!presenterMode && <TodayDedicatedCoachCard isDoneToday={Boolean(doneToday)} />}

      {/* Recovery & Readiness Flow (Temporarily disabled / commented out) */}
      {/* {(user?.admin || isLocalhost()) && (
        <>
          <MorningCheckInBanner />
          <ReadinessHeroCard
            S={S}
            doneToday={doneToday}
            doneDays={doneDays}
            today={today}
            routine={routine}
          />
        </>
      )} */}

      {/* 3. Routine Queue Feature */}
      <RoutineQueueSection
        S={S}
        queue={queue}
        managedQueue={managedQueue}
        onQueueStart={onQueueStart}
        nav={nav}
      />

      {/* 4. Unified Today Workout Hero & This-Week Strip */}
      <TodayWorkoutHeroCard
        S={S}
        nav={nav}
        todayRoutines={todayRoutines}
        routine={routine}
        todayName={todayName}
        doneToday={doneToday}
        onToday={onToday}
        doneVol={doneVol}
        doneSetsCount={doneSetsCount}
        doneDuration={doneDuration}
        plannedExCount={plannedExCount}
        weekComplete={weekComplete}
        wkStart={wkStart}
        doneDays={doneDays}
        frozenDays={frozenDays}
        plannedPerWeek={plannedPerWeek}
        doneThisWeek={doneThisWeek}
        weekGoalPct={weekGoalPct}
      />

      {/* 5. Active Challenges Card (Public & Coach Assigned - Gated by Addon) */}
      {isAddonActive(S, 'challenges_gamification') && (
        <TodayChallengesCard />
      )}

      {/* 5. Onboarding Checklist (shown only during initial onboarding) */}
      {showOnboardingChecklist && (
        <TodayOnboardingChecklistCard onLogWorkout={onToday} />
      )}
      {/* 6. Daily Weight & Biometrics Card */}
      <DailyStatsCards
        S={S}
        nav={nav}
      />

      {/* 8. Calorie Counter & Macronutrients Card */}
      <CalorieTodayCard S={S} todayISO={todayISO()} />

      {/* Active Today Add-on Cards: Sleep, Daily Note, Solar */}
      {isAddonActive(S, 'sleep_recovery') && <SleepTodayCard S={S} today={currentDateIso} />}
      {isAddonActive(S, 'daily_journal') && <DailyNoteCard S={S} todayISO={currentDateIso} />}
      {!presenterMode && isAddonActive(S, 'solar_lotion') && <TodaySolarSection />}

      {/* Tools & Nutrition/Self-Care Folders Row */}
      <div className="grid grid-cols-2 gap-4">
        <HomeFolder
          title={isFa ? 'ابزارها' : 'Tools'}
          detail={isFa ? '۳۵ محاسبه‌گر و ابزار' : '35 calculators inside'}
          tone="blue"
          peek={<ToolsShortcutPeek />}
          onTap={() => nav('/tools')}
        />
        <HomeFolder
          title={isFa ? 'تغذیه و خودمراقبتی' : 'Nutrition & Care'}
          detail={isFa ? 'پروتئین، آب، کافئین و ریکاوری' : 'Protein, water, sleep & more'}
          tone="emerald"
          peek={<NutritionPeek />}
          onTap={() => nav('/nutrition-care')}
        />
      </div>

      {/* 30-Day Challenges Feature (Ready-made Challenge Workout Programs) */}
      {!presenterMode && isHomeSectionVisible(S, 'thirtyDayChallenges', user) && <ThirtyDayChallengesSection />}

      <div className="grid grid-cols-2 gap-4">
        <HomeFolder
          title={isFa ? 'تمرین در خانه' : 'Home & Stretch'}
          detail={isFa ? 'کششی و بدون وسیله' : 'No-equipment routines'}
          tone="indigo"
          peek={<HomeStretchPeek />}
          onTap={() => nav('/home-programs')}
        />
        <HomeFolder
          title={isFa ? 'تسکین درد' : 'Pain Relief'}
          detail={isFa ? 'کمر، شانه، گردن و مفاصل' : 'Back, shoulder, neck & joints'}
          tone="rose"
          peek={<PainReliefPeek />}
          onTap={() => nav('/pain-relief')}
        />
      </div>

      {!presenterMode && isHomeSectionVisible(S, 'videoCourses', user) && (
        <HomeFolder
          title={isFa ? 'دوره‌های ویدیویی' : 'Video Courses'}
          detail={isFa ? 'آموزش حرکات ورزشی با مربی' : 'Coach-led exercise videos'}
          tone="blue"
          peek={<VideoCoursesPeek />}
          onTap={() => nav('/video-courses')}
        />
      )}

      {/* 13. BioPad Knowledge, Articles & Podcast Card */}
      {!presenterMode && <TodayArticlesCard />}

      {/* 12. Workplace & Desk Stretch Feature ("الان چی بهت می‌خوره؟") */}
      {/* <WorkplaceStretchCard /> */}

      {/* 9. Contextual Daily Smart Tip Banner */}
      {isAddonActive(S, 'smart_tip') && (
        <TodaySmartTipBanner
          isActive={Boolean(S?.active)}
          isDoneToday={Boolean(doneToday)}
          hasRoutinesToday={todayRoutines.length > 0}
        />
      )}


    </div>
  )
}
