import { useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { fmtDate, fmtDur, todayISO, exCount, DAYN, toPersianDigits } from '@shared/lib/i18n/format.js'
import { effectiveRoutineIds, workoutDay } from '@domains/workout/lib/history/history.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { closeThenNav } from '@app/lib/nav.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import RoutineIllustration, { ROUTINE_ILLUSTRATIONS } from '@shared/ui/RoutineIllustration.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { glyphOf } from '@app/lib/glyphs.js'
import { useSheetKeyboard, tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { deriveSessionName } from '@domains/workout/lib/session-merge.js'
import { workoutsOn } from '@domains/workout/lib/history/backfill.js'
import { isWeeklyPlanWorkout } from '@domains/workout/lib/independent-program.js'
import { queueRemaining, pinState } from '@domains/sync/lib/queue.js'
import { DAY_NOTE_LABEL, DAY_NOTE_ICON, dayNoteOf, canNoteDay } from '@domains/workout/lib/day-notes.js'
import { logPastWorkoutSheet, workoutDetailSheet } from '@app/sheets.jsx'
import { useUI } from '@store/ui/useUI.js'
import { chooseFixedWeek } from '@domains/workout/lib/rotation.js'
import { completedRoutineWorkoutInWeek } from '@domains/today/features/week-strip/lib/routine-substitution.js'
import { figureOf } from '@domains/exercises/lib/exercises.js'
import { ExercisePreviewRow } from '@domains/today/index.js'
import { buildRoutineExercises } from '@domains/today/features/workout-hero/lib/hero-plan.js'
import WorkoutChoiceSheet from '@shared/ui/WorkoutChoiceSheet.jsx'
import { DayNote, dayNoteSheet, WorkoutDateEdit, workoutDateSheet, WorkoutDurationEdit, workoutDurationSheet } from './day-sheets-editors.jsx'
import { DayAssign, dayAssignSheet } from './day-sheets-assign.jsx'
export { DayNote, dayNoteSheet, WorkoutDateEdit, workoutDateSheet, WorkoutDurationEdit, workoutDurationSheet, DayAssign, dayAssignSheet }

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

const normalizeRoutineSearch = value => String(value ?? '').normalize('NFKC').toLowerCase()
  .replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\s\u200c]+/g, ' ').trim()

