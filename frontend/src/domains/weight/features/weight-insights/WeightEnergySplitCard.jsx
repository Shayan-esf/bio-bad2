import { useMemo } from 'react'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { fmtNum, isoOf } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { buildDailyWorkoutBurnMap } from '@domains/workout/lib/mets-burn.js'
import { calculateDayTotals } from '@domains/nutrition/features/calories/calorie-model.js'

/**
 * Shows how much of the user's 7-day energy deficit/surplus came from Diet vs METs Workout Burn,
 * plus the estimated weekly weight impact (7,700 kcal ≈ 1 kg).
 */
export default function WeightEnergySplitCard({ S, isFa = true, onOpenCalories }) {
  const num = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))
  const pct = v => (isFa ? `${toPersianDigits(fmtNum(v))}٪` : `${fmtNum(v)}%`)

  const summary = useMemo(() => {
    const workouts = S?.workouts || []
    const calDays = S?.calories?.days || {}
    const tdee = Number(S?.calories?.goals?.tdee) || 2200
    const burnMap = buildDailyWorkoutBurnMap(workouts, S)

    const today = new Date()
    let workoutNet7d = 0
    let workoutGross7d = 0
    let workoutSessions7d = 0
    let weightedMetSum = 0
    let totalDurationMin = 0

    let foodLoggedDays = 0
    let totalIntake7d = 0

    for (let i = 0; i < 7; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i, 12)
      const iso = isoOf(d)

      const dayBurn = burnMap[iso]
      if (dayBurn) {
        workoutNet7d += dayBurn.netActiveKcal
        workoutGross7d += dayBurn.grossKcal
        workoutSessions7d += dayBurn.sessions
        weightedMetSum += dayBurn.effectiveAvgMet * dayBurn.durationMin
        totalDurationMin += dayBurn.durationMin
      }

      const dayTotals = calculateDayTotals(calDays[iso] || {})
      if (dayTotals.kcal > 0) {
        foodLoggedDays += 1
        totalIntake7d += dayTotals.kcal
      }
    }

    if (workoutNet7d <= 0 && foodLoggedDays === 0) return null

    const avgMet = totalDurationMin > 0 ? Number((weightedMetSum / totalDurationMin).toFixed(2)) : 0
    // Diet deficit (> 0 means eating below TDEE; < 0 means surplus above TDEE)
    const dietDeficit7d = foodLoggedDays > 0 ? Math.round(tdee * foodLoggedDays - totalIntake7d) : 0
    const totalDeficit7d = Math.round(dietDeficit7d + workoutNet7d)
    const estKgPerWeek = Number((Math.abs(totalDeficit7d) / 7700).toFixed(2))

    // Contribution shares when both diet & workout contribute to deficit, or magnitude split otherwise
    let dietSharePct = 0
    let workoutSharePct = 0
    if (foodLoggedDays > 0 && workoutNet7d > 0) {
      if (dietDeficit7d > 0) {
        const denom = dietDeficit7d + workoutNet7d
        dietSharePct = Math.round((dietDeficit7d / denom) * 100)
        workoutSharePct = 100 - dietSharePct
      } else {
        // Diet is in surplus while workouts burned active kcal — compare magnitudes cleanly
        const denom = Math.abs(dietDeficit7d) + workoutNet7d
        dietSharePct = Math.round((Math.abs(dietDeficit7d) / denom) * 100)
        workoutSharePct = 100 - dietSharePct
      }
    } else if (workoutNet7d > 0) {
      workoutSharePct = 100
    } else if (foodLoggedDays > 0) {
      dietSharePct = 100
    }

    return {
      workoutNet7d: Math.round(workoutNet7d),
      workoutGross7d: Math.round(workoutGross7d),
      workoutSessions7d,
      avgMet,
      foodLoggedDays,
      dietDeficit7d,
      totalDeficit7d,
      estKgPerWeek,
      dietSharePct,
      workoutSharePct,
    }
  }, [S])

  if (!summary) return null

  const isNetDeficit = summary.totalDeficit7d >= 0
  const isDietDeficit = summary.dietDeficit7d >= 0

  return (
    <section
      className="card card-energy text-start"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'سهم تغذیه و تمرین در روند وزن' : 'Diet vs workout contribution to weight trend'}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="weight-detail-heading">
          <CardIcon name="flame" tone="peach" size="md" />
          <div className="min-w-0">
            <h2>{isFa ? 'سهم تغذیه و تمرین (۷ روز اخیر)' : 'Diet vs Workout (Last 7 Days)'}</h2>
            <p>
              {isFa
                ? `${isNetDeficit ? 'برآورد کسری کل' : 'برآورد مازاد کل'}: ${num(Math.abs(summary.totalDeficit7d))} کالری (≈ ${num(summary.estKgPerWeek)} ک‌گ/هفته)`
                : `Est. weekly ${isNetDeficit ? 'deficit' : 'surplus'}: ${num(Math.abs(summary.totalDeficit7d))} kcal (~${summary.estKgPerWeek} kg/wk)`}
            </p>
          </div>
        </div>
        {summary.avgMet > 0 && (
          <span className="shrink-0 rounded-full bg-orange-500/12 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-orange-700 dark:text-orange-300" dir="ltr">
            {num(summary.avgMet)} MET
          </span>
        )}
      </div>

      {/* Stacked Contribution Bar (Diet vs METs Workout) */}
      <div className="mt-3.5 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span className="text-emerald-700 dark:text-emerald-300">
            {isFa
              ? `تغذیه ${pct(summary.dietSharePct)}`
              : `Diet ${pct(summary.dietSharePct)}`}
          </span>
          <span className="text-orange-700 dark:text-orange-300">
            {isFa
              ? `تمرین (METs) ${pct(summary.workoutSharePct)}`
              : `Workout (METs) ${pct(summary.workoutSharePct)}`}
          </span>
        </div>

        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08] gap-0.5">
          {summary.dietSharePct > 0 && (
            <span
              className={`h-full transition-all duration-500 ${
                isDietDeficit ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
              style={{ width: `${summary.dietSharePct}%` }}
            />
          )}
          {summary.workoutSharePct > 0 && (
            <span
              className="h-full bg-gradient-to-l from-orange-500 to-amber-400 transition-all duration-500"
              style={{ width: `${summary.workoutSharePct}%` }}
            />
          )}
        </div>
      </div>

      {/* 2 Clean Breakdown Tiles */}
      <div className="mt-3 grid grid-cols-2 gap-2 text-center">
        <div className="rounded-xl border border-black/[0.05] dark:border-white/[0.07] bg-(--surface-2)/80 px-2.5 py-2">
          <div className="text-[10.5px] font-bold text-(--label-2)">
            {isFa ? 'کالری خالص تمرین (۷ روز)' : '7d Active Workout Burn'}
          </div>
          <strong className="mt-0.5 block font-mono text-sm font-black text-orange-700 dark:text-orange-300 tabular-nums">
            {num(summary.workoutNet7d)} {isFa ? 'کالری' : 'kcal'}
          </strong>
          <span className="text-[10px] text-(--label-3)">
            {isFa ? `${num(summary.workoutSessions7d)} جلسه فعال` : `${summary.workoutSessions7d} sessions`}
          </span>
        </div>

        <div className="rounded-xl border border-black/[0.05] dark:border-white/[0.07] bg-(--surface-2)/80 px-2.5 py-2">
          <div className="text-[10.5px] font-bold text-(--label-2)">
            {isFa
              ? (summary.foodLoggedDays > 0 ? (isDietDeficit ? 'کسری از تغذیه' : 'مازاد از تغذیه') : 'تغذیه ۷ روز اخیر')
              : (summary.foodLoggedDays > 0 ? (isDietDeficit ? 'Diet Deficit' : 'Diet Surplus') : '7d Nutrition')}
          </div>
          <strong className={`mt-0.5 block font-mono text-sm font-black tabular-nums ${
            summary.foodLoggedDays === 0
              ? 'text-(--label-3)'
              : isDietDeficit
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-rose-600 dark:text-rose-400'
          }`}>
            {summary.foodLoggedDays > 0
              ? `${num(Math.abs(summary.dietDeficit7d))} ${isFa ? 'کالری' : 'kcal'}`
              : '—'}
          </strong>
          <span className="text-[10px] text-(--label-3)">
            {summary.foodLoggedDays > 0
              ? (isFa ? `${num(summary.foodLoggedDays)} روز ثبت‌شده` : `${summary.foodLoggedDays} logged days`)
              : (isFa ? 'وعده‌ای ثبت نشده' : 'No meals logged')}
          </span>
        </div>
      </div>

      {summary.foodLoggedDays === 0 && onOpenCalories && (
        <button
          type="button"
          onClick={onOpenCalories}
          className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-(--sep) bg-(--surface-2)/70 px-3 py-2 text-[11px] font-bold text-(--label) hover:bg-(--surface-2)"
        >
          <Icon name="apple" size={13} className="text-emerald-600 dark:text-emerald-400" />
          <span>{isFa ? 'ثبت غذا برای محاسبه دقیق سهم رژیم در برابر تمرین' : 'Log meals to split diet vs workout contribution'}</span>
        </button>
      )}
    </section>
  )
}
