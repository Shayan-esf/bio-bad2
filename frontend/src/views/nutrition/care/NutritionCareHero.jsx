import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CardHeader, Icon } from '@shared/ui'
import { goalHubSheet } from '@app/sheets.jsx'
import { isAddonActive } from '@domains/addons/index.js'
import { calculateDayTotals } from '@domains/nutrition/features/calories/calorie-model.js'
import { calcDailyProteinTarget, getNutritionDayLog } from '@domains/nutrition/lib/nutrition/nutrition.js'
import { hydrationOf } from '@domains/nutrition/lib/hydration/hydration-model.js'
import { calcCaffeineDaySummary } from '@domains/nutrition/lib/caffeine/caffeine.js'
import { resolveCaffeineSettings } from '@domains/nutrition/lib/caffeine/settings.js'
import { fastingEnabled, fastingWindow } from '@domains/nutrition/lib/fasting/fasting.js'
import { sleepOf, calculateSleepNeed } from '@domains/health/lib/sleep/sleep-model.js'

function clampPct(value) {
  return Math.max(0, Math.min(100, Math.round(value)))
}

export default function NutritionCareHero({
  S,
  user,
  today,
  isFa,
}) {
  const num = (n, digits = 0) => {
    const rounded = digits > 0 ? Number(n.toFixed(digits)) : Math.round(n)
    return isFa
      ? toPersianDigits(new Intl.NumberFormat('fa-IR', { maximumFractionDigits: digits }).format(rounded))
      : String(rounded)
  }

  const { tiles } = useMemo(() => {
    const dayLogs = S?.calories?.days?.[today] || {}
    const totals = calculateDayTotals(dayLogs)
    const targetKcal = Math.max(
      1,
      Number(S?.goals?.habits?.dailyCalories) ||
        Number(S?.calories?.goals?.targetKcal) ||
        Number(S?.nutrition?.targets?.calories) ||
        2000,
    )
    const kcal = Math.max(0, Number(totals.kcal) || 0)
    const kcalPct = kcal <= 0
      ? 0
      : kcal <= targetKcal * 1.15
        ? clampPct((kcal / targetKcal) * 100)
        : clampPct(100 - ((kcal - targetKcal * 1.15) / targetKcal) * 100)
    const kcalDone = kcal >= targetKcal * 0.8 && kcal <= targetKcal * 1.15

    const targetProtein = Math.max(1, Number(calcDailyProteinTarget(S)) || 140)
    const proteinLog = getNutritionDayLog(S, today)
    const protein = Math.max(0, Number(proteinLog?.protein) || 0, Number(totals.protein) || 0)
    const proteinPct = clampPct((protein / targetProtein) * 100)
    const proteinDone = protein >= targetProtein * 0.9

    const hyd = hydrationOf(S, today)
    const waterMl = Math.max(0, Number(hyd.total) || 0)
    const targetWaterMl = Math.max(1, Number(hyd.target) || 2500)
    const waterLiters = waterMl / 1000
    const targetLiters = targetWaterMl / 1000
    const waterPct = clampPct((waterMl / targetWaterMl) * 100)
    const waterDone = waterMl >= targetWaterMl * 0.9

    const isFastingOn = fastingEnabled(S, user)
    const fastWin = isFastingOn ? fastingWindow(S?.fasting, Date.now()) : null
    const fastActive = Boolean(fastWin && fastWin.startMs !== null && !fastWin.isStale)
    const fastPct = !fastActive
      ? 0
      : fastWin.phase === 'eat'
        ? 100
        : clampPct(fastWin.pct)
    const fastDone = fastActive && (fastWin.phase === 'eat' || fastWin.goalReached)

    const cafSettings = resolveCaffeineSettings(S?.caffeine?.settings, S?.goals?.recovery || {})
    const caf = calcCaffeineDaySummary(S?.caffeine, today, new Date(), cafSettings)
    const cafMg = Math.max(0, Number(caf.totalMg) || 0)
    const cafGoal = Math.max(1, Number(caf.goal) || 400)
    const cafPct = cafMg <= 0
      ? 0
      : caf.isOverGoal
        ? clampPct(100 - (caf.goalPct - 100))
        : 100
    const cafDone = cafMg > 0 && !caf.isOverGoal

    const sleepEntry = sleepOf(S, today)
    const needInfo = calculateSleepNeed(S, today)
    const targetSleepMin = Math.max(360, Number(needInfo?.needMinutes) || 480)
    const sleepMin = sleepEntry?.recorded && sleepEntry.totalMinutes > 0 ? sleepEntry.totalMinutes : 0
    const sleepPct = sleepMin > 0 ? clampPct((sleepMin / targetSleepMin) * 100) : 0
    const sleepDone = sleepMin >= targetSleepMin * 0.85

    // Prioritized list of goals & daily routines (order = priority, weight = contribution to today's score)
    const allCandidates = [
      {
        id: 'protein',
        active: isAddonActive(S, 'protein_nutrition'),
        weight: 35,
        pct: proteinPct,
        done: proteinDone,
        to: '/nutrition',
        icon: 'pill',
        tone: 'text-blue-600 dark:text-blue-400 bg-blue-500/12',
        barTone: 'bg-blue-500',
        label: isFa ? 'پروتئین' : 'Protein',
        value: `${num(protein)}g`,
        sub: isFa ? `از ${num(targetProtein)} گرم` : `of ${Math.round(targetProtein)}g`,
      },
      {
        id: 'calories',
        active: isAddonActive(S, 'calorie_counter'),
        weight: 30,
        pct: kcalPct,
        done: kcalDone,
        to: '/calories',
        icon: 'apple',
        tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12',
        barTone: 'bg-emerald-500',
        label: isFa ? 'کالری' : 'Calories',
        value: num(kcal),
        sub: isFa ? `از ${num(targetKcal)}` : `of ${Math.round(targetKcal)}`,
      },
      {
        id: 'water',
        active: isAddonActive(S, 'water_hydration'),
        weight: 20,
        pct: waterPct,
        done: waterDone,
        to: '/hydration',
        icon: 'drop',
        tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/12',
        barTone: 'bg-sky-500',
        label: isFa ? 'آب امروز' : 'Water',
        value: num(waterLiters, 1),
        sub: isFa ? `از ${num(targetLiters, 1)} لیتر` : `of ${targetLiters.toFixed(1)}L`,
      },
      {
        id: 'fasting',
        active: isFastingOn,
        weight: 15,
        pct: fastPct,
        done: fastDone,
        to: '/fasting',
        icon: 'timer',
        tone: 'text-violet-600 dark:text-violet-400 bg-violet-500/12',
        barTone: 'bg-violet-500',
        label: isFa ? 'فستینگ' : 'Fasting',
        value: fastActive
          ? (fastWin.phase === 'eat' ? (isFa ? 'تغذیه' : 'Eating') : (isFa ? 'ناشتا' : 'Fasting'))
          : (isFa ? 'آماده' : 'Ready'),
        sub: fastActive ? `${num(fastPct)}٪` : (isFa ? 'شروع نشده' : 'Not started'),
      },
      {
        id: 'sleep',
        active: isAddonActive(S, 'sleep_recovery'),
        weight: 15,
        pct: sleepPct,
        done: sleepDone,
        to: '/sleep',
        icon: 'moon',
        tone: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/12',
        barTone: 'bg-indigo-500',
        label: isFa ? 'خواب' : 'Sleep',
        value: sleepMin > 0 ? `${num(sleepMin / 60, 1)}h` : num(0),
        sub: isFa ? `از ${num(targetSleepMin / 60, 1)} ساعت` : `of ${(targetSleepMin / 60).toFixed(1)}h`,
      },
      {
        id: 'caffeine',
        active: isAddonActive(S, 'caffeine_window'),
        weight: 10,
        pct: cafPct,
        done: cafDone,
        to: '/caffeine',
        icon: 'coffee',
        tone: 'text-amber-700 dark:text-amber-400 bg-amber-500/12',
        barTone: 'bg-amber-500',
        label: isFa ? 'کافئین' : 'Caffeine',
        value: `${num(cafMg)}mg`,
        sub: isFa ? `سقف ${num(cafGoal)}` : `cap ${cafGoal}`,
      },
    ]

    const activeRoutines = allCandidates.filter(item => item.active)
    const visibleTiles = (activeRoutines.length > 0 ? activeRoutines : allCandidates.slice(0, 3)).slice(0, 4)

    return {
      tiles: visibleTiles,
    }
  }, [S, user, today, isFa])

  return (
    <section
      className="card emerald relative isolate mb-4 overflow-hidden p-4"
      data-tone="emerald"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'نمای کلی تغذیه و خودمراقبتی' : 'Nutrition & Self-Care Overview'}
    >
      <CardHeader
        title={isFa ? 'اهداف امروز' : "Today's Goals"}
        icon="target"
        tone="emerald"
        openLabel={isFa ? 'ویرایش اهداف تغذیه و خودمراقبتی' : 'Edit nutrition & care goals'}
        openButtonProps={{ iconName: 'pencil', iconSize: 15 }}
        onOpen={() => goalHubSheet({ initialTab: 'habits' })}
      />

      {/* Prioritized Goal & Routine Tiles (max 1-2 per row, max 4 cards in 2 rows) */}
      <div
        className={`mt-3 grid gap-2 ${
          tiles.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
        }`}
      >
        {tiles.map((tile, index) => (
          <Link
            key={tile.id}
            to={tile.to}
            className={`flex min-w-0 flex-col justify-between rounded-xl bg-[var(--surface-1)]/85 px-3 py-2.5 no-underline ring-1 ring-black/[0.05] transition-all hover:ring-emerald-500/35 active:scale-[0.98] dark:bg-white/[0.04] dark:ring-white/[0.08] ${
              tiles.length === 3 && index === 2 ? 'col-span-2' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="truncate text-xs font-bold text-[var(--label-2)]">{tile.label}</span>
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${tile.tone}`}>
                <Icon name={tile.icon} size={13} />
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
              <strong className="truncate text-base font-black text-[var(--label)]">{tile.value}</strong>
              <span className="truncate text-[11px] font-medium text-[var(--label-3)]">{tile.sub}</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
              <div
                className={`h-full rounded-full transition-[width] duration-300 ${tile.barTone}`}
                style={{ width: `${tile.pct}%` }}
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
