import React, { useMemo, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { generateChallengeDayPlan } from '@domains/challenges/lib/challenge-day-generator.js'

const fa = toPersianDigits

function buildPreviewDays(challenge) {
  const customDays = Array.isArray(challenge?.program?.days) ? challenge.program.days : []
  const count = customDays.length > 0 ? Math.min(7, customDays.length) : 7
  return Array.from({ length: count }, (_, idx) => {
    const dayNum = idx + 1
    const plan = generateChallengeDayPlan(challenge, dayNum, 'normal')
    const mainCount = plan.mainExercises?.length || 0
    const estCalories = plan.isRestDay
      ? 45
      : Math.max(
          80,
          (plan.mainExercises || []).reduce((sum, ex) => sum + (Number(ex.calories) || 22), 0) *
            Math.max(1, Number(plan.roundsCount) || 1),
        )
    return {
      dayNum,
      plan,
      mainCount,
      estCalories,
      isCoachAuthored: customDays.length > 0,
    }
  })
}

export default function ChallengeProgramPreview({ challenge, accent, onJoinDay }) {
  const days = useMemo(() => buildPreviewDays(challenge), [challenge])
  const [selectedIdx, setSelectedIdx] = useState(0)
  const tabRefs = useRef([])

  const safeIdx = Math.min(selectedIdx, Math.max(0, days.length - 1))
  const current = days[safeIdx]
  if (!current) return null

  const selectTab = index => {
    setSelectedIdx(index)
    const el = tabRefs.current[index]
    if (el) {
      el.focus()
      if (typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      }
    }
  }

  const onTabKeyDown = (event, index) => {
    // RTL tablist: ArrowLeft moves forward (next day), ArrowRight moves backward (previous day)
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      selectTab((index + 1) % days.length)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      selectTab((index - 1 + days.length) % days.length)
    } else if (event.key === 'Home') {
      event.preventDefault()
      selectTab(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      selectTab(days.length - 1)
    }
  }

  const { plan } = current
  const previewExercises = (plan.isRestDay ? plan.cooldownExercises : plan.mainExercises) || []
  const visibleExercises = previewExercises.slice(0, 5)
  const remainingCount = Math.max(0, previewExercises.length - visibleExercises.length)

  return (
    <section
      id="challenge-section-program"
      className="relative overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)]"
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px]"
            style={{ backgroundColor: `${accent}18`, color: accent }}
          >
            <Icon name="dumbbell" style={{ fontSize: 17 }} />
          </span>
          <div>
            <h2 className="m-0 text-[15px] font-black leading-snug text-[var(--label)]">
              پیش‌نمایش برنامه تمرینی
            </h2>
            <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">
              {current.isCoachAuthored
                ? `برنامه اختصاصی مربی · چرخه ${fa(days.length)} روزه`
                : 'نمونه هفته اول · حرکات هر روز قابل ویرایش است'}
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--surface-sunken)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--label-2)]">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />
          <span>{fa(days.length)} روز نمونه</span>
        </span>
      </div>

      {/* Accessible single-row scrollable day tablist */}
      <div
        role="tablist"
        aria-label="روزهای نمونه برنامه تمرینی"
        className="mb-3.5 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ scrollSnapType: 'inline proximity' }}
      >
        {days.map((item, idx) => {
          const isSelected = idx === safeIdx
          return (
            <button
              key={item.dayNum}
              ref={el => { tabRefs.current[idx] = el }}
              type="button"
              role="tab"
              id={`ch-preview-tab-${item.dayNum}`}
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelectedIdx(idx)}
              onKeyDown={e => onTabKeyDown(e, idx)}
              style={{
                scrollSnapAlign: 'start',
                borderBottomColor: isSelected ? accent : 'transparent',
              }}
              className={`relative flex shrink-0 cursor-pointer flex-col items-center gap-0.5 rounded-[14px] border-b-[3px] px-3 py-2 text-center transition-colors ${
                isSelected
                  ? 'bg-[var(--label)] text-[var(--surface)]'
                  : 'bg-[var(--surface-sunken)] text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              <span className="whitespace-nowrap text-[11px] font-black leading-none">
                روز {fa(item.dayNum)}
              </span>
              <span className={`whitespace-nowrap text-[9.5px] font-bold leading-none ${
                isSelected ? 'opacity-80' : 'text-[var(--label-3)]'
              }`}>
                {item.plan.isRestDay ? 'ریکاوری' : `${fa(item.mainCount)} حرکت`}
              </span>
            </button>
          )
        })}
      </div>

      {/* Active Day Panel */}
      <div
        role="tabpanel"
        aria-labelledby={`ch-preview-tab-${current.dayNum}`}
        className="rounded-[16px] border border-[var(--border)] bg-[var(--surface-sunken)] p-3.5"
      >
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[13px] font-black text-[var(--label)]">
                {plan.isRestDay
                  ? `روز ${fa(current.dayNum)} · ریکاوری فعال و کشش`
                  : plan.dayTitle || `روز ${fa(current.dayNum)} · جلسه تمرینی`}
              </span>
              {plan.isRestDay ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  بازیابی عضلانی
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
                  {fa(plan.roundsCount)} راند
                </span>
              )}
            </div>
            {plan.dayFocus && (
              <p className="m-0 mt-1 text-[11px] font-medium text-[var(--label-3)]">
                عضلات هدف: {plan.dayFocus}
              </p>
            )}
          </div>
          {!plan.isRestDay && (
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--surface)] px-2.5 py-1 text-[10.5px] font-black text-[var(--label)]">
              ~{fa(current.estCalories)} کالری
            </span>
          )}
        </div>

        {visibleExercises.length > 0 ? (
          <ul className="m-0 list-none divide-y divide-[var(--border)] p-0">
            {visibleExercises.map((ex, i) => (
              <li key={ex.id || `${ex.exId}_${i}`} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[var(--surface)] text-[10px] font-black text-[var(--label-2)]">
                    {fa(i + 1)}
                  </span>
                  <span className="truncate text-[12px] font-bold text-[var(--label)]">
                    {ex.name}
                  </span>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-lg bg-[var(--surface)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--label-2)]">
                  {ex.type === 'time'
                    ? `${fa(ex.timeSec || 30)} ثانیه`
                    : `${fa(ex.reps || 12)} تکرار`}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-[11.5px] font-medium text-[var(--label-3)]">
            برای این روز کشش سبک و ریکاوری فعال در نظر گرفته شده است.
          </p>
        )}

        {remainingCount > 0 && (
          <p className="m-0 mt-2 text-[10.5px] font-bold text-[var(--label-3)]">
            و {fa(remainingCount)} حرکت دیگر در این جلسه
          </p>
        )}

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
          <span className="truncate text-[10.5px] font-medium text-[var(--label-3)]">
            {plan.quote}
          </span>
          {onJoinDay && (
            <button
              type="button"
              onClick={() => onJoinDay(current.dayNum)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-black text-[var(--label)] transition-colors hover:bg-[var(--label)] hover:text-[var(--surface)]"
            >
              <span>باز کردن روز {fa(current.dayNum)}</span>
              <Icon name="chevronLeft" style={{ fontSize: 11 }} />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
