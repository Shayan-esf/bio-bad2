import React, { useEffect, useMemo, useRef } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ChallengeDaySchedule({ plan, selectedDay, handleDaySelect, durationDays = 30, restDays = null }) {
  const itemRefs = useRef({})
  const week = Math.ceil(selectedDay / 7)
  const totalDays = Math.min(120, Math.max(1, Number(durationDays) || 30))
  const days = useMemo(() => Array.from({ length: totalDays }, (_, i) => i + 1), [totalDays])

  // Keep the active day in view when the plan opens or the day changes.
  useEffect(() => {
    const node = itemRefs.current[selectedDay]
    if (node && typeof node.scrollIntoView === 'function') {
      node.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
    }
  }, [selectedDay])

  return (
    <section className="mb-4">
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <h2 className="m-0 text-[11px] font-black text-[var(--label-2)]">برنامه {toPersianDigits(totalDays)} روزه</h2>
        <span
          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-black ${
            plan.isRestDay
              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
              : 'bg-[var(--surface-2)] text-[var(--label-2)]'
          }`}
        >
          {plan.isRestDay ? (
            <>
              <Icon name="moon" style={{ fontSize: 10 }} />
              روز ریکاوری
            </>
          ) : (
            `هفته ${toPersianDigits(week)}`
          )}
        </span>
      </div>

      <div
        className="flex snap-x items-center gap-1.5 overflow-x-auto pb-1.5 pt-0.5"
        style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}
      >
        {days.map(d => {
          const isRest = restDays ? restDays.has(d) : d % 7 === 0
          const isCurrent = d === selectedDay
          return (
            <button
              key={d}
              ref={el => {
                itemRefs.current[d] = el
              }}
              type="button"
              onClick={() => handleDaySelect(d)}
              aria-current={isCurrent ? 'true' : undefined}
              aria-label={`روز ${toPersianDigits(d)}${isRest ? ' ریکاوری' : ''}`}
              className={`flex h-10 w-10 shrink-0 snap-center cursor-pointer flex-col items-center justify-center rounded-2xl border text-[12px] font-black transition-all ${
                isCurrent
                  ? 'border-transparent bg-[var(--accent)] text-[var(--on-acc)] shadow-md'
                  : isRest
                    ? 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-3)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              <span className="leading-none">{toPersianDigits(d)}</span>
              {isRest && <Icon name="moon" style={{ fontSize: 8 }} className="mt-0.5" />}
            </button>
          )
        })}
      </div>
    </section>
  )
}
