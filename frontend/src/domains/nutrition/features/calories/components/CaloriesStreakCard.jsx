import { useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { hydrationOf, QUICK_WATER_SIZES } from '@domains/nutrition/lib/hydration/hydration-model.js'
import { toFaNum } from '../calorie-data.js'
import { calculateRealCalorieTrends, calculateRealStreak } from '../calorie-model.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

const WATER_QUICK_BUTTONS = QUICK_WATER_SIZES.slice(0, 3) // 250ml, 500ml, 750ml

export default function CaloriesStreakCard({
  selectedDate,
  days: propDays,
  goals: propGoals,
  waterGlasses = 0,
  targetGlasses = 8,
  streakDays: propStreakDays,
  bestStreakDays: propBestStreakDays,
  goalKcal = 2000,
  onUpdateWater,
  onLogWaterMl,
  onOpenHydration,
}) {
  const storeS = useStore(s => s.S)
  const dateIso = selectedDate || todayISO()
  const days = propDays || storeS?.calories?.days || {}
  const goals = propGoals || storeS?.calories?.goals || { targetKcal: goalKcal }
  const effectiveGoal = goals?.targetKcal || goalKcal || 2000

  const weekDays = useMemo(() => calculateRealCalorieTrends(days, goals).week, [days, goals])
  const realStreak = useMemo(() => calculateRealStreak(days, effectiveGoal), [days, effectiveGoal])
  const streakDays = propStreakDays ?? realStreak.streakDays
  const bestStreakDays = propBestStreakDays ?? realStreak.bestStreakDays
  const keptCount = weekDays.filter(d => d.kept).length

  // Live synced hydration data from S.hydration
  const hydration = useMemo(() => hydrationOf(storeS, dateIso), [storeS, dateIso])
  const totalMl = hydration?.total ?? waterGlasses * 250
  const targetMl = hydration?.target || targetGlasses * 250
  const pct = targetMl > 0 ? Math.min(100, Math.round((totalMl / targetMl) * 100)) : 0
  const remainingMl = Math.max(0, targetMl - totalMl)
  const isDone = totalMl >= targetMl

  const handleAddMl = (ml, id) => {
    if (onLogWaterMl) {
      onLogWaterMl(ml, id)
    } else if (onUpdateWater) {
      onUpdateWater(Math.max(0, Math.round((totalMl + ml) / 250)))
    }
  }

  return (
    <section
      className="card blue select-none flex flex-col gap-3.5 rounded-3xl border border-blue-500/15 bg-(--surface-1) p-4 sm:p-5"
      data-tone="blue"
      aria-label="پیوستگی و آب مصرفی"
    >
      {/* 1. Compact Header + Streak Pill */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="droplets" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">آب مصرفی و پیوستگی</h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2) tabular-nums">
              {streakDays ? `${toFaNum(streakDays)} روز پیاپی` : 'شروع زنجیره'} · رکورد {toFaNum(bestStreakDays)} روز
            </p>
          </div>
        </div>

        {onOpenHydration && (
          <button
            type="button"
            onClick={onOpenHydration}
            className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 text-[11px] font-black text-blue-700 hover:underline dark:text-blue-300"
          >
            <span>صفحه آب</span>
            <Icon name="chevronLeft" size={12} />
          </button>
        )}
      </div>

      {/* 2. Synced Water Progress (Real ml from Hydration store) */}
      <div className="rounded-2xl border border-blue-500/15 bg-blue-500/[0.06] p-3">
        <div className="flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1 tabular-nums">
            <strong className="text-lg font-black text-(--label)">{toFaNum(totalMl)}</strong>
            <span className="text-[11px] font-bold text-(--label-2)">/ {toFaNum(targetMl)} میلی‌لیتر</span>
          </div>
          <span
            className={`rounded-full px-2 py-0.5 text-[10.5px] font-black tabular-nums ${
              isDone
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-blue-500/12 text-blue-700 dark:text-blue-300'
            }`}
          >
            {isDone ? 'هدف تکمیل شد ✓' : `${toFaNum(pct)}٪`}
          </span>
        </div>

        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-blue-500/15">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isDone ? 'bg-emerald-500' : 'bg-blue-600'
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* 1-Tap Quick Add Buttons synced to Hydration sizes */}
        <div className="mt-3 flex items-center gap-1.5">
          {WATER_QUICK_BUTTONS.map(size => (
            <button
              key={size.id}
              type="button"
              onClick={() => handleAddMl(size.ml, size.id)}
              className="flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border border-blue-500/25 bg-(--surface-card) px-2 text-xs font-black text-blue-700 transition-colors hover:bg-blue-600 hover:text-white active:scale-95 dark:text-blue-300"
            >
              <Icon name="plus" size={12} />
              <span className="tabular-nums">{toFaNum(size.ml)}ml</span>
            </button>
          ))}

          {totalMl > 0 && (
            <button
              type="button"
              onClick={() => handleAddMl(-250, 'undo')}
              aria-label="کم کردن ۲۵۰ میلی‌لیتر"
              title="کم کردن ۲۵۰ میلی‌لیتر"
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-(--sep) bg-(--surface-card) text-(--label-2) transition-colors hover:border-rose-500/40 hover:text-rose-600"
            >
              <Icon name="minus" size={14} />
            </button>
          )}
        </div>

        {!isDone && remainingMl > 0 && (
          <p className="m-0 mt-2 text-[10.5px] font-medium text-(--label-2)">
            {toFaNum(remainingMl)} میلی‌لیتر دیگر تا تکمیل هدف هیدراتاسیون امروز
          </p>
        )}
      </div>

      {/* 3. Minimal 7-Day Consistency Strip */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <span className="text-[11px] font-bold text-(--label-2)">
          پیوستگی ۷ روزه ({toFaNum(keptCount)}/{toFaNum(weekDays.length)})
        </span>
        <div className="flex items-center gap-1.5">
          {weekDays.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span
                className={`grid size-6 place-items-center rounded-full text-[10px] font-black transition-colors ${
                  d.kept
                    ? 'bg-blue-600 text-white'
                    : d.isToday
                      ? 'border border-blue-500/60 bg-blue-500/12 text-blue-700 dark:text-blue-300'
                      : 'bg-(--surface-2) text-(--label-3)'
                }`}
              >
                {d.kept ? <Icon name="check" size={11} /> : d.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
