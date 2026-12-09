import { useMemo } from 'react'
import { t } from '@shared/lib/i18n/i18n.js'
import { DAYS, fmtDayNum, isoOf } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { effectiveRoutines, workoutDay } from '@domains/workout/lib/history/history.js'
import { dayNoteOf } from '@domains/workout/lib/day-notes.js'
import Icon from '@shared/ui/Icon.jsx'
import { isDayPlanOverridden, workoutMatchesRoutine } from '../../week-strip/lib/routine-substitution.js'
import { getRestReasonMeta, openRestReasonSheet } from './RestReasonSheet.jsx'

export default function ThisWeekStrip({
  wkStart,
  S,
  today,
  selectedIso,
  doneDays,
  frozenDaySet,
  substitutedDayMap = {},
  plannedPerWeek = 0,
  doneThisWeek = 0,
  weekGoalPct = 0,
  isFa,
  onSelectDay,
}) {
  const substitutedSourceSet = useMemo(() => {
    const set = new Set()
    Object.values(substitutedDayMap || {}).forEach(sub => {
      if (sub?.substitutedIso) set.add(sub.substitutedIso)
    })
    return set
  }, [substitutedDayMap])

  const days = useMemo(() => {
    if (!wkStart) return []
    const out = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(wkStart)
      d.setDate(wkStart.getDate() + i)
      const iso = isoOf(d)
      const effRoutines = effectiveRoutines(S, iso)
      const hasPlannedRoutine = effRoutines.length > 0
      const done = Boolean(doneDays?.has?.(iso))
      const isToday = iso === today
      const isSelected = iso === selectedIso
      const isPast = iso < today
      const isSubstitutedSource = substitutedSourceSet.has(iso)
      const isOverridden = isDayPlanOverridden(S, iso)
      const isFrozen = Boolean(frozenDaySet?.has?.(iso))
      const note = dayNoteOf(S, iso)
      const reasonMeta = getRestReasonMeta(note?.tag)
      const isMissed = isPast && hasPlannedRoutine && !done && !isFrozen && !reasonMeta

      let isOffRoutineDone = false
      if (done) {
        const dayWorkouts = (S?.workouts || []).filter(w => workoutDay(w) === iso)
        const doneMatchesPlanned = dayWorkouts.some(w => effRoutines.some(pr => workoutMatchesRoutine(w, pr)))
        const hasExplicitDayOverride = Boolean(S?.dayPlan?.[iso] && S.dayPlan[iso] !== 'rest')
        isOffRoutineDone = isSubstitutedSource || isOverridden || hasExplicitDayOverride || !hasPlannedRoutine || !doneMatchesPlanned
      }

      out.push({
        d,
        iso,
        dayName: t(DAYS[d.getDay()]),
        dayNum: isFa ? toPersianDigits(fmtDayNum(d)) : fmtDayNum(d),
        hasPlannedRoutine,
        done,
        isOffRoutineDone,
        isOverridden,
        isToday,
        isSelected,
        isPast,
        isFrozen,
        reasonMeta,
        isMissed,
      })
    }
    return out
  }, [wkStart, S, today, selectedIso, doneDays, frozenDaySet, substitutedDayMap, substitutedSourceSet, isFa])

  if (!days.length) return null

  return (
    <div className="rounded-[26px] border border-black/[0.06] bg-[var(--surface-1)] px-3 py-3 shadow-xs dark:border-white/[0.08] sm:px-4">
      {plannedPerWeek > 0 && (
        <div className="mb-2.5 flex items-center justify-between gap-3 px-1">
          <span className="text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'این هفته' : t('This week')}
          </span>
          <div className="flex items-center gap-2">
            <div
              role="progressbar"
              aria-label={isFa ? 'پیشرفت برنامه هفتگی' : 'Weekly Progress'}
              aria-valuenow={Math.max(0, Math.min(100, weekGoalPct))}
              className="h-1.5 w-16 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.1] sm:w-20"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none ${
                  doneThisWeek >= plannedPerWeek
                    ? 'bg-emerald-500'
                    : 'bg-blue-600 dark:bg-blue-500'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, weekGoalPct))}%` }}
              />
            </div>
            <span className="text-[11px] font-extrabold tabular-nums text-[var(--label-2)]">
              {isFa
                ? `${toPersianDigits(doneThisWeek)} از ${toPersianDigits(plannedPerWeek)} جلسه`
                : `${doneThisWeek}/${plannedPerWeek}`}
            </span>
          </div>
        </div>
      )}

      {/* 7-day circular strip for the current week */}
      <div className="grid grid-cols-7 gap-1" role="group" aria-label={isFa ? 'روزهای این هفته' : 'Days of this week'}>
        {days.map(day => {
          const isRest = !day.done && !day.isFrozen && (!day.hasPlannedRoutine || Boolean(day.reasonMeta))

          let circleClass =
            'border border-black/10 bg-transparent text-[var(--label-2)] dark:border-white/14'
          let circleContent = <span className="text-xs font-extrabold tabular-nums">{day.dayNum}</span>
          let statusAria = ''

          if (day.done && day.isOffRoutineDone) {
            circleClass =
              'bg-purple-600 text-white shadow-xs shadow-purple-500/25 dark:bg-purple-500 dark:text-white'
            circleContent = <Icon name="swap" style={{ fontSize: 15 }} />
            statusAria = isFa ? 'انجام‌شده (جایگزین / خارج از روتین)' : 'completed (substituted / off-routine)'
          } else if (day.done) {
            circleClass =
              'bg-emerald-500 text-white shadow-xs shadow-emerald-500/25 dark:bg-emerald-500 dark:text-slate-950'
            circleContent = <Icon name="check" style={{ fontSize: 16 }} />
            statusAria = isFa ? 'انجام‌شده' : 'completed'
          } else if (day.isFrozen) {
            circleClass =
              'bg-sky-500/10 text-sky-600 dark:bg-sky-400/12 dark:text-sky-300'
            circleContent = <Icon name="snowflake" style={{ fontSize: 15 }} />
            statusAria = isFa ? 'پوشش فریز' : 'frozen'
          } else if (day.reasonMeta) {
            circleClass =
              'bg-amber-500/10 text-amber-700 dark:bg-amber-400/12 dark:text-amber-300'
            circleContent = <Icon name={day.reasonMeta.icon} style={{ fontSize: 15 }} />
            statusAria = isFa ? day.reasonMeta.fa : day.reasonMeta.en
          } else if (isRest) {
            circleClass =
              'bg-black/[0.04] text-[var(--label-3)] dark:bg-white/[0.06] dark:text-[var(--label-3)]'
            circleContent = <Icon name="bed" style={{ fontSize: 15 }} />
            statusAria = isFa ? 'روز استراحت' : 'rest day'
          } else if (day.isOverridden) {
            circleClass =
              'border border-amber-500/50 bg-amber-500/8 text-amber-700 dark:border-amber-400/50 dark:text-amber-300'
            statusAria = isFa ? 'تغییر موقت' : 'rescheduled'
          } else if (day.isToday) {
            circleClass =
              'border-[1.5px] border-[var(--label)]/35 bg-transparent text-[var(--label)]'
            statusAria = isFa ? 'امروز' : 'today'
          }

          return (
            <button
              key={day.iso}
              type="button"
              onClick={() => {
                onSelectDay(day.iso)
                if (isRest) openRestReasonSheet(day.iso)
              }}
              aria-pressed={day.isSelected}
              aria-current={day.isToday ? 'date' : undefined}
              aria-label={`${day.dayName} ${day.dayNum}${statusAria ? ` — ${statusAria}` : ''}`}
              className={`group flex min-w-0 cursor-pointer select-none flex-col items-center gap-1.5 rounded-2xl border-0 px-0.5 py-2 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-blue-500 ${
                day.isSelected
                  ? 'bg-black/[0.04] dark:bg-white/[0.07]'
                  : 'bg-transparent hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
              }`}
            >
              <span
                className={`text-[10.5px] leading-none tracking-tight transition-colors ${
                  day.isSelected
                    ? 'font-black text-[var(--label)]'
                    : day.isToday
                      ? 'font-extrabold text-[var(--label)]'
                      : 'font-semibold text-[var(--label-3)] group-hover:text-[var(--label-2)]'
                }`}
              >
                {day.dayName}
              </span>

              <span
                className={`grid h-9 w-9 place-items-center rounded-full transition-all duration-150 sm:h-10 sm:w-10 ${circleClass} ${
                  day.isSelected
                    ? 'ring-2 ring-black/20 ring-offset-2 ring-offset-[var(--surface-1)] dark:ring-white/30'
                    : ''
                }`}
              >
                {circleContent}
              </span>

              {/* Quiet spatial anchor dot showing real today */}
              <span className="flex h-1.5 items-center justify-center">
                {day.isToday && (
                  <span
                    className={`h-1 w-1 rounded-full ${
                      day.isSelected ? 'bg-[var(--label)]' : 'bg-[var(--label-3)]'
                    }`}
                  />
                )}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
