import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../store/core/useStore.js'
import {
  effectiveRoutines, effectiveRoutineIds, nextTrainingDay,
  lastBW, workoutVolume, setsDone, workSetsDone
} from '../../../lib/history/history.js'
import { fmtDur, todayISO, isoOf, weekStartOf, SATURDAY, weekDayOffset, trRoutineName } from '../../../lib/i18n/format.js'
import { t, dateLocale, baseLang, getLang } from '../../../lib/i18n/i18n.js'
import { dayOverrideSheet, startFlow } from '../../../sheets.jsx'
import Icon from '../../../components/ui/Icon.jsx'
import { queueOf, queueView, weekTally } from '../../../lib/sync/queue.js'
import { scheduleModeOf } from '../../../lib/workout/rotation.js'
import { useConnectionTrouble } from '../../../components/sync/SyncBanner.jsx'

// Modular Feature Components
import ReadinessHeroCard from '../features/readiness/ReadinessHeroCard.jsx'
import MorningCheckInBanner from '../features/readiness/MorningCheckInBanner.jsx'
import RoutineQueueSection from '../features/routine-queue/RoutineQueueSection.jsx'
import TodayWorkoutHeroCard from '../features/workout-hero/TodayWorkoutHeroCard.jsx'
import TodayTrialProgramCard from '../features/trial-program/TodayTrialProgramCard.jsx'
import TodayGoalRingCard from '../features/daily-goals/TodayGoalRingCard.jsx'
import DailyStatsCards from '../features/daily-stats/DailyStatsCards.jsx'
import TodayWeekStrip from '../features/week-strip/TodayWeekStrip.jsx'
import TodaySmartTipBanner from '../features/smart-tip/TodaySmartTipBanner.jsx'
import DailyNoteCard from '../features/daily-note/DailyNoteCard.jsx'
import NutritionTodayCard from '../features/nutrition/NutritionTodayCard.jsx'
import DietRegimenTodayCard from '../features/diet-regimen/DietRegimenTodayCard.jsx'
import CalorieTodayCard from '../features/calories/CalorieTodayCard.jsx'
import WaterTrackerCard from '../features/water-tracker/WaterTrackerCard.jsx'
import CaffeineTodayCard from '../features/caffeine/CaffeineTodayCard.jsx'
import SleepTodayCard from '../features/sleep/SleepTodayCard.jsx'
import TodayArticlesCard from '../features/articles/TodayArticlesCard.jsx'
import TodaySmartEventsBanner from '../features/smart-events/TodaySmartEventsBanner.jsx'
import TodayDedicatedCoachCard from '../features/coach/TodayDedicatedCoachCard.jsx'
import TodayChallengesCard from '../features/challenges/TodayChallengesCard.jsx'
import SystemAnnouncementBanner from '../../../components/ui/SystemAnnouncementBanner.jsx'
import UserExclusiveBadge from '../../../components/ui/UserExclusiveBadge.jsx'
import { isAddonActive } from '../../../lib/addons/addon-store.js'
import { isLocalhost } from '../../../lib/app/dev-auth.js'
import { useCompanion, CompanionBadge } from '../../companion/index.js'

