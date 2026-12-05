import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import {
  DAILY_MAX_SCORE,
  POINTS_PER_RESISTANCE,
  calcSavedCalories,
} from '@domains/nutrition/lib/temptations/temptations-model.js'

const TOTAL_STEPS = Math.round(DAILY_MAX_SCORE / POINTS_PER_RESISTANCE)

export default function TemptationsTodayStatusCard({
  todayLogs = [],
  todayScore = 0,
  streak = { currentStreak: 0, hasToday: false },
}) {
  const count = todayLogs.length
  const pct = Math.min(100, Math.max(0, Math.round((todayScore / DAILY_MAX_SCORE) * 100)))
  const filledSteps = Math.min(TOTAL_STEPS, Math.floor(todayScore / POINTS_PER_RESISTANCE))
  const todaySavedKcal = calcSavedCalories(todayLogs)
  const isMaxed = todayScore >= DAILY_MAX_SCORE

  const statusBadge = isMaxed
    ? 'سقف امروز تکمیل شد ✓'
    : todayScore > 0
      ? 'در مسیر کنترل'
      : 'آماده شروع'

  return (
    <section
      className="card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 shadow-sm"
      data-tone="emerald"
      aria-label="وضعیت امروز مدیریت وسوسه"
    >
      {/* Compact Header */}
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="shieldCheck" tone="emerald" size="sm" />
          <h2 className="!m-0 !text-sm !font-black leading-tight text-[var(--label)]">
            وضعیت امروز
          </h2>
        </div>
        <div className="flex items-center gap-1.5">
          {streak.currentStreak > 0 && (
            <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[10.5px] font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
              🔥 {toPersianDigits(streak.currentStreak)} روز پیاپی
            </span>
          )}
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${
              isMaxed
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            {statusBadge}
          </span>
        </div>
      </div>

      {/* 2-Column Hero Metrics */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Entries Count + Saved Calories */}
        <div className="flex flex-col justify-between rounded-2xl bg-emerald-500/[0.06] p-3.5">
          <span className="text-[11px] font-bold text-[var(--label-2)]">
            تعداد ثبت‌های امروز
          </span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-black tabular-nums text-[var(--label)] sm:text-3xl">
              {toPersianDigits(count)}
            </span>
            <span className="text-[11px] font-semibold text-[var(--label-3)]">
              مورد
            </span>
          </div>
          <span className="mt-1.5 text-[10.5px] font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
            ~{toPersianDigits(todaySavedKcal)} کالری صرفه‌جویی
          </span>
        </div>

        {/* Today Score with Segmented Progress */}
        <div className="flex flex-col justify-between rounded-2xl bg-emerald-500/[0.06] p-3.5">
          <span className="text-[11px] font-bold text-[var(--label-2)]">
            امتیاز امروز
          </span>

          <div className="mt-2">
            <div className="mb-1.5 flex items-baseline justify-between gap-1">
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black tabular-nums text-emerald-700 dark:text-emerald-300 sm:text-3xl">
                  {toPersianDigits(todayScore)}
                </span>
                <span className="text-[11px] font-bold text-[var(--label-3)]">
                  / {toPersianDigits(DAILY_MAX_SCORE)}
                </span>
              </div>
              <span className="text-[10.5px] font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                {toPersianDigits(pct)}٪
              </span>
            </div>

            {/* 4-Step Segmented Bar */}
            <div className="grid grid-cols-4 gap-1" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="درصد امتیاز مقاومت امروز">
              {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx < filledSteps
                      ? 'bg-emerald-600 dark:bg-emerald-400'
                      : 'bg-emerald-500/15'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Insight Sub-strip */}
      <p className="mb-0 mt-3 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-[11px] font-medium leading-5 text-[var(--label-2)]">
        <span className="ms-1 text-emerald-600 dark:text-emerald-400">✦</span>
        {isMaxed
          ? 'عالی! سقف امتیاز امروز کامل شد، اما همچنان می‌توانی مقاومت‌های بعدی را ثبت کنی.'
          : `هر مقاومت موفق ${toPersianDigits(POINTS_PER_RESISTANCE)}+ امتیاز دارد (سقف روزانه ${toPersianDigits(DAILY_MAX_SCORE)} امتیاز).`}
      </p>
    </section>
  )
}
