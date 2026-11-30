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
          aria-pressed={isDaySelected}
          aria-current={isDayToday ? 'date' : undefined}
          aria-label={`${t(DAYS[d.getDay()])} ${fmtDayNum(d)}${isFrozenDay ? (isFa ? ' — پوشش فریز' : ' — frozen') : ''}${isSubstituted ? (isFa ? ' — جلسه جایگزین‌شده' : ' — substituted') : ''}`}
          className="group relative flex min-w-0 cursor-pointer select-none flex-col items-center gap-1.5 rounded-xl border-0 bg-transparent px-0.5 py-2 transition-colors hover:bg-blue-500/[0.06] focus-visible:outline-2 focus-visible:outline-blue-500 aria-pressed:bg-blue-500/[0.12]"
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
            className={`grid h-8 w-full max-w-8 place-items-center rounded-[10px] text-sm font-black tabular-nums transition-colors ${
              isDaySelected
                ? 'bg-blue-700 text-white shadow-xs shadow-blue-600/30'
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
  }, [wkStart, S, doneDays, today, selectedIso, isFa, frozenDaySet, substitutedDayMap, onSelectDay])

  return <div className="grid grid-cols-7 gap-0.5 rounded-2xl bg-black/[0.025] p-1 dark:bg-white/[0.05] sm:gap-1">{items}</div>
}
