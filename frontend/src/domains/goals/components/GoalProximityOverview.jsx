import React, { useState, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { todayISO, startOfWeek, isoOf, weekStartOf } from '@shared/lib/i18n/format.js'
import { best1RM, formulaOf } from '@domains/workout/lib/progression/onerm.js'
import { latestMeasurement } from '@domains/workout/lib/history/measurements.js'
import {
  calculateGoalProgress,
  calculateDailyHabitsProgress,
  calculate1RMProgress,
  calculateMeasurementProgress,
  DEFAULT_GOALS,
} from '../lib/goals-model.js'
import Icon from '@shared/ui/Icon.jsx'

export default function GoalProximityOverview({ onSelectTab }) {
  const S = useStore(s => s.S)
  const today = todayISO()
  const [expanded, setExpanded] = useState(false)
  const safeS = useMemo(() => Array.isArray(S?.bodyweight) ? S : { ...(S || {}), bodyweight: [] }, [S])

  // 1. Weight Goal (North Star)
  const weightProgress = useMemo(() => calculateGoalProgress(safeS), [safeS])
  const {
    hasGoal: hasWeightGoal,
    curW,
    targetW,
    deltaToTarget,
    progressPct: weightPct,
    reached: weightReached,
  } = weightProgress

  // 2. Daily Habits (Calories, Protein, Water)
  const dailyProgress = useMemo(() => calculateDailyHabitsProgress(S, today), [S, today])
  const { pillars } = dailyProgress
  const calPillar = pillars.find(p => p.id === 'calories')
  const proteinPillar = pillars.find(p => p.id === 'protein')
  const waterPillar = pillars.find(p => p.id === 'water')

  // 3. Weekly Workouts Progress
  const targetWorkoutDays = Number(S?.goals?.habits?.workoutDaysPerWeek) || Number(S?.profile?.workoutDaysPerWeek) || 4
  const workoutsThisWeek = useMemo(() => {
    const workouts = Array.isArray(S?.workouts) ? S.workouts : []
    const startIso = isoOf(startOfWeek(today, weekStartOf(safeS)))
    return new Set(workouts.map(w => {
      const d = w?.d || w?.date
      return d && d >= startIso && d <= today ? d : null
    }).filter(Boolean)).size
  }, [S?.workouts, safeS, today])
  const workoutPct = Math.min(100, Math.round((workoutsThisWeek / Math.max(1, targetWorkoutDays)) * 100))

  // 4. Strength 1RM Targets Progress (if defined)
  const strengthTargets = S?.goals?.performance?.target1RM || DEFAULT_GOALS.performance.target1RM
  const strengthProgressItems = useMemo(() => {
    const items = []
    Object.entries(strengthTargets).forEach(([key, info]) => {
      if (info?.targetKg && Number(info.targetKg) > 0) {
        const curKg = info?.exerciseId ? Number(best1RM(safeS, info.exerciseId, formulaOf(safeS))?.est) || 0 : 0
        const prog = calculate1RMProgress(curKg, info.targetKg)
        items.push({ key, label: info.labelFa || key, ...prog })
      }
    })
    return items
  }, [strengthTargets, safeS])
  const strengthAvgPct = strengthProgressItems.length > 0
    ? Math.round(strengthProgressItems.reduce((acc, it) => acc + (it.pct || 0), 0) / strengthProgressItems.length)
    : null

  // 5. Body Measurements / BFP Progress (if defined)
  const measurementTargets = S?.goals?.measurements?.targets || {}
  const targetBfp = S?.goals?.measurements?.targetBfp
  const curBfp = latestMeasurement(safeS, 'bodyFat')?.value ?? S?.profile?.bodyMeasurements?.bodyFatPct
  const bfpProg = targetBfp && curBfp ? calculateMeasurementProgress(curBfp, targetBfp, true) : null

  // Compute Overall Proximity Score
  const activeScores = []
  if (hasWeightGoal) activeScores.push(weightPct)
  if (S?.goals?.habits?.workoutDaysPerWeek > 0) activeScores.push(workoutPct)
  if (calPillar?.pct != null) activeScores.push(calPillar.pct)
  if (proteinPillar?.pct != null) activeScores.push(proteinPillar.pct)
  if (waterPillar?.pct != null) activeScores.push(waterPillar.pct)
  if (strengthAvgPct != null) activeScores.push(strengthAvgPct)
  if (bfpProg?.pct != null) activeScores.push(bfpProg.pct)

  const overallAvgPct = activeScores.length > 0
    ? Math.round(activeScores.reduce((a, b) => a + b, 0) / activeScores.length)
    : 0

  return (
    <div className="rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 overflow-hidden transition-all shadow-xs">
      {/* Header Bar */}
      <div
        onClick={() => setExpanded(prev => !prev)}
        role="button"
        tabIndex={0}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setExpanded(prev => !prev)
          }
        }}
        className="w-full p-3.5 flex items-center justify-between gap-3 text-start cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-blue-500/10 dark:bg-blue-400/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Icon name="chart" size={16} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-black text-[var(--label)] leading-tight">
                میزان نزدیکی به اهداف
              </h3>
              <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-blue-500/15 text-blue-700 dark:text-blue-300 tabular-nums">
                {toPersianDigits(overallAvgPct)}٪ کلی
              </span>
            </div>
            <p className="text-[10px] text-[var(--label-3)] font-medium mt-0.5">
              خلاصه وضعیت پیشرفت نسبت به اهداف تعیین‌شده
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] text-[var(--label-3)]">
            <Icon name={expanded ? 'chevronUp' : 'chevronDown'} size={15} />
          </span>
        </div>
      </div>

      {/* Expanded Grid of Closeness Indicators */}
      {expanded && (
        <div className="px-3.5 pb-3.5 pt-1 border-t border-black/5 dark:border-white/5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
            {/* 1. Weight Goal Closeness */}
            <div
              onClick={() => onSelectTab?.('macro')}
              role="button"
              tabIndex={0}
              className="p-2.5 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col gap-1.5 cursor-pointer active:scale-[0.99] hover:border-blue-500/30 transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--label)]">
                  <Icon name="scale" size={13} className="text-blue-500 shrink-0" />
                  <span>وزن و ترکیب بدنی</span>
                </div>
                <span className="text-[11px] font-black text-blue-600 dark:text-blue-400 tabular-nums">
                  {toPersianDigits(weightPct)}٪
                </span>
              </div>

              <div className="flex items-baseline justify-between text-[11px] text-[var(--label-2)] tabular-nums">
                <span>
                  فعلی: {toPersianDigits(curW || '–')} کیلو
                </span>
                <span className="font-bold text-[var(--label)]">
                  هدف: {toPersianDigits(targetW || '–')} کیلو
                </span>
              </div>

              {/* Progress Bar */}
              <div className="h-1.5 w-full rounded-full overflow-hidden bg-black/[0.06] dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-blue-500 to-blue-700 transition-all duration-500"
                  style={{ width: `${Math.max(0, Math.min(100, weightPct))}%` }}
                />
              </div>

              <div className="text-[9.5px] text-[var(--label-3)] font-medium truncate">
                {weightReached
                  ? 'هدف با موفقیت محقق شد 🎉'
                  : hasWeightGoal
                    ? `${toPersianDigits(deltaToTarget)} کیلوگرم فاصله تا هدف`
                    : 'هدف وزنی هنوز تعیین نشده است'}
              </div>
            </div>

            {/* 2. Weekly Workouts Commitment */}
            <div
              onClick={() => onSelectTab?.('habits')}
              role="button"
              tabIndex={0}
              className="p-2.5 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col gap-1.5 cursor-pointer active:scale-[0.99] hover:border-blue-500/30 transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--label)]">
                  <Icon name="dumbbell" size={13} className="text-blue-500 shrink-0" />
                  <span>تعهد تمرینات هفته</span>
                </div>
                <span className="text-[11px] font-black text-blue-600 dark:text-blue-400 tabular-nums">
                  {toPersianDigits(workoutPct)}٪
                </span>
              </div>

              <div className="flex items-baseline justify-between text-[11px] text-[var(--label-2)] tabular-nums">
                <span>
                  انجام‌شده: {toPersianDigits(workoutsThisWeek)} جلسه
                </span>
                <span className="font-bold text-[var(--label)]">
                  هدف: {toPersianDigits(targetWorkoutDays)} جلسه
                </span>
              </div>

              <div className="h-1.5 w-full rounded-full overflow-hidden bg-black/[0.06] dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-blue-500 to-blue-500 transition-all duration-500"
                  style={{ width: `${Math.max(0, Math.min(100, workoutPct))}%` }}
                />
              </div>

              <div className="text-[9.5px] text-[var(--label-3)] font-medium truncate">
                {workoutsThisWeek >= targetWorkoutDays
                  ? 'برنامه تمرینی این هفته کامل شد 🎉'
                  : `${toPersianDigits(Math.max(0, targetWorkoutDays - workoutsThisWeek))} جلسه تا تکمیل هدف این هفته`}
              </div>
            </div>

            {/* 3. Calories Closeness */}
            <div
              onClick={() => onSelectTab?.('habits')}
              role="button"
              tabIndex={0}
              className="p-2.5 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col gap-1.5 cursor-pointer active:scale-[0.99] hover:border-blue-500/30 transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--label)]">
                  <Icon name="flame" size={13} className="text-blue-500 shrink-0" />
                  <span>کالری روزانه</span>
                </div>
                <span className="text-[11px] font-black text-blue-600 dark:text-blue-400 tabular-nums">
                  {toPersianDigits(calPillar?.pct || 0)}٪
                </span>
              </div>

              <div className="flex items-baseline justify-between text-[11px] text-[var(--label-2)] tabular-nums">
                <span>
                  مصرف: {toPersianDigits(calPillar?.current || 0)}
                </span>
                <span className="font-bold text-[var(--label)]">
                  هدف: {toPersianDigits(calPillar?.target || 2000)} کالری
                </span>
              </div>

              <div className="h-1.5 w-full rounded-full overflow-hidden bg-black/[0.06] dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-blue-500 to-blue-700 transition-all duration-500"
                  style={{ width: `${Math.max(0, Math.min(100, calPillar?.pct || 0))}%` }}
                />
              </div>

              <div className="text-[9.5px] text-[var(--label-3)] font-medium truncate">
                {calPillar?.done
                  ? 'میزان کالری در محدوده ایده‌آل است'
                  : `${toPersianDigits(Math.max(0, (calPillar?.target || 2000) - (calPillar?.current || 0)))} کالری باقیمانده`}
              </div>
            </div>

            {/* 4. Protein Closeness */}
            <div
              onClick={() => onSelectTab?.('habits')}
              role="button"
              tabIndex={0}
              className="p-2.5 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col gap-1.5 cursor-pointer active:scale-[0.99] hover:border-blue-500/30 transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--label)]">
                  <Icon name="utensils" size={13} className="text-blue-500 shrink-0" />
                  <span>پروتئین روزانه</span>
                </div>
                <span className="text-[11px] font-black text-blue-600 dark:text-blue-400 tabular-nums">
                  {toPersianDigits(proteinPillar?.pct || 0)}٪
                </span>
              </div>

              <div className="flex items-baseline justify-between text-[11px] text-[var(--label-2)] tabular-nums">
                <span>
                  مصرف: {toPersianDigits(proteinPillar?.current || 0)} گ
                </span>
                <span className="font-bold text-[var(--label)]">
                  هدف: {toPersianDigits(proteinPillar?.target || 150)} گ
                </span>
              </div>

              <div className="h-1.5 w-full rounded-full overflow-hidden bg-black/[0.06] dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-blue-500 to-blue-700 transition-all duration-500"
                  style={{ width: `${Math.max(0, Math.min(100, proteinPillar?.pct || 0))}%` }}
                />
              </div>

              <div className="text-[9.5px] text-[var(--label-3)] font-medium truncate">
                {proteinPillar?.done
                  ? 'هدف دریافت پروتئین تأمین شد 🎉'
                  : `${toPersianDigits(Math.max(0, (proteinPillar?.target || 150) - (proteinPillar?.current || 0)))} گرم تا هدف روز`}
              </div>
            </div>

            {/* 5. Water Closeness */}
            <div
              onClick={() => onSelectTab?.('habits')}
              role="button"
              tabIndex={0}
              className="p-2.5 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col gap-1.5 cursor-pointer active:scale-[0.99] hover:border-blue-500/30 transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--label)]">
                  <Icon name="droplet" size={13} className="text-blue-500 shrink-0" />
                  <span>هیدراتاسیون و آب</span>
                </div>
                <span className="text-[11px] font-black text-blue-600 dark:text-blue-400 tabular-nums">
                  {toPersianDigits(waterPillar?.pct || 0)}٪
                </span>
              </div>

              <div className="flex items-baseline justify-between text-[11px] text-[var(--label-2)] tabular-nums">
                <span>
                  مصرف: {toPersianDigits(waterPillar?.current || 0)} م‌ل
                </span>
                <span className="font-bold text-[var(--label)]">
                  هدف: {toPersianDigits(waterPillar?.target || 3000)} م‌ل
                </span>
              </div>

              <div className="h-1.5 w-full rounded-full overflow-hidden bg-black/[0.06] dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-blue-500 to-blue-600 transition-all duration-500"
                  style={{ width: `${Math.max(0, Math.min(100, waterPillar?.pct || 0))}%` }}
                />
              </div>

              <div className="text-[9.5px] text-[var(--label-3)] font-medium truncate">
                {waterPillar?.done
                  ? 'هدف آب روزانه کامل شد 💧'
                  : `${toPersianDigits(Math.max(0, (waterPillar?.target || 3000) - (waterPillar?.current || 0)))} م‌ل باقیمانده`}
              </div>
            </div>

            {/* 6. Strength 1RM / Measurements (if configured) */}
            {strengthAvgPct != null ? (
              <div
                onClick={() => onSelectTab?.('strength')}
                role="button"
                tabIndex={0}
                className="p-2.5 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col gap-1.5 cursor-pointer active:scale-[0.99] hover:border-blue-500/30 transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--label)]">
                    <Icon name="bolt" size={13} className="text-blue-500 shrink-0" />
                    <span>اهداف قدرت ۱RM</span>
                  </div>
                  <span className="text-[11px] font-black text-blue-600 dark:text-blue-400 tabular-nums">
                    {toPersianDigits(strengthAvgPct)}٪
                  </span>
                </div>

                <div className="flex items-baseline justify-between text-[11px] text-[var(--label-2)] tabular-nums">
                  <span>
                    حرکات هدف: {toPersianDigits(strengthProgressItems.length)} آیتم
                  </span>
                  <span className="font-bold text-[var(--label)]">
                    میانگین نزدیکی
                  </span>
                </div>

                <div className="h-1.5 w-full rounded-full overflow-hidden bg-black/[0.06] dark:bg-white/10">
                  <div
                  className="h-full rounded-full bg-gradient-to-l from-blue-500 to-blue-700 transition-all duration-500"
                    style={{ width: `${Math.max(0, Math.min(100, strengthAvgPct))}%` }}
                  />
                </div>

                <div className="text-[9.5px] text-[var(--label-3)] font-medium truncate">
                  برای جزئیات رکوردهای ۱RM کلیک کنید
                </div>
              </div>
            ) : bfpProg ? (
              <div
                onClick={() => onSelectTab?.('measurements')}
                role="button"
                tabIndex={0}
                className="p-2.5 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex flex-col gap-1.5 cursor-pointer active:scale-[0.99] hover:border-blue-500/30 transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--label)]">
                    <Icon name="ruler" size={13} className="text-blue-500 shrink-0" />
                    <span>چربی بدن (BFP)</span>
                  </div>
                  <span className="text-[11px] font-black text-blue-600 dark:text-blue-400 tabular-nums">
                    {toPersianDigits(bfpProg.pct)}٪
                  </span>
                </div>

                <div className="flex items-baseline justify-between text-[11px] text-[var(--label-2)] tabular-nums">
                  <span>فعلی: {toPersianDigits(curBfp)}٪</span>
                  <span className="font-bold text-[var(--label)]">هدف: {toPersianDigits(targetBfp)}٪</span>
                </div>

                <div className="h-1.5 w-full rounded-full overflow-hidden bg-black/[0.06] dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-blue-500 to-blue-700 transition-all duration-500"
                    style={{ width: `${Math.max(0, Math.min(100, bfpProg.pct))}%` }}
                  />
                </div>

                <div className="text-[9.5px] text-[var(--label-3)] font-medium truncate">
                  {bfpProg.achieved ? 'هدف چربی محقق شد' : `${toPersianDigits(bfpProg.deltaCm)}٪ تا هدف`}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}
