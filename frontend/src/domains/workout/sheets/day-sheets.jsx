import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
// Moved verbatim out of src/app/sheets.jsx (P4). Day override, day note, weekday assignment and a workout's date and duration editors.
import { useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { fmtDate, fmtDur, todayISO, exCount, DAYN, toPersianDigits } from '@shared/lib/i18n/format.js'
import { effectiveRoutineIds, NOTE_MAX, workoutDay } from '@domains/workout/lib/history/history.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { closeThenNav } from '@app/lib/nav.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { Button, Row, Stepper } from '@shared/ui/controls.jsx'
import { glyphOf } from '@app/lib/glyphs.js'
import { useSheetKeyboard, tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { deriveSessionName } from '@domains/workout/lib/session-merge.js'
import { workoutsOn } from '@domains/workout/lib/history/backfill.js'
import { isWeeklyPlanWorkout } from '@domains/workout/lib/independent-program.js'
import { moveWorkout, sameWorkout, startTimeOf, durationMinOf, setWorkoutDuration, MAX_DURATION_MIN, endsInFuture } from '@domains/workout/lib/workout-date.js'
import { queueRemaining, pinState } from '@domains/sync/lib/queue.js'
import { DAY_NOTE_TAGS, DAY_NOTE_LABEL, DAY_NOTE_ICON, dayNoteOf, canNoteDay, withDayNote } from '@domains/workout/lib/day-notes.js'
import { logPastWorkoutSheet, workoutDetailSheet } from '@app/sheets.jsx'
import { useUI } from '@store/ui/useUI.js'
import { chooseFixedWeek } from '@domains/workout/lib/rotation.js'
import { completedRoutineWorkoutInWeek } from '@domains/today/features/week-strip/lib/routine-substitution.js'
import { figureOf } from '@domains/exercises/lib/exercises.js'
import ExercisePreviewRow from '@domains/today/features/workout-hero/components/ExercisePreviewRow.jsx'
import { buildRoutineExercises } from '@domains/today/features/workout-hero/lib/hero-plan.js'

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

export function DayOverride({ iso, close, onSelectRoutine }) {
  const st = useStore(s => s.S)
  const [isExercisesExpanded, setExercisesExpanded] = useState(false)
  const dayPlan = st?.dayPlan || {}
  const routines = Array.isArray(st?.routines) ? st.routines : []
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
        badge: isFa ? 'انجام‌شده' : 'Completed',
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
          badge: isFa ? 'ثبت‌نشده' : 'Missed',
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
            badge: isFa ? 'برنامهٔ امروز' : 'Today',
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
              badge: isFa ? 'روز استراحت' : 'Rest day',
              dotClass: 'bg-amber-500 dark:bg-amber-400',
              badgeClass: 'bg-[#fef3c7] text-[#b45309] dark:bg-amber-500/15 dark:text-amber-300 border-amber-500/20',
              heroBorder: 'border-amber-500/25 dark:border-amber-400/20',
              glowStyle: 'radial-gradient(circle at 100% 0%, rgba(245, 158, 11, 0.15), transparent 62%)',
            }
          : {
              key: 'planned',
              icon: 'calendar',
              iconTone: 'indigo',
              badge: isFa ? 'برنامه‌ریزی‌شده' : 'Planned',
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

    return (
      <div
        key={r.id}
        className={`item transition-all duration-150 ${itemSurfaceClass}`}
        aria-disabled={Boolean(completedWorkout)}
        aria-current={isPlannedForDay && !isCompletedEarlier ? 'true' : undefined}
        {...(completedWorkout ? {} : tappable(() => set(r.id)))}
      >
        <CardIcon
          className={isCompletedEarlier ? 'opacity-65' : ''}
          name={isCompletedOnThisDay ? 'trophy' : (glyphOf(r.emoji) || 'dumbbell')}
          tone={iconTone}
          size="md"
        />
        <div className="grow" style={{ minWidth: 0 }}>
          <div className="flex items-center gap-1.5 min-w-0">
            <div className={`tt font-semibold text-[14.5px] leading-tight truncate ${isCompletedEarlier ? 'text-[var(--label-2)]' : 'text-[var(--label)]'}`}>
              {r.name}
            </div>
          </div>
          <div className="mt-1 flex items-center flex-wrap gap-1.5">
            <div className={`ss text-xs leading-tight ${isCompletedEarlier ? 'text-emerald-700/80 dark:text-emerald-300/80 font-medium' : 'text-[var(--label-2)]'}`}>
              {completedWorkout
                ? (isFa ? `انجام‌شده · ${fmtDate(completedDateIso, true)}` : `Completed · ${fmtDate(completedDateIso, true)}`)
                : isPinnedOther ? fmtDate(pinnedOn[r.id], true) : exCount(exCountNum)}
            </div>
            {isWeeklyDefault && !onSelectRoutine && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 dark:bg-indigo-400/15 px-1.5 py-0.5 text-[10px] font-bold leading-none text-indigo-700 dark:text-indigo-300">
                <Icon name="star" style={{ fontSize: 10 }} aria-hidden="true" />
                {isFa ? 'پیش‌فرض هفتگی' : 'Weekly default'}
              </span>
            )}
            {isPinnedOther && !completedWorkout && (
              <span className="inline-flex items-center rounded-full bg-slate-500/10 dark:bg-white/[0.08] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-[var(--label-2)]">
                {isFa ? 'برنامهٔ روز دیگر' : 'Pinned elsewhere'}
              </span>
            )}
          </div>
        </div>
        {isCompletedOnThisDay ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#eaf9f1] dark:bg-emerald-500/20 px-2.5 py-1 text-[10.5px] font-bold text-[#15803d] dark:text-emerald-300">
            <Icon name="checkCircle" style={{ fontSize: 13 }} aria-hidden="true" />
            {isFa ? 'انجام شد' : 'Done'}
          </span>
        ) : isCompletedEarlier ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/[0.08] dark:bg-emerald-400/10 px-2 py-1 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
            <Icon name="check" style={{ fontSize: 11 }} aria-hidden="true" />
            {isFa ? 'تکمیل‌شده' : 'Done'}
          </span>
        ) : isPlannedForDay ? (
          <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-none shadow-xs ${
            missed
              ? 'bg-rose-500 text-white dark:bg-rose-400 dark:text-rose-950'
              : 'bg-blue-600 text-white dark:bg-blue-400 dark:text-blue-950'
          }`}>
            <Icon name="check" className="text-xs font-bold" aria-hidden="true" />
          </div>
        ) : (
          <div className="w-6 h-6 flex items-center justify-center flex-none" aria-hidden="true">
            <div className="w-5 h-5 rounded-full border-2 border-slate-300/90 dark:border-white/20 transition-colors" />
          </div>
        )}
      </div>
    )
  }
  if (onSelectRoutine) return <>
    <h3>{isFa ? 'انتخاب روتین تمرین' : 'Choose a workout routine'}</h3>
    {routines.length ? (
      <div className="list">{[...coach, ...routines.filter(r => !remaining.includes(r.id))].map(row)}</div>
    ) : (
      <p className="muted">{isFa ? 'هنوز روتینی برای تمرین ندارید.' : 'You have no workout routines yet.'}</p>
    )}
  </>

  const pickerHeadingText = isRestDay
    ? (isFa ? 'اگر قصد تمرین دارید، انتخاب کنید' : 'Want to train? Pick a routine')
    : isLogged
      ? (isFa ? 'تغییر یا جابه‌جایی برنامهٔ این روز' : 'Adjust plan for this day')
      : missed
        ? (isFa ? 'یا برنامهٔ این روز را تغییر دهید' : 'Or switch this day’s plan')
        : (isFa ? 'تغییر برنامهٔ این روز' : 'Switch routine for this day')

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
                : (isFa ? 'تمرین ثبت‌شده در این روز' : 'Logged workout')}
            </div>
            <div className="text-[14.5px] font-extrabold text-[var(--label)] mt-0.5 leading-snug">
              {lastLogged.name || (isFa ? 'جلسه تمرینی' : 'Workout session')}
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
              {isFa ? 'مشاهده گزارش' : 'View report'}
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
              {isFa ? 'ثبت این جلسه' : t('Log this workout')}
            </Button>
            {effIds[0] && (
              <Button
                variant="tinted"
                onClick={() => closeThenNav(close, `/plan/r/${effIds[0]}`)}
                className="flex-1 whitespace-nowrap !min-h-[40px] !py-2 !text-xs !rounded-xl"
              >
                {isFa ? 'ویرایش روتین' : t('Edit routine exercises')}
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
                  {isFa ? 'برای این برنامه حرکتی ثبت نشده است.' : t('No exercises found.')}
                </p>
              )}
              <Button
                variant="tinted"
                icon="pencil"
                onClick={() => closeThenNav(close, `/plan/r/${effIds[0]}`)}
                className="!w-auto !min-h-[36px] !py-1.5 !px-3 !text-xs !rounded-xl self-start"
              >
                {isFa ? 'ویرایش حرکات' : t('Edit routine exercises')}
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
              {isFa ? 'ثبت دستی تمرین در این روز (آزاد)' : t('Log a workout on this day')}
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
              {isFa ? 'استراحت و ریکاوری عضلانی' : 'Recovery & muscle rest'}
            </span>
            {weeklyIds.length === 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 dark:bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-bold leading-none text-amber-800 dark:text-amber-300">
                <Icon name="star" style={{ fontSize: 10 }} aria-hidden="true" />
                {isFa ? 'پیش‌فرض هفتگی' : 'Weekly default'}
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
        {isFa ? 'تنظیم و ویرایش برنامه هفتگی' : t('Edit weekly plan')}
      </Button>
    </div>
  </>
}

export const dayOverrideSheet = (iso, onSelectRoutine) => ui().openSheet(close => (
  <DayOverride iso={iso} close={close} onSelectRoutine={onSelectRoutine} />
))

export function DayNote({ iso, close }) {
  const noteRef = useRef(null)
  const onNoteFocus = useSheetKeyboard(noteRef)
  const st = useStore(s => s.S)
  const had = dayNoteOf(st, iso)
  const [tag, setTag] = useState(had?.tag || null)
  const [text, setText] = useState(had?.text || '')
  const write = v => {
    update(s => { s.dayNotes = withDayNote(s.dayNotes, iso, v) })
    close()
  }
  const save = () => {
    const clean = text.trim().slice(0, NOTE_MAX)
    if (!tag && !clean && !had) { close(); return }
    write({ tag, text: clean })
    toast(tag || clean ? t('Noted. See you next session!') : t('Note removed'))
  }
  const remove = () => { write(null); toast(t('Note removed')) }
  return <>
    <h3>{fmtDate(iso, true)}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Life happens. Leave yourself a note, and the missed-day nudge lets this one go.')}</div>
    <div className="chips" style={{ margin: '0 0 12px' }}>
      {DAY_NOTE_TAGS.map(k => <button key={k} className={'chip nocap' + (tag === k ? ' on' : '')} aria-pressed={tag === k}
        onClick={() => setTag(tag === k ? null : k)}><Icon name={DAY_NOTE_ICON[k]} /> {t(DAY_NOTE_LABEL[k])}</button>)}
    </div>
    <textarea ref={noteRef} className="input" rows={3} maxLength={NOTE_MAX} value={text}
      placeholder={t('Anything else? (optional)')}
      onFocus={onNoteFocus} onChange={e => setText(e.target.value)} />
    <div style={{ height: 18 }} />
    <Button variant="primary" onClick={save}>{t('Save')}</Button>
    {had && <><div style={{ height: 10 }} /><Button variant="ghost" icon="trash" onClick={remove}>{t('Remove note')}</Button></>}
  </>
}

export const dayNoteSheet = iso => ui().openSheet(close => <DayNote iso={iso} close={close} />)

export function DayAssign({ day, close }) {
  const st = useStore(s => s.S)
  const week = st?.week || {}
  const routines = Array.isArray(st?.routines) ? st.routines : []
  const cur = [].concat(week[day] || [])
  const toggle = id => update(s => {
    s.week = s.week || {}
    const ids = [].concat(s.week[day] || [])
    const willAdd = !ids.includes(id)
    if (willAdd) {
      // Remove id from any other weekday in s.week so routine moves exclusively
      Object.keys(s.week).forEach(d => {
        if (Number(d) !== Number(day)) {
          const remaining = [].concat(s.week[d] || []).filter(x => x !== id)
          if (remaining.length) s.week[d] = remaining
          else delete s.week[d]
        }
      })
      s.week[day] = [id]
    } else {
      delete s.week[day]
    }
    // Clean up stale dayPlan overrides that assigned this routine
    if (s.dayPlan) {
      Object.entries(s.dayPlan).forEach(([dIso, val]) => {
        if (val === id) {
          delete s.dayPlan[dIso]
        }
      })
    }
  })
  const rest = () => {
    update(s => {
      s.week = s.week || {}
      delete s.week[day]
    })
    close()
  }
  return <>
    <h3 style={{ marginBottom: 2 }}>{t(DAYN[day])}</h3>
    <div className="muted small" style={{ marginBottom: 10 }}>
      {baseLang(getLang()) === 'fa'
        ? 'یک روتین یا روز استراحت را برای این روز انتخاب کنید.'
        : 'Pick one routine or rest day for this weekday.'}
    </div>
    <div className="list menu-list">
      <div className="item menu-item" {...tappable(rest)}><span className="lrow-i" style={{ background: 'var(--surface-3)' }}><Icon name="batteryCharging" /></span><div className="grow"><div className="tt">{t('Rest day')}</div></div><span className={'menu-on' + (!cur.length ? ' is-on' : '')}><Icon name="check" /></span></div>
      {routines.map(r => {
        const on = cur.includes(r.id)
        const count = (r?.ex || r?.exercises || []).length
        return <div key={r.id} className="item menu-item" aria-pressed={on} {...tappable(() => toggle(r.id))}>
          <span className="lrow-i"><Icon name={glyphOf(r.emoji)} /></span>
          <div className="grow"><div className="tt">{r.name}</div><div className="ss">{exCount(count)}</div></div>
          <span className={'menu-on' + (on ? ' is-on' : '')}><Icon name="check" /></span>
        </div>
      })}
    </div>
    <div style={{ height: 12 }} />
    <Button variant="primary" onClick={close}>{t('Done')}</Button>
  </>
}

export const dayAssignSheet = day => ui().openSheet(close => <DayAssign day={day} close={close} />)

export function WorkoutDateEdit({ w, onDone, close }) {
  const [date, setDate] = useState(w.d)
  const [time, setTime] = useState(startTimeOf(w))
  const today = todayISO()
  const save = () => {
    if (!date || date > today) { toast(t('Pick a day up to today')); return }
    // Nothing to do, and nothing to push: a no-op save and a workout deleted from another
    // sheet both just close.
    if (date === w.d && time === startTimeOf(w)) { close(); return }
    if (!(S().workouts || []).some(x => sameWorkout(x, w))) { close(); return }
    // It keeps its length, so the end it would have is what has to be in the past.
    if (endsInFuture(date, time, durationMinOf(w))) { toast(t('That’s still in the future. Try an earlier start.')); return }
    update(s => {
      const next = moveWorkout(s.workouts, w, date, time)
      if (next) s.workouts = next
    })
    close()
    onDone && onDone()
    toast(t('Workout moved'))
  }
  return <>
    <h3>{t('Change date & time')}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('The session keeps its length. Personal records are worked out again from the new order.')}</div>
    <Row icon="calendar" title={t('Date')}>
      <PersianDateField className="timef" value={date} max={today} onChange={e => setDate(e.target.value)} /></Row>
    <Row icon="clock" title={t('Start time')}>
      <input type="time" className="timef" value={time} onChange={e => setTime(e.target.value)} /></Row>
    <div style={{ height: 18 }} />
    <Button variant="primary" onClick={save}>{t('Save')}</Button>
  </>
}

export const workoutDateSheet = (w, onDone) => ui().openSheet(close => <WorkoutDateEdit w={w} onDone={onDone} close={close} />)

export function WorkoutDurationEdit({ w, onDone, close }) {
  const [dur, setDur] = useState(durationMinOf(w))
  // A cleared field reads as 0, and saving that made the session one minute long without a word
  // (QA 1.3.9): it is refused with the reason under the field, and the saved length stays.
  const durInvalid = !(dur >= 1)
  const durTooLong = dur > MAX_DURATION_MIN
  const save = () => {
    if (durInvalid) { toast(t('Enter how long it took (at least 1 minute).')); return }
    if (durTooLong) { toast(t('That’s more than a day. Keep it to 24 hours or less.')); return }
    let changed = false
    update(s => {
      const next = setWorkoutDuration(s.workouts, w, dur)   // at least a minute, however the field was left
      if (next) { s.workouts = next; changed = true }
    })
    close()
    if (!changed) return
    onDone && onDone()
    toast(t('Duration changed'))
  }
  return <>
    <h3>{t('Change duration')}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Forgot to finish on time? Set how long the session really took. It keeps its start time and its sets.')}</div>
    {/* min 0, not 1: the stepper would put a cleared field back to 1 as it lost focus to Save. */}
    {/* No max either: one would cut a typo down to a day on blur and save that without a word. */}
    <Stepper label={t('Duration')} unit={t('min')} value={dur} step={5} min={0} decimal={false} invalid={durInvalid || durTooLong} onChange={v => setDur(Math.round(v))} />
    {durInvalid && <div className="small" style={{ color: 'var(--red)', marginTop: 6 }}>{t('Enter how long it took (at least 1 minute).')}</div>}
    {durTooLong && <div className="small" style={{ color: 'var(--red)', marginTop: 6 }}>{t('That’s more than a day. Keep it to 24 hours or less.')}</div>}
    <div style={{ height: 18 }} />
    <Button variant="primary" onClick={save}>{t('Save')}</Button>
  </>
}

export const workoutDurationSheet = (w, onDone) => ui().openSheet(close => <WorkoutDurationEdit w={w} onDone={onDone} close={close} />)
