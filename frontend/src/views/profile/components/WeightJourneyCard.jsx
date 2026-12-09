import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ProfileBox } from './ProfileShared.jsx'

/**
 * Weight & Goal Journey Card with built-in Privacy Toggle (Show/Hide):
 * - Current weight + Target weight + 30-day delta pill
 * - Progress bar from startWeight -> targetWeight
 */
export default function WeightJourneyCard({
  weightJourney,
  hidden = false,
  onToggleHidden,
  onOpenWeightTrend,
  isFa = true,
}) {
  const fmt = n => (isFa ? toPersianDigits(n) : String(n))
  const {
    currentWeight,
    targetWeight,
    startWeight,
    delta30,
    progressPct = 0,
    unit = 'کیلوگرم',
  } = weightJourney || {}

  const mask = val => (hidden ? '•••' : val)

  return (
    <ProfileBox
      title={isFa ? 'مسیر وزن و هدف' : 'Weight & Goal Journey'}
      onMore={onOpenWeightTrend}
      moreLabel={isFa ? 'روند وزن' : 'Trend'}
      glowColor="rgba(14, 165, 233, 0.14)"
    >
      {/* Header row with Privacy Toggle */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[30px] font-black text-[var(--label)] leading-none tabular-nums">
              {currentWeight ? mask(fmt(currentWeight)) : '—'}
            </span>
            <span className="text-[13px] font-semibold text-[var(--label-2)]">
              {currentWeight ? unit : ''}
            </span>
            {targetWeight && (
              <span className="text-[13px] font-medium text-[var(--label-3)] tabular-nums">
                / {mask(fmt(targetWeight))}
              </span>
            )}
          </div>
          <div className="mt-1.5 text-[11px] font-semibold text-[var(--label-2)]">
            {hidden
              ? (isFa ? 'مقادیر برای حفظ حریم خصوصی مخفی شده‌اند' : 'Values hidden for privacy')
              : targetWeight
                ? (isFa
                    ? `${fmt(progressPct)}٪ مسیر تا وزن هدف طی شده`
                    : `${progressPct}% of goal reached`)
                : (isFa ? 'وزن هدف هنوز تعیین نشده است' : 'No target weight set yet')}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!hidden && delta30 !== null && delta30 !== undefined && (
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold tabular-nums ${
                delta30 === 0
                  ? 'bg-[var(--surface-3)] text-[var(--label-2)]'
                  : 'bg-[#EAF9F1] dark:bg-emerald-500/15 text-[#15803D] dark:text-emerald-300'
              }`}
              dir="ltr"
            >
              {delta30 > 0 ? `+${fmt(delta30)}` : fmt(delta30)} {isFa ? 'کگ' : 'kg'}
            </span>
          )}
          <button
            type="button"
            onClick={onToggleHidden}
            aria-label={hidden ? (isFa ? 'نمایش وزن' : 'Show weight') : (isFa ? 'مخفی کردن وزن' : 'Hide weight')}
            title={hidden ? (isFa ? 'نمایش وزن' : 'Show weight') : (isFa ? 'مخفی کردن وزن' : 'Hide weight')}
            className="w-8 h-8 rounded-full bg-[var(--surface-card)] border border-black/[0.06] dark:border-white/[0.1] hover:bg-[var(--surface-3)] flex items-center justify-center text-[var(--label-2)] cursor-pointer active:scale-90 transition-all"
          >
            {hidden ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Progress Track */}
      <div className="mt-4">
        <div className="h-2.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-l from-[#0284C7] to-[#38BDF8] transition-all duration-500"
            style={{ width: `${hidden ? 0 : Math.max(currentWeight && targetWeight ? 4 : 0, progressPct)}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] font-bold text-[var(--label-3)] tabular-nums">
          <span>
            {isFa ? 'شروع:' : 'Start:'} {startWeight ? mask(fmt(startWeight)) : '—'}
          </span>
          <span>
            {isFa ? 'هدف:' : 'Goal:'} {targetWeight ? mask(fmt(targetWeight)) : '—'}
          </span>
        </div>
      </div>
    </ProfileBox>
  )
}
