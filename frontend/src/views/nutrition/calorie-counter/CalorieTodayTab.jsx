import { useMemo } from 'react'
import {
  CaloriesQuickActionsCard,
  CaloriesLogSection,
  CaloriesStreakCard,
} from '@domains/nutrition/index.js'
import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CalorieDateStrip from './CalorieDateStrip.jsx'
import CalorieCoachRegimenBadge from './CalorieCoachRegimenBadge.jsx'

export default function CalorieTodayTab({
  selectedDate,
  setSelectedDate,
  S,
  todayRegimenData,
  goals,
  dayTotals,
  hasWorkoutToday,
  workoutBurnKcal,
  yesterdayLogs,
  nav,
  handleOpenScan,
  handleOpenManual,
  handleOpenSuggest,
  handleRepeatYesterday,
  handleQuickAddFrequentFood,
  currentDayLogs,
  handleEditItem,
  handleDeleteItem,
  handleToggleConsumed,
  days,
  waterGlasses,
  realStreak,
  handleUpdateWater,
}) {
  // Compute top 5 frequent foods from recent 14 days for 1-tap quick repeat
  const frequentFoods = useMemo(() => {
    const counts = new Map()
    const entries = Object.entries(days || {})
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 14)
    for (const [, dayObj] of entries) {
      for (const slot of ['breakfast', 'lunch', 'dinner', 'snack']) {
        for (const item of dayObj?.[slot] || []) {
          const key = (item?.nameFa || item?.name || '').trim()
          if (!key) continue
          const prev = counts.get(key) || { count: 0, item, slot }
          prev.count += 1
          counts.set(key, prev)
        }
      }
    }
    return [...counts.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
  }, [days])

  const yesterdayCount = useMemo(() => {
    if (!yesterdayLogs) return 0
    return ['breakfast', 'lunch', 'dinner', 'snack']
      .reduce((sum, s) => sum + (yesterdayLogs[s]?.length || 0), 0)
  }, [yesterdayLogs])

  const targetKcal = goals?.targetKcal || 2000
  const remainingKcal = Math.max(0, Math.round(targetKcal - (dayTotals?.kcal || 0)))
  const remainingProtein = Math.max(0, Math.round((goals?.proteinGrams || 100) - (dayTotals?.protein || 0)))
  const netEnergy = Math.round((dayTotals?.kcal || 0) - workoutBurnKcal)

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Date Selector Week Strip */}
      <CalorieDateStrip
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        S={S}
      />

      {/* 2. Active Coach Regimen Badge */}
      <CalorieCoachRegimenBadge
        todayRegimenData={todayRegimenData}
        S={S}
        goals={goals}
        nav={nav}
      />

      {/* 3. Workout Burn & Remaining Macro Budget Card */}
      <section className="card flex flex-col gap-3 p-4 sm:p-5" aria-label="تراز خالص و بودجه باقیمانده">
        <header className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <CardIcon name="flame" tone="emerald" size="sm" />
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-black text-(--label)">تراز انرژی و بودجه امروز</h3>
              <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
                {hasWorkoutToday
                  ? `روز تمرین فعال${goals?.appliedTrainingBonusKcal ? ` (+${toFaNum(goals.appliedTrainingBonusKcal)} کالری چرخه تمرین)` : ''}`
                  : 'موجودی باقیمانده برای وعده‌های بعدی'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleOpenSuggest('dinner')}
            className="shrink-0 cursor-pointer rounded-xl bg-emerald-500/12 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
          >
            پیشنهاد وعده
          </button>
        </header>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-emerald-500/[0.07] px-2 py-2.5">
            <div className="text-[10.5px] text-(--label-2)">تمرین امروز</div>
            <strong className="mt-1 block text-sm font-black tabular-nums text-emerald-700 dark:text-emerald-300">
              {workoutBurnKcal > 0 ? `${toFaNum(workoutBurnKcal)}-` : '۰'}
            </strong>
          </div>
          <div className="rounded-xl bg-emerald-500/[0.07] px-2 py-2.5">
            <div className="text-[10.5px] text-(--label-2)">خالص مصرفی</div>
            <strong className="mt-1 block text-sm font-black tabular-nums text-(--label)">
              {toFaNum(Math.max(0, netEnergy))}
            </strong>
          </div>
          <div className="rounded-xl bg-emerald-500/[0.07] px-2 py-2.5">
            <div className="text-[10.5px] text-(--label-2)">پروتئین مانده</div>
            <strong className="mt-1 block text-sm font-black tabular-nums text-emerald-700 dark:text-emerald-300">
              {toFaNum(remainingProtein)} گرم
            </strong>
          </div>
        </div>

        {remainingKcal > 0 && remainingProtein > 15 && (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-500/[0.06] px-3 py-2 text-[11px] text-(--label-2)">
            <span>
              برای تکمیل هدف امروز <strong className="text-(--label)">{toFaNum(remainingKcal)} کالری</strong> و{' '}
              <strong className="text-emerald-700 dark:text-emerald-300">{toFaNum(remainingProtein)} گرم پروتئین</strong> مانده است.
            </span>
          </div>
        )}
      </section>

      {/* 4. Quick Repeat Bar (Copy Yesterday & Frequent Foods) */}
      {(yesterdayCount > 0 || frequentFoods.length > 0) && (
        <section className="card flex flex-col gap-2.5 p-4 sm:p-5" aria-label="تکرار سریع غذاها">
          <header className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <CardIcon name="bolt" tone="emerald" size="sm" />
              <div className="min-w-0">
                <h3 className="m-0 text-sm font-black text-(--label)">تکرار سریع</h3>
                <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">افزودن تک‌کلیکی وعده‌های پرتکرار</p>
              </div>
            </div>
            {yesterdayCount > 0 && (
              <button
                type="button"
                onClick={() => handleRepeatYesterday(yesterdayLogs)}
                className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-3 text-[11px] font-bold text-white hover:bg-emerald-700"
              >
                <Icon name="copy" size={13} />
                کپی دیروز ({toFaNum(yesterdayCount)})
              </button>
            )}
          </header>

          {frequentFoods.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {frequentFoods.map(({ item, slot }) => (
                <button
                  key={`${slot}_${item.nameFa || item.name}`}
                  type="button"
                  onClick={() => handleQuickAddFrequentFood(item, slot)}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-(--sep) bg-(--surface-2) px-2.5 py-1.5 text-[11px] font-bold text-(--label) transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/10"
                >
                  <Icon name="plus" size={12} className="text-emerald-600" />
                  <span>{item.nameFa || item.name}</span>
                  <span className="text-[10px] text-(--label-2)">({toFaNum(Math.round(item.kcal || 0))})</span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 5. Quick Actions Card (Scan / Manual / Suggest) */}
      <CaloriesQuickActionsCard
        onOpenScan={() => handleOpenScan('lunch')}
        onOpenManualEntry={() => handleOpenManual('lunch')}
        onOpenSuggest={() => handleOpenSuggest('lunch')}
      />

      {/* 6. Meal Slots & Logged Food Items */}
      <CaloriesLogSection
        dayLogs={currentDayLogs}
        targetKcal={targetKcal}
        onAddFood={slotKey => handleOpenManual(slotKey)}
        onEditFood={handleEditItem}
        onDeleteFood={handleDeleteItem}
        onToggleConsumed={handleToggleConsumed}
        onScanFood={slotKey => handleOpenScan(slotKey)}
      />

      {/* 7. Streak & Shared Water Tracker */}
      <CaloriesStreakCard
        days={days}
        goals={goals}
        waterGlasses={waterGlasses}
        targetGlasses={8}
        streakDays={realStreak.streakDays}
        bestStreakDays={realStreak.bestStreakDays}
        goalKcal={targetKcal}
        onUpdateWater={handleUpdateWater}
      />
    </div>
  )
}
