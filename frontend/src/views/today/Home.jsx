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
import CardHeader from '@shared/ui/CardHeader.jsx'
import TodayWorkoutHeroCard from '@domains/today/features/workout-hero/TodayWorkoutHeroCard.jsx'
import FirstPlanCard from '@domains/today/features/workout-hero/FirstPlanCard.jsx'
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
import ThirtyDayChallengeFlow from '@domains/today/features/thirty-day-challenges/ThirtyDayChallengeFlow.jsx'
import { getGuidedProgramCollection } from '@domains/today/features/guided-programs/guided-programs-data.js'
import { buildGuidedTimeline } from '@domains/today/features/guided-programs/lower-back-routine.js'
import { isWeeklyPlanWorkout } from '@domains/workout/lib/independent-program.js'
import { isAddonActive } from '@domains/addons/lib/addon-store.js'
import { isLocalhost } from '@app/lib/dev-auth.js'

function NextSession({ date }) {
  if (!date || Number.isNaN(date.getTime())) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const day = new Date(date)
  day.setHours(0, 0, 0, 0)
  const relative = day.getTime() <= today.getTime() ? 'امروز یا هر زمان که آماده‌ای' : new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long' }).format(day)
  return <div className="mt-4 flex items-center gap-2 rounded-xl bg-white/55 px-3 py-2.5 text-sm font-bold text-[var(--label-2)] dark:bg-white/10"><Icon name="calendar" size={18} /><span>تمرین بعدی پیشنهادی: <strong className="text-[var(--label)]">{relative}</strong></span></div>
}

