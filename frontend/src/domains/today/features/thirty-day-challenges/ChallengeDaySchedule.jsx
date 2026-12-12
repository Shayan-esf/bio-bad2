import React, { useEffect, useMemo, useRef } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ChallengeDaySchedule({ plan, selectedDay, handleDaySelect, durationDays = 30, restDays = null, completedDays = [] }) {
  const itemRefs = useRef({})
  const week = Math.ceil(selectedDay / 7)
  const totalDays = Math.min(120, Math.max(1, Number(durationDays) || 30))
  const days = useMemo(() => Array.from({ length: totalDays }, (_, i) => i + 1), [totalDays])

  // Keep the active day in view when the plan opens or the day changes.
  useEffect(() => {
    const node = itemRefs.current[selectedDay]
    const container = node?.parentElement
    if (node && container && typeof container.scrollBy === 'function') {
      const item = node.getBoundingClientRect()
      const viewport = container.getBoundingClientRect()
      container.scrollBy({ left: item.left + item.width / 2 - (viewport.left + viewport.width / 2), behavior: 'smooth' })
    }
  }, [selectedDay])

  return (
    <section className="mb-6">
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <h2 className="m-0 text-[13px] font-black text-[var(--label)]">برنامه {toPersianDigits(totalDays)} روزه</h2>
        <span
          className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10.5px] font-black ${
            plan.isRestDay
              ? 'bg-[var(--surface-2)] text-[var(--label-2)]'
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
          const completed = completedDays.includes(d)
          return (
            <button
              key={d}
              ref={el => {
                itemRefs.current[d] = el
              }}
              type="button"
              onClick={() => handleDaySelect(d)}
              aria-current={isCurrent ? 'true' : undefined}
              aria-label={`روز ${toPersianDigits(d)}${completed ? ' تکمیل‌شده' : isRest ? ' ریکاوری' : ''}`}
              className={`flex h-12 w-12 shrink-0 snap-center cursor-pointer flex-col items-center justify-center rounded-2xl border pt-1 text-[12px] font-black transition-all ${
                completed
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : isCurrent
                  ? 'border-transparent bg-black text-white dark:bg-white dark:text-black'
                  : isRest
                    ? 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-3)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {completed ? <Icon name="check" aria-hidden="true" style={{ width: 20, height: 20 }} /> : <span className="leading-none">{toPersianDigits(d)}</span>}
              {!completed && isRest && <Icon name="moon" style={{ fontSize: 8 }} className="mt-0.5" />}
            </button>
          )
        })}
      </div>
    </section>
  )
}
