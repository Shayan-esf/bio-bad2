import { useMemo } from 'react'
import { weekStartOf, todayISO } from '@shared/lib/i18n/format.js'
import { getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { weeklyWeights } from '../../../workout/lib/history/bodyweight.js'
import { bwSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import WeightCardHeader from './WeightCardHeader.jsx'
import WeightSparklineChart from './WeightSparklineChart.jsx'
import WeightBiometricsGrid from './WeightBiometricsGrid.jsx'
import WeightEmptyState from './WeightEmptyState.jsx'

export default function TodayWeightCard({ S, nav }) {
  const isFa = baseLang(getLang()) === 'fa'
  const unit = S?.unit || 'kg'
  const targetW = Number(S?.targetW) || null
  const ws = weekStartOf(S)
  const weeks = useMemo(() => weeklyWeights(S?.bodyweight, ws), [S?.bodyweight, ws])
  if (S?.showWeightCard === false) return null
  if (!weeks.length) return <WeightEmptyState {...{ isFa, targetW, unit, nav }} />

  // Both weeks and their entries are sorted newest first.
  const list = weeks.flatMap(week => week.entries)
  const latest = list[0]
  const isLoggedToday = latest.d === todayISO()
  const points = list.slice(0, 14).reverse()
  const action = isLoggedToday
    ? (isFa ? 'ویرایش وزن امروز' : 'Edit today’s weight')
    : (isFa ? 'ثبت وزن امروز' : 'Log today’s weight')

  return (
    <section className="card card-energy relative flex flex-col gap-3 overflow-hidden rounded-3xl border border-amber-500/20 bg-[var(--surface)] !p-3.5 shadow-sm sm:!p-4 dark:border-amber-400/15">
      <WeightCardHeader {...{ isFa, isLoggedToday, latest, unit }} />
      {points.length > 1 ? (
        <WeightSparklineChart key={latest.d} {...{ points, isFa, unit, targetW }} />
      ) : (
        <p className="m-0 text-xs leading-5 text-[var(--label-2)]">
          {isFa ? 'با ثبت وزن در روزی دیگر، نمودار تغییرات را می‌بینید.' : 'Log another day to see your weight trend.'}
        </p>
      )}
      <WeightBiometricsGrid
        isFa={isFa}
        unit={unit}
        latestWeekAvg={list.length > 1 ? weeks[0].avg : null}
        targetW={targetW}
        goalDelta={targetW ? latest.w - targetW : null}
        totalDelta={list.length > 1 ? latest.w - list.at(-1).w : null}
      />
      <button
        type="button"
        onClick={() => bwSheet()}
        className={`flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] border px-4 text-sm font-extrabold transition-[background-color,border-color,transform] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--label)] ${
          isLoggedToday
            ? 'border-black/[0.06] bg-[var(--surface-3)] text-[var(--label)] hover:bg-[var(--surface-2)] dark:border-white/10'
            : 'border-amber-600/20 bg-amber-500/12 text-amber-800 hover:bg-amber-500/18 dark:border-amber-400/24 dark:bg-amber-400/14 dark:text-amber-300 dark:hover:bg-amber-400/22'
        }`}
      >
        {!isLoggedToday && <Icon name="plus" size={18} />}
        {action}
      </button>
    </section>
  )
}
