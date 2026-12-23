import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardHeader from '@shared/ui/CardHeader.jsx'
import {
  DAILY_MAX_SCORE,
  POINTS_PER_RESISTANCE,
  calcSavedCalories,
} from '@domains/nutrition/lib/temptations/temptations-model.js'

const TOTAL_STEPS = Math.round(DAILY_MAX_SCORE / POINTS_PER_RESISTANCE)
const RING_SIZE = 74
const RING_STROKE = 7
const RING_R = (RING_SIZE - RING_STROKE) / 2
const RING_C = 2 * Math.PI * RING_R

export default function TemptationsTodayStatusCard({
  todayLogs = [],
  todayScore = 0,
  streak = { currentStreak: 0, hasToday: false },
}) {
  const count = todayLogs.length
  const pct = Math.min(100, Math.max(0, Math.round((todayScore / DAILY_MAX_SCORE) * 100)))
  const filledSteps = Math.min(TOTAL_STEPS, Math.floor(todayScore / POINTS_PER_RESISTANCE))
  const todaySavedKcal = calcSavedCalories(todayLogs)
  const remainingScore = Math.max(0, DAILY_MAX_SCORE - todayScore)
  const isMaxed = todayScore >= DAILY_MAX_SCORE
  const dashOffset = RING_C - (pct / 100) * RING_C

  const statusText = isMaxed
    ? 'سقف امروز تکمیل شد ✓'
    : todayScore > 0
      ? 'در مسیر کنترل هستی'
      : 'آماده شروع امروز'

  return (
    <section
      className="card emerald relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-[var(--surface-1)] to-emerald-500/[0.03] p-4 shadow-sm"
      data-tone="emerald"
      aria-label="وضعیت امروز مدیریت وسوسه"
    >
      <CardHeader
        title="وضعیت امروز"
        icon="shieldCheck"
        tone="emerald"
        size="sm"
        className="!mb-3"
      />

      {/* Hero Score Block + Animated Progress Ring */}
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.07] p-3.5">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-bold text-emerald-800/80 dark:text-emerald-200/80">
            امتیاز امروز
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[32px] font-black leading-none tabular-nums text-emerald-700 dark:text-emerald-300">
              {toPersianDigits(todayScore)}
            </span>
            <span className="text-xs font-extrabold text-[var(--label-3)]">
              / {toPersianDigits(DAILY_MAX_SCORE)}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-emerald-600/12 px-2.5 py-0.5 text-[10.5px] font-extrabold text-emerald-800 dark:text-emerald-200">
              {statusText}
            </span>
            {streak.currentStreak > 0 && (
              <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10.5px] font-extrabold tabular-nums text-amber-800 dark:text-amber-300">
                🔥 {toPersianDigits(streak.currentStreak)} روز
              </span>
            )}
          </div>
        </div>

        {/* Circular Progress Ring */}
        <div
          className="relative shrink-0"
          style={{ width: RING_SIZE, height: RING_SIZE }}
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="درصد امتیاز مقاومت امروز"
        >
          <svg width={RING_SIZE} height={RING_SIZE} className="-rotate-90">
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_R}
              fill="none"
              stroke="currentColor"
              strokeWidth={RING_STROKE}
              className="text-emerald-500/18"
            />
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_R}
              fill="none"
              stroke="currentColor"
              strokeWidth={RING_STROKE}
              strokeLinecap="round"
              strokeDasharray={RING_C}
              strokeDashoffset={dashOffset}
              className="text-emerald-600 transition-[stroke-dashoffset] duration-500 ease-out dark:text-emerald-400"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm font-black tabular-nums text-emerald-800 dark:text-emerald-200">
              {toPersianDigits(pct)}٪
            </span>
          </div>
        </div>
      </div>

      {/* 4-Step Segmented Milestone Bar */}
      <div className="mt-2.5 grid grid-cols-4 gap-1.5" aria-hidden="true">
        {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
          <div
            key={idx}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx < filledSteps
                ? 'bg-emerald-600 dark:bg-emerald-400'
                : 'bg-emerald-500/15'
            }`}
          />
        ))}
      </div>

      {/* 3 Glanceable KPI Tiles */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-black/[0.035] px-2.5 py-2 text-center dark:bg-white/[0.05]">
          <span className="block text-[10.5px] font-bold text-[var(--label-2)]">تعداد ثبت‌های امروز</span>
          <strong className="mt-0.5 block text-[14px] font-black tabular-nums text-[var(--label)]">
            {toPersianDigits(count)} مورد
          </strong>
        </div>

        <div className="rounded-xl bg-black/[0.035] px-2.5 py-2 text-center dark:bg-white/[0.05]">
          <span className="block text-[10.5px] font-bold text-[var(--label-2)]">صرفه‌جویی</span>
          <strong className="mt-0.5 block text-[14px] font-black tabular-nums text-emerald-700 dark:text-emerald-300">
            ~{toPersianDigits(todaySavedKcal)}
          </strong>
        </div>

        <div className="rounded-xl bg-black/[0.035] px-2.5 py-2 text-center dark:bg-white/[0.05]">
          <span className="block text-[10.5px] font-bold text-[var(--label-2)]">تا سقف</span>
          <strong className="mt-0.5 block text-[14px] font-black tabular-nums text-[var(--label)]">
            {isMaxed ? '✓' : toPersianDigits(remainingScore)}
          </strong>
        </div>
      </div>
    </section>
  )
}
