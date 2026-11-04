import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import {
  stepsFormatNumber,
  stepsFormatDecimal,
  stepsWeekdayFull,
  stepsDistanceFor,
  stepsCaloriesFor,
} from '../../lib/steps/steps-helper.js'

export default function StepsStreakCard({
  weekBars = [],
  dailyGoal = 10000,
  lastWeekTotal = 58200,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [selectedIndex, setSelectedIndex] = useState(weekBars.length ? weekBars.length - 1 : 0)

  // Calculate streak & week total
  const { currentStreak, weekTotal, deltaPercent, deltaSteps } = useMemo(() => {
    let streak = 0
    // Count consecutive days meeting goal ending at today
    for (let i = weekBars.length - 1; i >= 0; i--) {
      if (weekBars[i].steps >= dailyGoal) {
        streak++
      } else {
        break
      }
    }
    const total = weekBars.reduce((sum, b) => sum + b.steps, 0)
    const weekGoal = dailyGoal * 7
    const delta = total - lastWeekTotal
    const pct = lastWeekTotal > 0 ? Math.round((delta / lastWeekTotal) * 100) : 0
    return {
      currentStreak: streak,
      weekTotal: total,
      weekGoal,
      deltaPercent: pct,
      deltaSteps: delta,
    }
  }, [weekBars, dailyGoal, lastWeekTotal])

  const safeIndex = selectedIndex != null && selectedIndex < weekBars.length
    ? selectedIndex
    : weekBars.length - 1
  const selectedDay = weekBars[safeIndex] || { label: '', steps: 0 }
  const selectedMet = selectedDay.steps >= dailyGoal
  const gap = selectedDay.steps - dailyGoal

  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs text-start relative overflow-hidden transition-all">
      {/* Ever Health Atmospheric Corner Glow */}
      <div
        className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-orange-500/10 dark:bg-orange-500/15 blur-3xl -z-0"
        aria-hidden="true"
      />

      {/* Header and Flame */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="flame" tone="orange" size="sm" />
          <div>
            <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0 truncate">
              {isFa ? 'پیوستگی و رگه هفتگی' : 'Weekly Habit Streak'}
            </h3>
            <p className="text-[11px] text-[var(--label-2)] m-0 mt-0.5">
              {isFa ? 'زنجیره روزهای متوالی دستیابی به هدف گام' : 'Consecutive days reaching daily target'}
            </p>
          </div>
        </div>

        {/* Streak Flame Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-500/15 border border-orange-500/20 text-orange-600 dark:text-orange-400 shrink-0">
          <Icon name="flame" size={15} />
          <span className="text-xs font-black">
            {isFa ? `${stepsFormatNumber(currentStreak)} روز پیاپی` : `${currentStreak}d streak`}
          </span>
        </div>
      </div>

      {/* Week Total & Segmented Bar */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--border)]/60 mb-3.5">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-bold text-[var(--label)]">
            {isFa ? 'مجموع هفته جاری' : 'Current Week Total'}
          </span>
          <span className="text-[11px] text-[var(--label-2)] font-semibold">
            {isFa
              ? `${stepsFormatNumber(weekTotal)} از ${stepsFormatNumber(dailyGoal * 7)} گام`
              : `${stepsFormatNumber(weekTotal)} / ${stepsFormatNumber(dailyGoal * 7)}`}
          </span>
        </div>

        {/* 28-Segment Progress Bar */}
        <div className="flex items-center gap-1 h-2.5 my-2">
          {Array.from({ length: 28 }).map((_, i) => {
            const ratio = (i + 1) / 28
            const filled = (weekTotal / (dailyGoal * 7)) >= ratio
            return (
              <div
                key={i}
                className={`flex-1 h-full rounded-sm transition-colors ${
                  filled ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-slate-200 dark:bg-white/10'
                }`}
              />
            )
          })}
        </div>

        {/* Week-on-week Comparison */}
        <div className="flex items-center gap-1.5 text-[11px] font-bold mt-2">
          {weekTotal === 0 ? (
            <span className="text-[var(--label-2)] font-medium">
              {isFa ? 'داده‌ای برای مقایسه با هفته قبل ثبت نشده است' : 'No data recorded for week-on-week comparison'}
            </span>
          ) : (
            <>
              <Icon
                name={deltaSteps >= 0 ? 'trendingUp' : 'trendingDown'}
                size={13}
                className={deltaSteps >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}
              />
              <span className={deltaSteps >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}>
                {isFa
                  ? deltaSteps >= 0
                    ? `${stepsFormatNumber(Math.abs(deltaPercent))}٪ بیشتر از هفته قبل (+${stepsFormatNumber(deltaSteps)} قدم)`
                    : `${stepsFormatNumber(Math.abs(deltaPercent))}٪ کمتر از هفته قبل (${stepsFormatNumber(deltaSteps)} قدم)`
                  : `${deltaPercent >= 0 ? '+' : ''}${deltaPercent}% vs last week`}
              </span>
            </>
          )}
        </div>
      </div>

      {/* 7 Connected Day Rings */}
      <div className="flex items-center justify-between gap-1 sm:gap-2 my-3 px-1">
        {weekBars.map((b, idx) => {
          const met = b.steps >= dailyGoal
          const isSelected = idx === safeIndex
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className="flex-1 flex flex-col items-center gap-1.5 focus:outline-hidden cursor-pointer group active:scale-95 transition-transform"
            >
              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                  isSelected
                    ? 'scale-110 shadow-md ring-2 ring-emerald-500/30'
                    : 'group-hover:scale-105'
                } ${
                  met
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                    : 'bg-amber-500/10 border-amber-400 text-amber-500'
                }`}
              >
                <Icon name={met ? 'check' : 'minus'} size={15} />
              </div>
              <span
                className={`text-[11px] font-bold transition-colors ${
                  isSelected ? 'text-[var(--label)] font-black' : 'text-[var(--label-2)]'
                }`}
              >
                {b.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* Selected Day Stats Card */}
      <div
        className={`p-3.5 rounded-2xl border transition-all mt-3 ${
          selectedMet
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-950 dark:text-emerald-100'
            : 'bg-amber-500/10 border-amber-500/20 text-amber-950 dark:text-amber-100'
        }`}
      >
        <div className="flex items-center gap-2 mb-2 text-xs font-black">
          <Icon name={selectedMet ? 'checkCircle' : 'info'} size={15} />
          <span>
            {stepsWeekdayFull(selectedDay.label)} —{' '}
            {selectedMet
              ? isFa ? `${stepsFormatNumber(gap)} قدم بالاتر از هدف روزانه` : `${stepsFormatNumber(gap)} steps above target`
              : isFa ? `${stepsFormatNumber(Math.abs(gap))} قدم کمتر از هدف روزانه` : `${stepsFormatNumber(Math.abs(gap))} steps below target`}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-black/5 dark:border-white/5 text-center">
          <div>
            <div className="text-[10px] opacity-75 font-semibold">{isFa ? 'گام' : 'Steps'}</div>
            <div className="text-xs sm:text-sm font-black mt-0.5">
              {stepsFormatNumber(selectedDay.steps)}
            </div>
          </div>
          <div className="border-x border-black/5 dark:border-white/5">
            <div className="text-[10px] opacity-75 font-semibold">{isFa ? 'مسافت' : 'Distance'}</div>
            <div className="text-xs sm:text-sm font-black mt-0.5">
              {stepsFormatDecimal(stepsDistanceFor(selectedDay.steps), 1)} {isFa ? 'کم' : 'km'}
            </div>
          </div>
          <div>
            <div className="text-[10px] opacity-75 font-semibold">{isFa ? 'کالری' : 'Calories'}</div>
            <div className="text-xs sm:text-sm font-black mt-0.5">
              {stepsFormatNumber(stepsCaloriesFor(selectedDay.steps))} {isFa ? 'کالری' : 'kcal'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
