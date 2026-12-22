import { useMemo } from 'react'
import { t } from '@shared/lib/i18n/i18n.js'
import { DAYS, fmtDayNum, isoOf } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { effectiveRoutines, workoutDay } from '@domains/workout/lib/history/history.js'
import { dayNoteOf } from '@domains/workout/lib/day-notes.js'
import { WeekArt } from './WeekArt.jsx'
import './week-strip.css'
import { isDayPlanOverridden, workoutMatchesRoutine } from '../../week-strip/lib/routine-substitution.js'
import { getRestReasonMeta, openRestReasonSheet } from './RestReasonSheet.jsx'
import { isWeeklyPlanWorkout } from '@domains/workout/lib/independent-program.js'

export default function ThisWeekStrip({
  wkStart,
  S,
  today,
  selectedIso,
  doneDays,
  frozenDaySet,
  substitutedDayMap = {},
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
    let sessionCounter = 0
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
      const isSubstituted = Boolean(substitutedDayMap?.[iso])
      const isSubstitutedSource = substitutedSourceSet.has(iso)
      const isOverridden = isDayPlanOverridden(S, iso)
      const isFrozen = Boolean(frozenDaySet?.has?.(iso)) && !isSubstituted
      const note = dayNoteOf(S, iso)
      const reasonMeta = getRestReasonMeta(note?.tag)
      const isMissed = isPast && hasPlannedRoutine && !done && !isFrozen && !isSubstituted && !reasonMeta
      const isRestDay = !done && !isFrozen && (!hasPlannedRoutine || Boolean(reasonMeta))
      const sessionNum = (done || (!isRestDay && hasPlannedRoutine)) ? ++sessionCounter : null
      const sessionLabel = sessionNum != null
        ? (isFa ? toPersianDigits(sessionNum) : String(sessionNum))
        : null

      let isOffRoutineDone = false
      if (done) {
        const dayWorkouts = (S?.workouts || []).filter(w => isWeeklyPlanWorkout(w) && workoutDay(w) === iso)
        const doneMatchesPlanned = dayWorkouts.some(w => effRoutines.some(pr => workoutMatchesRoutine(w, pr)))
        const hasExplicitDayOverride = Boolean(S?.dayPlan?.[iso] && S.dayPlan[iso] !== 'rest')
        isOffRoutineDone = isSubstitutedSource || isOverridden || hasExplicitDayOverride || !hasPlannedRoutine || !doneMatchesPlanned
      }

      out.push({
        iso,
        dayName: t(DAYS[d.getDay()]),
        dayNum: isFa ? toPersianDigits(fmtDayNum(d)) : fmtDayNum(d),
        sessionLabel,
        hasPlannedRoutine,
        done,
        isOffRoutineDone,
        isOverridden,
        isToday,
        isSelected,
        isFrozen,
        reasonMeta,
        isMissed,
      })
    }
    return out
  }, [wkStart, S, today, selectedIso, doneDays, frozenDaySet, substitutedDayMap, substitutedSourceSet, isFa])

  if (!days.length) return null

  return (
    <div className="rounded-[26px] border border-black/[0.06] bg-[var(--surface-1)] px-2.5 py-2.5 shadow-xs dark:border-white/[0.08] sm:px-3.5">
      <div className="grid grid-cols-7 gap-0.5" role="group" aria-label={t("Days of this week")}>
        {days.map((day, idx) => {
          const isRest = !day.done && !day.isFrozen && (!day.hasPlannedRoutine || Boolean(day.reasonMeta))

          const kind = day.done ? 'done' : day.isFrozen ? 'frozen' : isRest ? day.reasonMeta?.id || 'bed' : null
          const statusAria = dayStatus(day, isFa)

          const handleKeyDown = e => {
            const step = e.key === 'ArrowRight' ? (isFa ? -1 : 1)
              : e.key === 'ArrowLeft' ? (isFa ? 1 : -1)
              : e.key === 'Home' ? -idx
              : e.key === 'End' ? (days.length - 1 - idx)
              : 0
            if (!step) return
            e.preventDefault()
            const nextIdx = (idx + step + days.length) % days.length
            const nextDay = days[nextIdx]
            if (!nextDay) return
            onSelectDay(nextDay.iso)
            e.currentTarget.parentElement?.children[nextIdx]?.focus()
          }

          return (
            <button
              key={day.iso}
              type="button"
              onClick={() => {
                onSelectDay(day.iso)
                if (isRest) openRestReasonSheet(day.iso)
              }}
              onKeyDown={handleKeyDown}
              aria-pressed={day.isSelected}
              aria-current={day.isToday ? 'date' : undefined}
              aria-label={`${day.dayName}${day.sessionLabel ? (isFa ? ` — جلسه ${day.sessionLabel}` : ` — session ${day.sessionLabel}`) : ` ${day.dayNum}`}${statusAria ? ` — ${statusAria}` : ''}`}
              aria-haspopup={isRest ? 'dialog' : undefined}
              title={isRest ? (isFa ? 'انتخاب دلیل استراحت' : 'Choose rest reason') : statusAria}
              className="week-day"
            >
              <span className="week-day__name">{day.dayName}</span>
              <span className="week-day__disc" data-state={kind || (day.isMissed ? 'missed' : 'planned')}>
                {kind ? <WeekArt kind={kind} size={44} /> : day.sessionLabel ?? day.dayNum}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function dayStatus(day, isFa) {
  if (day.done) return day.isOffRoutineDone ? t("completed (substituted / off-routine)") : t("completed")
  if (day.isFrozen) return t("frozen")
  if (day.reasonMeta) return isFa ? day.reasonMeta.fa : day.reasonMeta.en
  if (!day.hasPlannedRoutine) return t("rest day")
  if (day.isMissed) return isFa ? 'انجام‌نشده' : 'missed'
  if (day.isOverridden) return t("rescheduled")
  return day.isToday ? t("today") : ''
}