function ProgramProgress({ value, total, unit, label, complete }) {
  const safeTotal = Math.max(0, Number(total) || 0)
  const current = Math.min(safeTotal, Math.max(0, Number(value) || 0))
  const percent = safeTotal ? (current / safeTotal) * 100 : 0
  return (
    <div className="mt-5">
      <div className="flex items-end justify-between gap-3">
        <div className="flex items-baseline gap-1.5 text-[var(--label)]">
          <span className="text-[30px] font-black leading-none tabular-nums">{toPersianDigits(current)}</span>
          <span className="text-sm font-bold text-[var(--label-2)]">از {toPersianDigits(safeTotal)} {unit}</span>
        </div>
        <span className={`text-sm font-black tabular-nums ${complete ? 'text-emerald-700 dark:text-emerald-300' : 'text-blue-700 dark:text-blue-300'}`}>{toPersianDigits(Math.round(percent))}٪</span>
      </div>
      <div className={`mt-3 h-3 overflow-hidden rounded-full ${complete ? 'bg-emerald-900/20 dark:bg-emerald-100/25' : 'bg-blue-900/20 dark:bg-blue-100/25'}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={safeTotal} aria-valuenow={current}>
        <div className={`h-full rounded-full transition-[width] duration-300 ${complete ? 'bg-emerald-600 dark:bg-emerald-400' : 'bg-blue-600 dark:bg-blue-400'}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

export default function TodayView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const presenterMode = useStore(s => s.presenterMode)
  const presenterModeKind = useStore(s => s.presenterModeKind)
  const isSamplePresenter = presenterMode && presenterModeKind !== 'empty'
  const update = useStore(s => s.update)
  const [challengeOpen, setChallengeOpen] = useState(false)
  const challengeRuns = S?.challengeRuns || []
  const tracked = S?.trackedProgram
  const trackedChallenge = challengeRuns.find(run => run.runId === tracked?.runId)
  const challengeRun = tracked?.type === 'guided' ? null : (trackedChallenge ? [...challengeRuns].reverse().find(run => run.challengeId === trackedChallenge.challengeId) : [...challengeRuns].reverse().find(run => !run.completedAt) || challengeRuns.at(-1))
  const guidedCollection = tracked?.type === 'guided' ? getGuidedProgramCollection(tracked.collectionId) : null
  const guidedProgram = guidedCollection?.programs.find(program => program.id === tracked?.programId)
  const guidedProgress = guidedProgram ? S?.guidedProgress?.[`${tracked.collectionId}:${guidedProgram.id}`] : null
  const guidedLength = guidedProgram ? buildGuidedTimeline(guidedProgram).length : 0
  const challengeNextDay = challengeRun && Array.from({ length: challengeRun.durationDays }, (_, i) => i + 1).find(day => !challengeRun.completedDays.includes(day))
  const challengeCompletedToday = challengeRun?.lastCompletedDate === todayISO()
  const challengeTodayWorkout = challengeCompletedToday && [...(S?.workouts || [])].reverse().find(w => w.d === todayISO() && w.challenge?.runId === challengeRun.runId && challengeRun.completedDays.includes(w.challenge.day))
  const guidedIsPainRelief = tracked?.collectionId === 'pain-relief'
  const guidedNextSession = guidedProgress?.finished && !guidedProgress?.endedEarly && guidedProgress?.finishedAt
    ? new Date(new Date(guidedProgress.finishedAt).setDate(new Date(guidedProgress.finishedAt).getDate() + 2)) : null
  const challengeNextSession = (() => {
    if (!challengeRun?.lastCompletedDate || challengeRun.completedAt || !challengeNextDay) return null
    const date = new Date(`${challengeRun.lastCompletedDate}T12:00:00`)
    const days = challengeRun.challenge?.program?.days
    const lastDay = Math.max(0, ...challengeRun.completedDays)
    let next = lastDay + 1
    while (next <= challengeRun.durationDays) {
      const rest = Array.isArray(days) && days.length
        ? days[(next - 1) % days.length]?.rest
        : next % 7 === 0
      if (!rest) break
      next += 1
    }
    if (next > challengeRun.durationDays) return null
    date.setDate(date.getDate() + next - lastDay)
    return date
  })()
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
  const planDoneDays = useMemo(() => new Set((S?.workouts || []).filter(isWeeklyPlanWorkout).map(w => w.d)), [S?.workouts])
  const loggedToday = useMemo(() => (S?.workouts || []).filter(w => isWeeklyPlanWorkout(w) && w.d === todayISO()), [S?.workouts])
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
      if (isWeeklyPlanWorkout(w) && w.d && w.d >= startIso && w.d <= endIso) days.add(w.d)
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
    () => getOnboardingChecklistItems(S).filter(item => item.id !== 'supplements').every(item => item.done),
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

      {showOnboardingChecklist && (
        <TodayOnboardingChecklistCard onLogWorkout={onToday} />
      )}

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
      {!S.active && !S.queue && !rotationIds(S).length && !Object.values(S.week || {}).some(ids => [].concat(ids || []).some(id => (S.routines || []).some(r => r.id === id))) ? <FirstPlanCard /> : <TodayWorkoutHeroCard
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
        doneDays={planDoneDays}
        frozenDays={frozenDays}
        plannedPerWeek={plannedPerWeek}
        doneThisWeek={doneThisWeek}
        weekGoalPct={weekGoalPct}
      />}

      {/* 5. Active Challenges Card (Public & Coach Assigned - Gated by Addon) */}
      {isAddonActive(S, 'challenges_gamification') && (
        <TodayChallengesCard />
      )}

      {guidedProgram && (
        <section className={`workout-hero card ${guidedProgress?.finished && !guidedProgress?.endedEarly ? 'emerald' : 'blue'} relative isolate overflow-hidden rounded-[26px] px-5 py-6 text-start`} data-tone={guidedProgress?.finished && !guidedProgress?.endedEarly ? 'emerald' : 'blue'} dir="rtl" aria-label="پیگیری برنامه">
          <CardHeader title={guidedProgram.title} icon={guidedIsPainRelief ? "heart" : "stretch"} tone={guidedIsPainRelief ? "rose" : "indigo"} showOpen={false} className="!mb-0" />
          <ProgramProgress value={guidedProgress?.position || 0} total={guidedLength} unit="بخش" label="پیشرفت تمرین" complete={guidedProgress?.finished && !guidedProgress?.endedEarly} />
          <NextSession date={guidedNextSession} />
          <button type="button" className="mt-4 min-h-12 w-full rounded-xl bg-black px-4 text-sm font-bold text-white dark:bg-white dark:text-black" onClick={() => nav(`${guidedCollection.route}/${guidedProgram.id}${guidedProgress?.finished ? '' : '?play=1'}`)}>{guidedProgress?.finished ? 'مشاهده تمرین' : guidedIsPainRelief ? 'ادامه تمرین تسکین درد' : 'ادامه تمرین کششی'}</button>
        </section>
      )}
      {challengeRun && (challengeNextDay || challengeRun.completedAt) && (
        <section className={`workout-hero card ${challengeRun.completedAt ? 'emerald' : 'blue'} relative isolate overflow-hidden rounded-[26px] px-5 py-6 text-start sm:px-6`} data-tone={challengeRun.completedAt ? 'emerald' : 'blue'} dir="rtl" aria-label="پیگیری چالش">
          <div className="relative z-10">
            <CardHeader
              title={challengeRun.challenge.title}
              icon="trophy"
              tone={challengeRun.completedAt ? 'mint' : 'blue'}
              showOpen={false}
              className="!mb-0"
            />
            <ProgramProgress value={challengeRun.completedDays.length} total={challengeRun.durationDays} unit="روز" label="پیشرفت چالش" complete={challengeRun.completedAt} />
            <NextSession date={challengeNextSession} />
            <div className={`mt-4 grid gap-2 ${challengeRun.completedAt ? 'grid-cols-2' : 'grid-cols-1'}`}>
              <button type="button" className="min-h-12 rounded-xl bg-black px-4 text-sm font-bold text-white transition-opacity active:opacity-80 dark:bg-white dark:text-black" onClick={() => challengeTodayWorkout ? nav('/workout/detail/' + (challengeTodayWorkout.id || challengeTodayWorkout.start || challengeTodayWorkout.d), { state: { workout: challengeTodayWorkout } }) : setChallengeOpen(true)}>{challengeTodayWorkout ? 'مشاهده گزارش' : challengeRun.completedAt ? 'مشاهده چالش' : `ادامه روز ${toPersianDigits(challengeNextDay)}`}</button>
              {challengeRun.completedAt && <button type="button" className="min-h-12 rounded-xl bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--label)] transition-opacity active:opacity-80" onClick={() => nav('/thirty-day-challenges')}>چالش جدید</button>}
            </div>
          </div>
        </section>
      )}
      {challengeOpen && challengeRun && <ThirtyDayChallengeFlow challenge={challengeRun.challenge} dayNum={challengeNextDay || 1} resume={!challengeRun.completedAt} close={() => setChallengeOpen(false)} />}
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
      {!isSamplePresenter && isAddonActive(S, 'solar_lotion') && <TodaySolarSection />}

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
      {!isSamplePresenter && isHomeSectionVisible(S, 'thirtyDayChallenges', user) && <ThirtyDayChallengesSection />}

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

      {!isSamplePresenter && isHomeSectionVisible(S, 'videoCourses', user) && (
        <HomeFolder
          title={isFa ? 'دوره‌های ویدیویی' : 'Video Courses'}
          detail={isFa ? 'آموزش حرکات ورزشی با مربی' : 'Coach-led exercise videos'}
          tone="blue"
          peek={<VideoCoursesPeek />}
          onTap={() => nav('/video-courses')}
        />
      )}

      {/* 13. BioPad Knowledge, Articles & Podcast Card */}
      {!isSamplePresenter && <TodayArticlesCard />}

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
