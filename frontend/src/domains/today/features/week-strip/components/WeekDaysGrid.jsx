import { useMemo } from 'react'
import { t } from '@shared/lib/i18n/i18n.js'
import { fmtDayNum, isoOf, DAYS } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { effectiveRoutineIds } from '@domains/workout/lib/history/history.js'
import { dayNoteOf } from '@domains/workout/lib/day-notes.js'
import Icon from '@shared/ui/Icon.jsx'
import { stripDotClass } from '../lib/strip-day-state.js'
import { isDayPlanOverridden } from '../lib/routine-substitution.js'

// The 7-day calendar row. Each day is a button: its own selection is what drives the inspector below.
export default function WeekDaysGrid({
  wkStart,
  S,
  doneDays,
  today,
  selectedIso,
  isFa,
  frozenDaySet,
  substitutedDayMap = {},
  onSelectDay,
}) {
  // 7-day Strip items with clear indicators
  const items = useMemo(() => {
    if (!wkStart) return []
    const out = []

    for (let i = 0; i < 7; i++) {
      const d = new Date(wkStart)
      d.setDate(wkStart.getDate() + i)
      const iso = isoOf(d)
      const eff = effectiveRoutineIds(S, iso).length > 0
      const ovr = isDayPlanOverridden(S, iso)
      const done = doneDays?.has?.(iso)
      const isDayToday = iso === today
      const isDaySelected = iso === selectedIso
      const isSubstituted = Boolean(substitutedDayMap?.[iso])
      const isFrozenDay = frozenDaySet.has(iso) && !isSubstituted
      const note = dayNoteOf(S, iso)
      const isPast = iso < today

      const dotClass = stripDotClass({ done, eff, isPast, ovr, note, substituted: isSubstituted })

      out.push(
        <button
          key={iso}
          type="button"
          onClick={() => onSelectDay(iso)}
          aria-label={`${t(DAYS[d.getDay()])} ${fmtDayNum(d)}${isFrozenDay ? (isFa ? ' — پوشش فریز' : ' — frozen') : ''}${isSubstituted ? (isFa ? ' — جلسه جایگزین‌شده' : ' — substituted') : ''}`}
          className="group relative flex flex-col items-center gap-1.5 py-1.5 px-0.5 transition-all duration-200 active:scale-95 cursor-pointer bg-transparent border-0 select-none"
        >
          {/* Weekday name */}
          <span
            className={`text-[11px] font-bold tracking-tight transition-colors ${
              isDaySelected
                ? 'text-[#155dfc] dark:text-[#38bdf8] font-black'
                : isDayToday
                  ? 'text-amber-500 dark:text-amber-400 font-bold'
                  : 'text-[var(--label-3)] group-hover:text-[var(--label-2)]'
            }`}
          >
            {t(DAYS[d.getDay()])}
          </span>

          {/* Day number badge — a frozen or substituted day has custom badges */}
          <span
            className={`grid h-8 w-8 place-items-center rounded-xl text-[14px] font-black tabular-nums transition-all ${
              isDaySelected
                ? 'bg-[#155dfc] text-white shadow-xs shadow-blue-600/30 scale-105'
                : isFrozenDay
                  ? `bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 shadow-2xs ${
                      isDayToday ? 'ring-2 ring-amber-500/70' : 'ring-1 ring-cyan-500/30'
                    }`
                  : isSubstituted
                    ? `bg-purple-500/15 text-purple-600 dark:text-purple-300 shadow-2xs ${
                        isDayToday ? 'ring-2 ring-purple-500/70' : 'ring-1 ring-purple-500/30'
                      }`
                    : isDayToday
                      ? 'bg-amber-500 text-white shadow-2xs shadow-amber-500/25 font-black'
                      : 'text-[var(--label)] group-hover:text-[#155dfc]'
            }`}
          >
            {isFrozenDay ? (
              <Icon name="snowflake" style={{ fontSize: 13 }} />
            ) : isFa ? (
              toPersianDigits(fmtDayNum(d))
            ) : (
              fmtDayNum(d)
            )}
          </span>

          {/* Footer slot: the freeze badge replaces the status dot on a shielded day */}
          <span className="flex h-3 items-center justify-center">
            {isFrozenDay ? (
              <span
                className="inline-flex items-center gap-0.5 rounded-full bg-cyan-500/15 px-1 py-[1px] text-[8.5px] font-black leading-none text-cyan-700 dark:text-cyan-300"
                title={isFa ? 'این روز با فریز پوشش داده شد' : 'This day was covered by a freeze'}
              >
                <Icon name="snowflake" style={{ fontSize: 7 }} />
              </span>
            ) : (
              <span className={`h-1.5 w-1.5 rounded-full transition-all ${dotClass} ${isDaySelected ? 'scale-125' : ''}`} />
            )}
          </span>
        </button>
      )
    }
    return out
  }, [wkStart, S, doneDays, today, selectedIso, isFa, frozenDaySet, substitutedDayMap])

  return <div className="grid grid-cols-7 gap-1 pt-1 pb-1">{items}</div>
}