export function DayOverride({ iso, close, onSelectRoutine }) {
  const st = useStore(s => s.S)
  const [isExercisesExpanded, setExercisesExpanded] = useState(false)
  const [query, setQuery] = useState('')
  const searchRef = useRef(null)
  const dayPlan = st?.dayPlan || {}
  const routines = Array.isArray(st?.routines) ? st.routines : []
  const showSearch = Boolean(onSelectRoutine && routines.length >= 4)
  const onSearchFocus = useSheetKeyboard(searchRef, showSearch)
  const hasOvr = dayPlan[iso] !== undefined
  // A fulfilled pin (a coach session pinned here and since done) reads as no override, as it does
  // everywhere else — the row to clear the leftover entry stays.
  const changed = hasOvr && pinState(st, dayPlan[iso]) !== 'done'
  // The plan the day would have without its override — the weekday's routines, and in a coach
  // week the queue's session for the day in front of them, same as the Home row shows.
  const { [iso]: _ovr, ...noOvr } = dayPlan
  const weeklyIds = effectiveRoutineIds({ ...st, dayPlan: noOvr }, iso)
  const weeklyNames = weeklyIds.map(id => routines.find(r => r.id === id)?.name).filter(Boolean)
  const weeklyDefaultLabel = weeklyNames.length ? deriveSessionName(weeklyNames) : t('Rest')
  // A weekday can hold several routines; the per-date override stays single-pick, so picking
  // one here collapses a combined day to it (docs/dev/COMBINE_ROUTINES.md §8). The check marks
  // show everything currently planned for the day.
  const effIds = effectiveRoutineIds(st, iso)
  const activeRoutines = effIds.map(id => routines.find(r => r.id === id)).filter(Boolean)
  const activePlanLabel = activeRoutines.length ? deriveSessionName(activeRoutines.map(r => r.name).filter(Boolean)) : t('Rest')
  const totalPlannedExercises = activeRoutines.reduce((sum, r) => sum + (r?.ex || r?.exercises || []).length, 0)
  const exercises = isExercisesExpanded
    ? buildRoutineExercises(activeRoutines, null, st?.restSec)
    : []
  const isFa = baseLang(getLang()) === 'fa'
  const fmtCount = n => (isFa ? toPersianDigits(String(n)) : String(n))
  const today = todayISO()
  const isToday = iso === today
  const isPast = iso < today
  const dayWorkouts = workoutsOn(st, iso).filter(workout =>
    isWeeklyPlanWorkout(workout) && (workout.routineId || workout.routineIds?.length || workout.entries?.some(entry => entry.rid)))
  const isLogged = dayWorkouts.length > 0
  const lastLogged = dayWorkouts.at(-1) || null
  const lastLoggedDurMs = lastLogged ? Math.max(0, (lastLogged.end || 0) - (lastLogged.start || 0)) : 0
  const lastLoggedExCount = lastLogged?.entries?.length || 0
  // A planned day in the past with nothing logged was missed — or trained and never logged,
  // like a run you forgot to start the app for (#284). Logging it opens "Log a past workout" on
  // that date with the day's routines picked, where the time and the duration can still change.
  const missed = isPast && effIds.length > 0 && !isLogged
  const pastUnlogged = isPast && !isLogged
  const isRestDay = !isLogged && effIds.length === 0
  const logIt = () => { close(); logPastWorkoutSheet({ iso, routineIds: effIds }) }
  // A note on a day off (#261, lib/workout/day-notes.js): offered on today and past days with nothing
  // logged, kept in view on any day that already has one. Quiet on purpose: a row, not a button.
  const note = dayNoteOf(st, iso)
  const canNote = !!note || (canNoteDay(iso) && !isLogged)

  const stateMeta = isLogged
    ? {
        key: 'completed',
        icon: 'trophy',
        iconTone: 'mint',
        badge: t("Completed"),
        dotClass: 'bg-emerald-500 dark:bg-emerald-400',
        badgeClass: 'bg-[#eaf9f1] text-[#15803d] dark:bg-emerald-500/15 dark:text-emerald-300 border-emerald-500/20',
        heroBorder: 'border-emerald-500/25 dark:border-emerald-400/20',
        glowStyle: 'radial-gradient(circle at 100% 0%, rgba(34, 197, 94, 0.14), transparent 62%)',
      }
    : missed
      ? {
          key: 'missed',
          icon: 'bolt',
          iconTone: 'rose',
          badge: t("Missed"),
          dotClass: 'bg-rose-500 dark:bg-rose-400',
          badgeClass: 'bg-[#fee2e2] text-[#b91c1c] dark:bg-rose-500/15 dark:text-rose-300 border-rose-500/20',
          heroBorder: 'border-rose-500/25 dark:border-rose-400/20',
          glowStyle: 'radial-gradient(circle at 100% 0%, rgba(244, 63, 94, 0.13), transparent 62%)',
        }
      : isToday && effIds.length > 0
        ? {
            key: 'today',
            icon: 'dumbbell',
            iconTone: 'blue',
            badge: t("Today"),
            dotClass: 'bg-blue-500 dark:bg-blue-400',
            badgeClass: 'bg-blue-500/12 text-blue-700 dark:text-blue-300 border-blue-500/20',
            heroBorder: 'border-blue-500/25 dark:border-blue-400/20',
            glowStyle: 'radial-gradient(circle at 100% 0%, rgba(21, 93, 252, 0.13), transparent 62%)',
          }
        : isRestDay
          ? {
              key: 'rest',
              icon: 'batteryCharging',
              iconTone: 'amber',
              badge: t("Rest day"),
              dotClass: 'bg-amber-500 dark:bg-amber-400',
              badgeClass: 'bg-[#fef3c7] text-[#b45309] dark:bg-amber-500/15 dark:text-amber-300 border-amber-500/20',
              heroBorder: 'border-amber-500/25 dark:border-amber-400/20',
              glowStyle: 'radial-gradient(circle at 100% 0%, rgba(245, 158, 11, 0.15), transparent 62%)',
            }
          : {
              key: 'planned',
              icon: 'calendar',
              iconTone: 'indigo',
              badge: t("Planned"),
              dotClass: 'bg-indigo-500 dark:bg-indigo-400',
              badgeClass: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/20',
              heroBorder: 'border-indigo-500/20 dark:border-indigo-400/20',
              glowStyle: 'radial-gradient(circle at 100% 0%, rgba(99, 102, 241, 0.13), transparent 62%)',
            }
  // The coach week's sessions still to do come first, in slot order: picking one here pins it
  // to this day — the same per-date override, read back by queueNext (lib/sync/queue.js). A session
  // already pinned to another day says so in place of its exercise count. Done sessions and
  // your own routines follow in the plain list.
  const remaining = queueRemaining(st)
  // Your own rotation's pass (its rotationId matches the saved rotation) is your loop, not a coach's week.
  const ownLoop = !!st.queue && !!st.rotation && st.queue.rotationId === st.rotation.id
  const coach = remaining.map(id => routines.find(r => r.id === id)).filter(Boolean)
  // Active pins straight from the plan (earliest day per session, today or later) — not the
  // row's 'pinned' items, which leave out the session pinned to today itself.
  const pinnedOn = Object.entries(dayPlan).filter(([d, id]) => d >= todayISO() && remaining.includes(id)).sort()
    .reduce((m, [d, id]) => (m[id] ? m : { ...m, [id]: d }), {})
  const completedInWeekCount = routines.reduce((n, r) => n + (completedRoutineWorkoutInWeek(st, r, iso) ? 1 : 0), 0)
  const set = v => {
    if (onSelectRoutine) {
      close()
      onSelectRoutine(v)
      return
    }
    update(s => {
      s.dayPlan = s.dayPlan || {}
      if (!v) {
        delete s.dayPlan[iso]
      } else if (v === 'rest') {
        s.dayPlan[iso] = 'rest'
      } else {
        s.dayPlan[iso] = v
        const targetWd = new Date(iso + 'T12:00:00').getDay()
        s.week = s.week || {}
        // Remove v from other weekdays in s.week so moving routine to another day cancels old day
        Object.keys(s.week).forEach(d => {
          if (Number(d) !== Number(targetWd)) {
            const remaining = [].concat(s.week[d] || []).filter(x => x !== v)
            if (remaining.length) s.week[d] = remaining
            else delete s.week[d]
          }
        })
        // Ensure target weekday in s.week has v
        const curWd = [].concat(s.week[targetWd] || [])
        if (!curWd.includes(v)) {
          s.week[targetWd] = [v]
        }
        // Clean up dayPlan overrides for other days that had v
        Object.entries(s.dayPlan).forEach(([dIso, val]) => {
          if (dIso !== iso && val === v) {
            delete s.dayPlan[dIso]
          }
        })
      }
    })
    close()
    toast(v === '' ? t('Back to weekly plan') : v === 'rest' ? t('{0} set to rest', fmtDate(iso)) : t('{0} planned for {1}', (routines.find(r => r.id === v) || {}).name, fmtDate(iso)))
  }
  const row = r => {
    const exCountNum = (r?.ex || r?.exercises || []).length
    const completedWorkout = completedRoutineWorkoutInWeek(st, r, iso)
    const completedDateIso = completedWorkout ? workoutDay(completedWorkout) : null
    const isCompletedOnThisDay = Boolean(completedDateIso && completedDateIso === iso)
    const isCompletedEarlier = Boolean(completedWorkout && !isCompletedOnThisDay)
    const isPlannedForDay = effIds.includes(r.id)
    const isWeeklyDefault = weeklyIds.includes(r.id)
    const isPinnedOther = Boolean(pinnedOn[r.id] && pinnedOn[r.id] !== iso)

    // Distinct visual materiality per state:
    // 1) Completed on this exact day -> soft mint celebratory lock
    // 2) Completed earlier this week -> recessed dashed stone/sage stamp (clearly non-selectable & distinct from active)
    // 3) Currently planned for this day -> crisp elevated active ring (blue/rose)
    // 4) Available routine -> clean interactive card, with a clear weekly-default badge when applicable
    const itemSurfaceClass = isCompletedOnThisDay
      ? 'cursor-not-allowed !bg-emerald-500/[0.08] dark:!bg-emerald-400/[0.1] !border-emerald-500/35 dark:!border-emerald-400/30 !shadow-none'
      : isCompletedEarlier
        ? 'cursor-not-allowed !bg-slate-100/80 dark:!bg-white/[0.03] !border-dashed !border-emerald-600/25 dark:!border-emerald-400/20 !shadow-none'
        : isPlannedForDay
          ? missed
            ? 'cursor-pointer active:scale-[0.985] !bg-rose-500/[0.07] dark:!bg-rose-400/[0.09] !border-rose-500/45 dark:!border-rose-400/35 shadow-xs ring-1 ring-rose-500/15'
            : 'cursor-pointer active:scale-[0.985] !bg-blue-500/[0.07] dark:!bg-blue-400/[0.1] !border-blue-500/45 dark:!border-blue-400/40 shadow-xs ring-1 ring-blue-500/15'
          : 'cursor-pointer active:scale-[0.985] hover:!bg-[var(--surface-2)] hover:!border-blue-500/30 dark:hover:!border-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'

    const iconTone = isCompletedOnThisDay || isCompletedEarlier
      ? 'mint'
      : isPlannedForDay
        ? (missed ? 'rose' : 'blue')
        : isWeeklyDefault
          ? 'indigo'
          : 'slate'

    const RowElement = onSelectRoutine ? 'button' : 'div'
    const rowAction = onSelectRoutine
      ? { type: 'button', disabled: Boolean(completedWorkout), onClick: () => set(r.id) }
      : completedWorkout ? {} : tappable(() => set(r.id))

    return (
      <RowElement
        key={r.id}
        className={`item transition-all duration-150 ${itemSurfaceClass}`}
        aria-disabled={Boolean(completedWorkout)}
        aria-current={isPlannedForDay && !isCompletedEarlier ? 'true' : undefined}
        {...rowAction}
      >
        {(() => {
          const displayIcon = glyphOf(r.emoji) || 'dumbbell'
          const useRoutineArt = !isCompletedOnThisDay && ROUTINE_ILLUSTRATIONS.includes(displayIcon)
          return (
            <CardIcon
              className={isCompletedEarlier ? 'opacity-65' : ''}
              name={isCompletedOnThisDay ? 'trophy' : displayIcon}
              tone={iconTone}
              size="md"
            >
              {useRoutineArt ? <RoutineIllustration name={displayIcon} size={28} /> : undefined}
            </CardIcon>
          )
        })()}
        <span className="grow" style={{ minWidth: 0 }}>
          <span className="flex items-center gap-1.5 min-w-0">
            <span className={`tt font-semibold text-[14.5px] leading-tight ${onSelectRoutine ? 'workout-choice__routine-title' : 'truncate'} ${isCompletedEarlier ? 'text-[var(--label-2)]' : 'text-[var(--label)]'}`}>
              {r.name}
            </span>
          </span>
          <span className="mt-1 flex items-center flex-wrap gap-1.5">
            <span className={`ss text-xs leading-tight ${isCompletedEarlier ? 'text-emerald-700/80 dark:text-emerald-300/80 font-medium' : 'text-[var(--label-2)]'}`}>
              {completedWorkout
                ? (isFa ? `انجام‌شده · ${fmtDate(completedDateIso, true)}` : `Completed · ${fmtDate(completedDateIso, true)}`)
                : isPinnedOther ? fmtDate(pinnedOn[r.id], true) : exCount(exCountNum)}
            </span>
            {isWeeklyDefault && !onSelectRoutine && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 dark:bg-indigo-400/15 px-1.5 py-0.5 text-[10px] font-bold leading-none text-indigo-700 dark:text-indigo-300">
                <Icon name="star" style={{ fontSize: 10 }} aria-hidden="true" />
                {t("Weekly default")}
              </span>
            )}
            {isPinnedOther && !completedWorkout && (
              <span className="inline-flex items-center rounded-full bg-slate-500/10 dark:bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[var(--label-2)]">
                {t("Pinned elsewhere")}
              </span>
            )}
          </span>
        </span>
        {isCompletedOnThisDay ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#eaf9f1] dark:bg-emerald-500/20 px-2.5 py-1 text-[10.5px] font-bold text-[#15803d] dark:text-emerald-300">
            <Icon name="checkCircle" style={{ fontSize: 13 }} aria-hidden="true" />
            {t("Done")}
          </span>
        ) : isCompletedEarlier ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/[0.08] dark:bg-emerald-400/10 px-2 py-1 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
            <Icon name="check" style={{ fontSize: 11 }} aria-hidden="true" />
            {t("Done")}
          </span>
        ) : isPlannedForDay ? (
          <span className={`w-6 h-6 rounded-full flex items-center justify-center flex-none shadow-xs ${
            missed
              ? 'bg-rose-500 text-white dark:bg-rose-400 dark:text-rose-950'
              : 'bg-blue-600 text-white dark:bg-blue-400 dark:text-blue-950'
          }`}>
            <Icon name="check" className="text-xs font-bold" aria-hidden="true" />
          </span>
        ) : onSelectRoutine ? (
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={16} className="shrink-0 text-[var(--label-2)]" />
        ) : (
          <span className="w-6 h-6 flex items-center justify-center flex-none" aria-hidden="true">
            <span className="w-5 h-5 rounded-full border-2 border-slate-300/90 dark:border-white/20 transition-colors" />
          </span>
        )}
      </RowElement>
    )
  }
  if (onSelectRoutine) {
    const searchLabel = isFa ? 'جست‌وجوی روتین' : 'Search routines'
    const searchTerm = normalizeRoutineSearch(query)
    const choices = [...coach, ...routines.filter(r => !remaining.includes(r.id))]
      .filter(r => normalizeRoutineSearch(r.name).includes(searchTerm))

    return (
      <WorkoutChoiceSheet
        title={t("Choose a workout routine")}
        subtitle={fmtDate(iso, true)}
        icon="dumbbell"
        tone="blue"
        close={close}
        toolbar={showSearch && (
          <div className="picker-search workout-choice__search" data-nodrag>
            <Icon name="search" size={18} />
            <input
              type="search"
              ref={searchRef}
              value={query}
              onChange={event => setQuery(event.target.value)}
              onFocus={onSearchFocus}
              aria-label={searchLabel}
              placeholder={searchLabel}
              autoComplete="off"
            />
            {query && (
              <button
                type="button"
                className="workout-choice__icon-button"
                aria-label={isFa ? 'پاک کردن جست‌وجو' : 'Clear search'}
                onClick={() => { setQuery(''); searchRef.current?.focus() }}
              >
                <Icon name="x" />
              </button>
            )}
          </div>
        )}
      >
        {choices.length ? (
          <div className="list workout-choice__routines">{choices.map(row)}</div>
        ) : (
          <p className="workout-choice__empty" role="status">
            {routines.length
              ? (isFa ? 'روتینی با این نام پیدا نشد.' : 'No matching routines.')
              : t("You have no workout routines yet.")}
          </p>
        )}
      </WorkoutChoiceSheet>
    )
  }

  const pickerHeadingText = isRestDay
    ? (t("Want to train? Pick a routine"))
    : isLogged
      ? (t("Adjust plan for this day"))
      : missed
        ? (t("Or switch this day’s plan"))
        : (t("Switch routine for this day"))

  return <>
    {/* Priority 1: State-Personalized Atmospheric Hero Card */}
    <div
      className={`relative overflow-hidden mb-3.5 rounded-3xl bg-white/85 dark:bg-white/[0.04] border ${stateMeta.heroBorder} p-4 shadow-xs`}
      style={{ backgroundImage: stateMeta.glowStyle }}
    >
      <div className="flex items-center gap-3">
        <CardIcon name={stateMeta.icon} tone={stateMeta.iconTone} size="md" />
        <div className="min-w-0 grow">
          <div className="flex items-center justify-between gap-2">
            <h3 className="!text-[17px] !font-extrabold tracking-tight text-[var(--label)] !m-0 !leading-tight truncate">
              {fmtDate(iso, true)}
            </h3>
            <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold leading-none ${stateMeta.badgeClass}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${stateMeta.dotClass}`} aria-hidden="true" />
              {stateMeta.badge}
            </span>
          </div>
          <div className="muted small !text-xs text-[var(--label-2)] mt-1 flex items-center flex-wrap gap-1.5 leading-normal">
            <span>
              {t('Weekly plan:')}{' '}
              <strong className="font-bold text-[var(--label)]">{weeklyDefaultLabel}</strong>
            </span>
            {changed && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10.5px] font-bold bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                · {t('changed for this day')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* State-specific primary body & CTA */}
      {isLogged && lastLogged && (
        <div className="mt-3.5 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
          <div className="min-w-0 mb-3">
            <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              {dayWorkouts.length > 1
                ? (isFa ? `${fmtCount(dayWorkouts.length)} جلسه ثبت‌شده در این روز` : `${dayWorkouts.length} workouts logged`)
                : (t("Logged workout"))}
            </div>
            <div className="text-[14.5px] font-extrabold text-[var(--label)] mt-0.5 leading-snug">
              {lastLogged.name || (t("Workout session"))}
            </div>
            {(lastLoggedDurMs >= 60000 || lastLoggedExCount > 0) && (
              <div className="mt-1 flex items-center gap-2 text-[11px] font-semibold text-[var(--label-2)] tabular-nums">
                {lastLoggedDurMs >= 60000 && (
                  <span className="inline-flex items-center gap-1">
                    <Icon name="clock" style={{ fontSize: 12 }} aria-hidden="true" />
                    {fmtDur(lastLoggedDurMs)}
                  </span>
                )}
                {lastLoggedExCount > 0 && (
                  <span>· {exCount(lastLoggedExCount)}</span>
                )}
              </div>
            )}
          </div>
          <div className="flex">
            <Button
              variant="primary"
              onClick={() => { close(); workoutDetailSheet(lastLogged) }}
              className="w-full whitespace-nowrap !min-h-[40px] !py-2 !px-3 !text-xs !rounded-xl"
            >
              {t("View report")}
            </Button>
          </div>
        </div>
      )}

      {!isLogged && missed && (
        <div className="mt-3.5 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
          <div className="mb-2.5">
            <div className="text-sm font-extrabold text-[var(--label)] truncate">{activePlanLabel}</div>
            <p className="m-0 mt-1 text-xs font-medium text-rose-700/90 dark:text-rose-300/90 leading-relaxed">
              {isFa
                ? 'این جلسه هنوز ثبت نشده؛ اگر انجامش داده‌اید ثبت کنید یا به استراحت تغییر دهید.'
                : 'This planned session has not been logged yet.'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="primary" onClick={logIt} className="flex-1 whitespace-nowrap shadow-xs !min-h-[40px] !py-2 !text-xs !rounded-xl">
              {t("Log this workout")}
            </Button>
            {effIds[0] && (
              <Button
                variant="tinted"
                onClick={() => closeThenNav(close, `/plan/r/${effIds[0]}`)}
                className="flex-1 whitespace-nowrap !min-h-[40px] !py-2 !text-xs !rounded-xl"
              >
                {t("Edit routine exercises")}
              </Button>
            )}
          </div>
        </div>
      )}

      {!isLogged && !missed && effIds.length > 0 && (
        <div className="mt-3.5 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
          <button
            type="button"
            aria-expanded={isExercisesExpanded}
            onClick={() => setExercisesExpanded(open => !open)}
            className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-2xl border border-black/[0.05] dark:border-white/[0.07] bg-white/75 dark:bg-white/[0.04] px-3 py-2 text-start transition-colors hover:bg-white dark:hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            <span className="w-8 h-8 rounded-xl bg-blue-500/12 text-blue-600 dark:text-blue-300 flex items-center justify-center flex-none">
              <Icon name="list" size={16} aria-hidden="true" />
            </span>
            <span className="grow min-w-0">
              <span className="block text-xs font-extrabold text-[var(--label)] truncate">
                {isToday
                  ? (isFa ? `حرکات تمرین امروز (${fmtCount(totalPlannedExercises)})` : `Today’s exercises (${totalPlannedExercises})`)
                  : (isFa ? `حرکات برنامه (${fmtCount(totalPlannedExercises)})` : `Planned exercises (${totalPlannedExercises})`)}
              </span>
              <span className="block text-[11px] font-medium text-[var(--label-2)] truncate mt-0.5">
                {activePlanLabel}
              </span>
            </span>
            <Icon name={isExercisesExpanded ? 'chevronUp' : 'chevronDown'} size={16} className="text-[var(--label-3)] shrink-0" aria-hidden="true" />
          </button>
          {isExercisesExpanded && (
            <div className="mt-2.5 flex flex-col gap-2">
              {exercises.map((ex, index) => (
                <ExercisePreviewRow
                  key={`${ex.id}-${index}`}
                  ex={ex}
                  index={index}
                  figure={figureOf(st)}
                  isFa={isFa}
                  unit={st?.unit}
                />
              ))}
              {!exercises.length && (
                <p className="m-0 px-2 py-2 text-xs text-[var(--label-2)]">
                  {t("No exercises found.")}
                </p>
              )}
              <Button
                variant="tinted"
                icon="pencil"
                onClick={() => closeThenNav(close, `/plan/r/${effIds[0]}`)}
                className="!w-auto !min-h-[36px] !py-1.5 !px-3 !text-xs !rounded-xl self-start"
              >
                {t("Edit routine exercises")}
              </Button>
            </div>
          )}
        </div>
      )}

      {isRestDay && (
        <div className="mt-3.5 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
          <p className="m-0 text-xs font-semibold text-amber-800 dark:text-amber-200 leading-relaxed">
            {changed
              ? (isFa
                  ? 'این روز به‌صورت موقت روی استراحت قرار گرفته است؛ هر زمان خواستید می‌توانید به برنامهٔ هفتگی برگردید.'
                  : 'This day is temporarily set to rest. You can restore the weekly plan anytime.')
              : isToday
                ? (isFa
                    ? 'امروز روز استراحت و ریکاوری عضلات است؛ در صورت تمایل می‌توانید از لیست زیر برنامه انتخاب کنید.'
                    : 'Today is a scheduled rest day. Pick a routine below if you decide to train.')
                : (isFa
                    ? 'این روز طبق برنامه روی استراحت تنظیم شده است. برای برنامه‌ریزی، یک روتین انتخاب کنید.'
                    : 'This day is set to rest. Pick a routine below to schedule one.')}
          </p>
          {pastUnlogged && (
            <Button
              variant="tinted"
              icon="plusCircle"
              onClick={() => { close(); logPastWorkoutSheet({ iso, routineIds: [] }) }}
              className="w-full mt-2.5 !min-h-[40px] !py-2 !text-xs !rounded-xl"
            >
              {t("Log a workout on this day")}
            </Button>
          )}
        </div>
      )}
    </div>

    {/* Priority 2: Day Note (prominent on missed, rest, and unlogged days) */}
    {canNote && (
      <div className="day-note mb-3.5">
        <div
          className={`item day-note-row cursor-pointer transition-all duration-150 active:scale-[0.985] ${
            note
              ? '!bg-indigo-500/[0.06] dark:!bg-indigo-400/[0.08] !border-indigo-500/30 dark:!border-indigo-400/30 shadow-xs'
              : 'hover:!bg-[var(--surface-2)] !border-dashed !border-slate-300 dark:!border-white/15 !bg-transparent !shadow-none'
          }`}
          {...tappable(() => dayNoteSheet(iso))}
        >
          <CardIcon name={note?.tag ? DAY_NOTE_ICON[note.tag] : 'note'} tone={note ? 'indigo' : 'neutral'} size="sm" />
          <div className="grow" style={{ minWidth: 0 }}>
            {note ? (
              <>
                <div className="tt font-semibold text-sm text-[var(--label)] leading-snug">
                  {note.tag ? t(DAY_NOTE_LABEL[note.tag]) : t('Day note')}
                </div>
                {note.text && (
                  <div className="ss text-xs text-[var(--label-2)] mt-0.5" style={{ whiteSpace: 'pre-wrap' }}>
                    {note.text}
                  </div>
                )}
              </>
            ) : (
              <div className="tt text-sm font-medium text-[var(--label-2)]">
                {t('Add a note for this day')}
              </div>
            )}
          </div>
          <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-white/[0.06] flex items-center justify-center flex-none text-[var(--label-3)]">
            <Icon name={note ? 'pencil' : 'plus'} className="chev text-xs" aria-hidden="true" />
          </div>
        </div>
      </div>
    )}

    {/* Priority 3: Routine & Recovery Picker */}
    <div className="flex items-center justify-between gap-2 px-1 mb-2">
      <span className="text-[11.5px] font-bold text-[var(--label-2)]">
        {pickerHeadingText}
      </span>
      {completedInWeekCount > 0 && routines.length > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 dark:bg-emerald-400/12 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" aria-hidden="true" />
          {isFa
            ? `${fmtCount(completedInWeekCount)} از ${fmtCount(routines.length)} تکمیل‌شده`
            : `${completedInWeekCount}/${routines.length} done`}
        </span>
      )}
    </div>

    {coach.length > 0 && <>
      <h4 className="sec text-[11px] font-bold uppercase tracking-wider text-[var(--label-3)] mt-2 mb-2 px-1">{ownLoop ? t('Your loop') : t('Coach week')}</h4>
      <div className="list" style={{ marginBottom: 10 }}>{coach.map(row)}</div>
    </>}
    <div className={`list ${isLogged ? 'opacity-90' : ''}`}>
      {routines.filter(r => !remaining.includes(r.id)).map(row)}

      {/* Distinct Calm Recovery Material for Rest Row */}
      <div
        className={`item mt-1 cursor-pointer transition-all duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
          effIds.length === 0
            ? '!bg-amber-500/[0.1] dark:!bg-amber-400/[0.12] !border-amber-500/45 dark:!border-amber-400/40 shadow-xs ring-1 ring-amber-500/15'
            : '!bg-amber-500/[0.03] dark:!bg-amber-400/[0.03] !border-amber-500/20 dark:!border-amber-400/15 hover:!bg-amber-500/[0.07] dark:hover:!bg-amber-400/[0.07]'
        }`}
        aria-current={effIds.length === 0 ? 'true' : undefined}
        {...tappable(() => set('rest'))}
      >
        <CardIcon
          name="batteryCharging"
          tone="amber"
          size="md"
        />
        <div className="grow" style={{ minWidth: 0 }}>
          <div className="tt font-semibold text-[14.5px] text-[var(--label)] leading-tight">
            {t('Rest / skip this day')}
          </div>
          <div className="mt-1 flex items-center flex-wrap gap-1.5">
            <span className="text-xs text-amber-800/80 dark:text-amber-200/80 font-medium leading-tight">
              {t("Recovery & muscle rest")}
            </span>
            {weeklyIds.length === 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 dark:bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold leading-none text-amber-800 dark:text-amber-300">
                <Icon name="star" style={{ fontSize: 10 }} aria-hidden="true" />
                {t("Weekly default")}
              </span>
            )}
          </div>
        </div>
        {effIds.length === 0 ? (
          <div className="w-6 h-6 rounded-full bg-amber-500 text-white dark:bg-amber-400 dark:text-amber-950 flex items-center justify-center flex-none shadow-xs">
            <Icon name="check" className="text-xs font-bold" aria-hidden="true" />
          </div>
        ) : (
          <div className="w-6 h-6 flex items-center justify-center flex-none" aria-hidden="true">
            <div className="w-5 h-5 rounded-full border-2 border-amber-400/50 dark:border-amber-300/30 transition-colors" />
          </div>
        )}
      </div>

      {hasOvr && (
        <div
          className="item cursor-pointer transition-all duration-150 !bg-transparent hover:!bg-[var(--surface-2)] active:scale-[0.985] !border-dashed !border-slate-300 dark:!border-white/20 !shadow-none"
          {...tappable(() => set(''))}
        >
          <CardIcon name="reset" tone="neutral" size="md" />
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="tt font-semibold text-[14.5px] text-[var(--label-2)] leading-tight">
              {t('Back to weekly plan')}
            </div>
            <div className="text-xs text-[var(--label-3)] mt-0.5 truncate">
              {isFa ? `بازگشت به: ${weeklyDefaultLabel}` : `Reverts to: ${weeklyDefaultLabel}`}
            </div>
          </div>
          <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-white/[0.06] flex items-center justify-center flex-none text-[var(--label-3)]">
            <Icon name="chevronLeft" className="text-xs rtl:rotate-0 ltr:rotate-180" aria-hidden="true" />
          </div>
        </div>
      )}
    </div>

    {/* Priority 4: Footer Weekly Schedule Link */}
    <div className="mt-3.5 pt-2 border-t border-black/[0.05] dark:border-white/[0.06]">
      <Button
        variant="ghost"
        icon="calendar"
        onClick={() => {
          try { localStorage.setItem('gym_plan_view', 'schedule') } catch {}
          update(chooseFixedWeek)
          closeThenNav(close, '/plan?view=schedule&mode=week')
        }}
        className="w-full text-xs font-semibold py-2.5 rounded-xl text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/[0.06] transition-colors"
      >
        {t("Edit weekly plan")}
      </Button>
    </div>
  </>
}

export const dayOverrideSheet = (iso, onSelectRoutine) => ui().openSheet(close => (
  <DayOverride iso={iso} close={close} onSelectRoutine={onSelectRoutine} />
), { cls: onSelectRoutine ? 'workout-choice-sheet' : '' })