export default function TodayView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const companion = useCompanion()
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
  const trialDismissed = Boolean(S?.trialPlanDismissed)
  const trialAdopted = Boolean(S?.trialPlanAdopted)
  // Show at the very top of the page for guests, new users, or users without an adopted trial plan
  const showTrialAtTop = !trialDismissed && (isGuest || !hasPersonalRoutines || !trialAdopted)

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

  const thisWeekStats = useMemo(() => {
    const list = (S?.workouts || []).filter(w => {
      if (!w?.d) return false
      const d = new Date(w.d + 'T12:00:00')
      return d >= wkStart && d <= wkEnd
    })
    const volume = list.reduce((acc, w) => {
      const vol = Number.isFinite(w.vol) ? w.vol : workoutVolume(w)
      return acc + (Number.isFinite(vol) ? vol : 0)
    }, 0)
    const sets = list.reduce((acc, w) => acc + (workSetsDone(w) || setsDone(w) || 0), 0)
    return { volume, sets }
  }, [S?.workouts, wkStart, wkEnd])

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
    let daysWithPlan = 0
    for (let i = 0; i < 7; i++) {
      const d = new Date(wkStart)
      d.setDate(wkStart.getDate() + i)
      const iso = isoOf(d)
      if (effectiveRoutineIds(S, iso).length > 0) {
        daysWithPlan++
      }
    }
    if (daysWithPlan > 0) return daysWithPlan

    const ownDays = Object.values(S?.week || {}).filter(ids => [].concat(ids || []).filter(id => (S?.routines || []).some(r => r.id === id)).length).length
    if (ownDays > 0) return ownDays
    const qCount = queueOf(S)?.ids?.length
    if (qCount > 0) return qCount
    return S?.targetWeeklySessions || (S?.routines?.length ? Math.min(S.routines.length, 5) : 3)
  }, [S, wkStart])
  const bwPoints = (S?.bodyweight || []).slice(-30).map(b => ({ t: b.t || new Date(b.d).getTime(), y: b.w, d: b.d }))

  const weekGoalPct = plannedPerWeek > 0
    ? Math.min(100, Math.round((doneThisWeek / plannedPerWeek) * 100))
    : (doneThisWeek > 0 ? 100 : 0)

  const onToday = () => {
    if (S?.active) nav('/workout')
    else if (doneToday) nav('/history?focus=' + doneToday.id)
    else if (todayRoutines.length) startFlow(effectiveRoutineIds(S, todayISO()))
    else dayOverrideSheet(todayISO())
  }

  const doneVol = doneToday ? (Number.isFinite(doneToday.vol) ? doneToday.vol : workoutVolume(doneToday)) : 0
  const doneSetsCount = doneToday ? (workSetsDone(doneToday) || setsDone(doneToday) || 0) : 0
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

  return (
    <div className="narrow">
      {/* 1. Header with BioPad Mark & Welcome */}
      <header className="mb-5 mt-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-0.5 flex items-center gap-2.5 flex-wrap">
            <img src="/biopod_mark.svg" alt="" width={28} height={28} className="h-7 w-7 flex-none" />
            <h1 className="truncate text-[22px] font-extrabold leading-tight tracking-tight text-[var(--label)] min-[420px]:text-[26px]">
              {user ? t('Hi {0}', cleanName || user.name) : 'بیو پاد'}
            </h1>
            {displayBadge && (
              <UserExclusiveBadge
                badge={displayBadge}
                size="md"
                className="shadow-xs hover:scale-105 active:scale-95 transition-transform"
              />
            )}
          </div>
          <p className="text-[13px] text-[var(--label-2)]">
            {today.toLocaleDateString(dateLocale(), { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {companion?.name && (
            <CompanionBadge
              name={companion.name}
              colorKey={companion.colorKey}
              level={companion.level}
              size={38}
              onClick={() => {
                if (user?.admin || isLocalhost()) {
                  nav('/companion/onboarding')
                } else {
                  nav('/settings')
                }
              }}
            />
          )}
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

      {/* Broadcast System Announcements */}
      <SystemAnnouncementBanner />

      {/* Trial / Recommended Starter Program Card (Prominently at the very top for guests & new users) */}
      {showTrialAtTop && (
        <TodayTrialProgramCard
          S={S}
          nav={nav}
          onDismiss={() => update(s => { s.trialPlanDismissed = true })}
        />
      )}

      {/* Real-time Contextual Smart Notifications (Class/Gym, Calorie Surplus, Weight Log, Hydration) */}
      <TodaySmartEventsBanner
        S={S}
        todayRoutines={todayRoutines}
        doneToday={doneToday}
        todayName={todayName}
        onToday={onToday}
      />

      {/* Dedicated Coach Status & Follow-up Banner */}
      <TodayDedicatedCoachCard />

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
      {hasPersonalRoutines || !showTrialAtTop ? (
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
        />
      ) : null}

      {/* 5. Active Challenges Card (Public & Coach Assigned - Gated by Addon) */}
      {isAddonActive(S, 'challenges_gamification') && (
        <TodayChallengesCard />
      )}

      {/* 5. Daily Goals & Adherence Ring */}
      <TodayGoalRingCard />

      {/* 6. Daily & Weekly Stats Features */}
      <DailyStatsCards
        S={S}
        nav={nav}
        thisWeekStats={thisWeekStats}
        bwPoints={bwPoints}
        bw={bw}
        delta={delta}
      />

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

      {/* 7. Weekly Diet & Meal Regimen Card (Gated by Addon) */}
      {isAddonActive(S, 'diet_regimen') && (
        <DietRegimenTodayCard
          S={S}
          todayISO={todayISO()}
        />
      )}

      {/* 8. Calorie Counter & Macronutrients Card */}
      <CalorieTodayCard S={S} todayISO={todayISO()} />

      {/* 8. Daily Nutrition & Supplements Card (Gated by Addon) */}
      {isAddonActive(S, 'protein_nutrition') && (
        <NutritionTodayCard
          S={S}
          todayISO={todayISO()}
        />
      )}

      {/* 8. Daily Water & Hydration Tracker Card (Gated by Addon) */}
      {isAddonActive(S, 'water_hydration') && (
        <WaterTrackerCard
          S={S}
          today={todayISO()}
        />
      )}

      {/* 9. Daily Caffeine & Sleep Window Card (Gated by Addon) */}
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

      {/* 11. Daily Training Note, Mood & Energy Tag (Penultimate) */}
      <DailyNoteCard
        S={S}
        todayISO={todayISO()}
      />

      {/* 12. BioPad Knowledge, Articles & Podcast Card */}
      <TodayArticlesCard />

      {/* 9. Contextual Daily Smart Tip Banner (Last) */}
      <TodaySmartTipBanner
        isActive={Boolean(S?.active)}
        isDoneToday={Boolean(doneToday)}
        hasRoutinesToday={todayRoutines.length > 0}
      />
    </div>
  )
}
