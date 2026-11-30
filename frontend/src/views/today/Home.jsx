import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import {
  effectiveRoutines, effectiveRoutineIds, nextTrainingDay,
  lastBW, workoutVolume, setsDone
} from '@domains/workout/lib/history/history.js'
import { fmtDur, todayISO, isoOf, weekStartOf, SATURDAY, weekDayOffset, trRoutineName } from '@shared/lib/i18n/format.js'
import { t, dateLocale, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { dayOverrideSheet, startFlow, beginWorkout } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { queueOf, queueView, weekTally } from '@domains/sync/lib/queue.js'
import { scheduleModeOf, rotationIds } from '@domains/workout/lib/rotation.js'
import { findRoutineSubstitution, computePlannedSessionsPerWeek } from '@domains/today/features/week-strip/lib/routine-substitution.js'
import { useConnectionTrouble } from '@domains/sync/components/SyncBanner.jsx'

// Modular Feature Components
import ReadinessHeroCard from '@domains/today/features/readiness/ReadinessHeroCard.jsx'
import MorningCheckInBanner from '@domains/today/features/readiness/MorningCheckInBanner.jsx'
import RoutineQueueSection from '@domains/today/features/routine-queue/RoutineQueueSection.jsx'
import TodayWorkoutHeroCard from '@domains/today/features/workout-hero/TodayWorkoutHeroCard.jsx'
import { ThirtyDayChallengesSection } from '@domains/today/features/thirty-day-challenges/index.js'
import { VideoCoursesCarousel } from '@domains/video-courses/index.js'
import TodayGoalRingCard from '@domains/today/features/daily-goals/TodayGoalRingCard.jsx'
import DailyStatsCards from '@domains/today/features/daily-stats/DailyStatsCards.jsx'
import TodayWeekStrip from '@domains/today/features/week-strip/TodayWeekStrip.jsx'
import TodaySmartTipBanner from '@domains/today/features/smart-tip/TodaySmartTipBanner.jsx'
import DailyNoteCard from '@domains/today/features/daily-note/DailyNoteCard.jsx'
import DietRegimenTodayCard from '@domains/today/features/diet-regimen/DietRegimenTodayCard.jsx'
import CalorieTodayCard from '@domains/today/features/calories/CalorieTodayCard.jsx'
import FastingTodayCard from '@domains/today/features/fasting/FastingTodayCard.jsx'
import { fastingEnabled } from '@domains/nutrition/lib/fasting/fasting.js'
import WaterTrackerCard from '@domains/today/features/water-tracker/WaterTrackerCard.jsx'
import CaffeineTodayCard from '@domains/today/features/caffeine/CaffeineTodayCard.jsx'
import SleepTodayCard from '@domains/today/features/sleep/SleepTodayCard.jsx'
import TodayArticlesCard from '@domains/today/features/articles/TodayArticlesCard.jsx'
import { WorkplaceStretchCard } from '@domains/today/features/workplace-stretch/index.js'
import { detectTodayEvents, Glp1TodayCard } from '@domains/today/index.js'
import TodayDedicatedCoachCard from '@domains/today/features/coach/TodayDedicatedCoachCard.jsx'
import CoachPanelEntryCard from '@domains/today/features/coach-panel/CoachPanelEntryCard.jsx'
import TodaySolarSection from '@domains/today/features/solar/TodaySolarSection.jsx'
import TodayChallengesCard from '@domains/today/features/challenges/TodayChallengesCard.jsx'
import UserExclusiveBadge from '@shared/ui/UserExclusiveBadge.jsx'
import { isAddonActive } from '@domains/addons/lib/addon-store.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MenstrualCycleCard, calculateCyclePhase } from '@domains/health/index.js'

export default function TodayView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const trouble = useConnectionTrouble()
  const [weekOffset, setWeekOffset] = useState(0)

  // Clean name without literal "(مدیر)" suffix
  const cleanName = useMemo(() => {
    if (!user?.name) return ''
    return user.name.replace(/\s*\((?:مدیر|ادمین|admin)\)/gi, '').trim()
  }, [user?.name])

  // Effective badge: assigned custom badge or prestigious admin role badge
  const displayBadge = useMemo(() => {
    if (user?.badge && user.badge.title) return user.badge
    if (user?.admin) {
      return {
        id: 'admin_badge',
        title: user.adminRole === 'content_manager'
          ? 'مدیر محتوا'
          : user.adminRole === 'community_manager'
          ? 'مدیر اعضا'
          : user.adminRole === 'marketing_manager'
          ? 'مدیر مارکتینگ'
          : user.adminRole === 'support_auditor'
          ? 'ناظر سیستم'
          : 'مدیر کل',
        icon: 'crown',
        color: '#f59e0b',
        styleType: 'gold',
        effect: 'shimmer',
        description: 'مدیریت و راهبری سامانه بیو پاد',
      }
    }
    return null
  }, [user?.badge, user?.admin, user?.adminRole])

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
  const wkStart = new Date(today)
  wkStart.setDate(today.getDate() - weekDayOffset(today.getDay(), ws) + weekOffset * 7)
  const wkEnd = new Date(wkStart)
  wkEnd.setDate(wkStart.getDate() + 6)
  const wkLabel = weekOffset === 0
    ? t('This week')
    : `${wkStart.getDate()} ${wkStart.toLocaleDateString(dateLocale(), { month: 'short' })} – ${wkEnd.getDate()} ${wkEnd.toLocaleDateString(dateLocale(), { month: 'short' })}`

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
    return (S?.workouts || []).filter(w => w?.d && w.d >= startIso && w.d <= endIso).length
  }, [S?.workouts, startIso, endIso])

  const plannedPerWeek = useMemo(() => {
    return computePlannedSessionsPerWeek(S, wkStart)
  }, [S, wkStart])

  // The hero card always talks about the current week, even while the strip below is browsing
  // another one. "Complete" means every session the week's plan asked for has been done.
  const todayKey = today.toDateString()
  const nowWkStartIso = useMemo(() => {
    const d = new Date(today)
    d.setDate(today.getDate() - weekDayOffset(today.getDay(), ws))
    return isoOf(d)
  }, [todayKey, ws])
  const weekComplete = useMemo(() => {
    const start = new Date(nowWkStartIso + 'T12:00:00')
    const planned = computePlannedSessionsPerWeek(S, start)
    if (planned <= 0) return false
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    const endIso = isoOf(end)
    const done = (S?.workouts || []).filter(w => w?.d && w.d >= nowWkStartIso && w.d <= endIso).length
    return done >= planned
  }, [S, nowWkStartIso])
  const bwPoints = (S?.bodyweight || []).slice(-30).map(b => ({ t: b.t || new Date(b.d).getTime(), y: b.w, d: b.d }))

  const weekGoalPct = plannedPerWeek > 0
    ? Math.min(100, Math.round((doneThisWeek / plannedPerWeek) * 100))
    : (doneThisWeek > 0 ? 100 : 0)

  const onToday = () => {
    if (S?.active) nav('/workout')
    else if (doneToday) nav('/workout/detail/' + (doneToday.id || doneToday.start || doneToday.d), { state: { workout: doneToday } })
    else if (todayRoutines.length) beginWorkout(effectiveRoutineIds(S, todayISO()))
    else dayOverrideSheet(todayISO())
  }

  const doneVol = doneToday ? (Number.isFinite(doneToday.vol) ? doneToday.vol : workoutVolume(doneToday)) : 0
  const doneSetsCount = doneToday ? (setsDone(doneToday) || 0) : 0
  const doneDuration = doneToday?.end && doneToday?.start && doneToday.end > doneToday.start ? fmtDur(doneToday.end - doneToday.start) : null
  const plannedSetsCount = useMemo(() => {
    const list = todayRoutines.length > 0 ? todayRoutines : (routine ? [routine] : [])
    return list.reduce((total, r) => {
      return total + (r.ex || []).reduce((acc, x) => {
        const s = Array.isArray(x.sets)
          ? (x.sets.length || 3)
          : (typeof x.sets === 'number' && x.sets > 0
              ? x.sets
              : (Number(x.targetSets) || 3))
        return acc + s
      }, 0)
    }, 0)
  }, [todayRoutines, routine])
  const plannedExCount = useMemo(() => todayRoutines.reduce((acc, r) => acc + (r.ex?.length || 0), 0), [todayRoutines])

  const onQueueStart = id => {
    if (S?.active) nav('/workout')
    else startFlow([id])
  }

  // Profile gender check for sex-specific health cards (e.g. Women's Health & Menstrual Cycle)
  const userGender = String(S?.profile?.gender || user?.gender || S?.gender || '').toLowerCase().trim()
  const isFemale = userGender === 'female' || userGender === 'woman' || userGender === 'زن' || userGender === 'خانم' || userGender === 'خانوم' || userGender === 'بانو'
  const isMale = userGender === 'male' || userGender === 'man' || userGender === 'مرد' || userGender === 'اقا' || userGender === 'آقا'
  const shouldShowWomensCard = !isMale && isFemale && isAddonActive(S, 'health_menstrual_cycle')

  const cycleData = useMemo(() => {
    try {
      const raw = localStorage.getItem('womens_health_state')
      if (raw) {
        const parsed = JSON.parse(raw)
        const day = Number(parsed.day) || 14
        const cycleLength = Number(parsed.cycleLength) || 28
        return {
          day,
          cycleLength,
          phase: calculateCyclePhase(day, cycleLength).key || 'ovulation'
        }
      }
    } catch {}
    return { day: 14, cycleLength: 28, phase: 'ovulation' }
  }, [S])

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

  return (
    <div className="narrow">
      {/* 1. Header with BioPad Mark & Welcome */}
      <header className="mb-5 mt-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-0.5 flex items-center gap-2">
            <img src="/biopod_mark.svg" alt="" width={28} height={28} className="h-7 w-7 flex-none" />
            <h1 className="truncate text-[22px] font-extrabold leading-tight tracking-tight text-[var(--label)] min-[420px]:text-[26px]">
              {user ? t('Hi {0}', cleanName || user.name) : 'بیو پاد'}
            </h1>
            {displayBadge && <UserExclusiveBadge badge={displayBadge} iconOnly size="sm" className="flex-none" />}
          </div>
          <p className="whitespace-nowrap text-[13px] text-[var(--label-2)]">
            {today.toLocaleDateString(dateLocale(), { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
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
      <CoachPanelEntryCard />

      {/* Dedicated Coach Status & Follow-up Banner */}
      <TodayDedicatedCoachCard isDoneToday={Boolean(doneToday)} />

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

      {/* 4. Today Workout Hero Card */}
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
        plannedSetsCount={plannedSetsCount}
        weekComplete={weekComplete}
      />

      {/* 5. Active Challenges Card (Public & Coach Assigned - Gated by Addon) */}
      {isAddonActive(S, 'challenges_gamification') && (
        <TodayChallengesCard />
      )}

      {/* 5. Daily Goals & Adherence Ring */}
      <TodayGoalRingCard />
    {/* 6. Week Strip Calendar */}
      <TodayWeekStrip
        S={S}
        nav={nav}
        wkStart={wkStart}
        wkLabel={wkLabel}
        weekOffset={weekOffset}
        setWeekOffset={setWeekOffset}
        doneDays={doneDays}
        plannedPerWeek={plannedPerWeek}
        doneThisWeek={doneThisWeek}
        weekGoalPct={weekGoalPct}
      />
      {/* 6. Daily Weight & Biometrics Card */}
      <DailyStatsCards
        S={S}
        nav={nav}
      />
     {/* 30-Day Challenges Feature (Ready-made Challenge Workout Programs) */}
      <ThirtyDayChallengesSection />

  

 
      {/* 7. Weekly Diet & Meal Regimen Card (Gated by Addon) */}
      {isAddonActive(S, 'diet_regimen') && (
        <DietRegimenTodayCard
          S={S}
          todayISO={todayISO()}
        />
      )}

      {/* GLP-1 Metabolic Companion Card (Gated by Addon) */}
      {isAddonActive(S, 'glp1_companion') && (
        <Glp1TodayCard S={S} todayISO={todayISO()} />
      )}

      {/* 8. Intermittent Fasting Card (addon switched on, or the legacy fasting diet style) */}
      {fastingEnabled(S, user) && (
        <FastingTodayCard S={S} />
      )}

      {/* 8. Calorie Counter & Macronutrients Card */}
      <CalorieTodayCard S={S} todayISO={todayISO()} />
      <VideoCoursesCarousel />

      {/* 8. Daily Water & Hydration Tracker Card (Gated by Addon) */}
      {isAddonActive(S, 'water_hydration') && (
        <WaterTrackerCard
          S={S}
          today={todayISO()}
        />
      )}

      {/* 9. Women's Health & Menstrual Cycle Card (Gated by Female Profile & Addon) */}
      {shouldShowWomensCard && (
        <MenstrualCycleCard
          currentDay={cycleData.day}
          cycleLength={cycleData.cycleLength}
          phase={cycleData.phase}
          hasData={true}
          onClick={() => nav('/womens')}
        />
      )}

      {/* 10. Daily Caffeine & Sleep Window Card (Gated by Addon) */}
      {isAddonActive(S, 'caffeine_window') && (
        <CaffeineTodayCard
          S={S}
          today={todayISO()}
        />
      )}

      {/* 10. Daily Smart Sleep & Recovery Tracker Card (Gated by Addon) */}
      {isAddonActive(S, 'sleep_recovery') && (
        <SleepTodayCard
          S={S}
          today={todayISO()}
        />
      )}

      {/* 11. Daily Training Note, Mood & Energy Tag */}
      <DailyNoteCard
        S={S}
        todayISO={todayISO()}
      />

      {/* 12. Workplace & Desk Stretch Feature ("الان چی بهت می‌خوره؟") */}
      {/* <WorkplaceStretchCard /> */}

      {/* 13. BioPad Knowledge, Articles & Podcast Card */}
      <TodayArticlesCard />

      {/* 9. Contextual Daily Smart Tip Banner */}
      <TodaySmartTipBanner
        isActive={Boolean(S?.active)}
        isDoneToday={Boolean(doneToday)}
        hasRoutinesToday={todayRoutines.length > 0}
      />

      {/* 14. Solar sessions, skin trend and reminder (add-on gated) */}
      <TodaySolarSection />
    </div>
  )
}
