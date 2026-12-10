import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CardHeader } from '@shared/ui'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { calculateDayTotals } from '@domains/nutrition/features/calories/calorie-model.js'

export default function NutritionAnalyticsCareCard({ S, isFa }) {
  const fmt = v => (isFa ? toPersianDigits(String(Math.round(v))) : String(Math.round(v)))

  const summary = useMemo(() => {
    const days = Object.entries(S?.calories?.days || {})
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 7)
    const logged = days
      .map(([, meals]) => calculateDayTotals(meals))
      .filter(t => t.kcal > 0)

    const avgKcal = logged.length
      ? logged.reduce((sum, t) => sum + t.kcal, 0) / logged.length
      : 0
    const avgProtein = logged.length
      ? logged.reduce((sum, t) => sum + t.protein, 0) / logged.length
      : 0
    const targetKcal = S?.calories?.goals?.targetKcal || 2000

    return {
      daysLogged: logged.length,
      avgKcal,
      avgProtein,
      targetKcal,
    }
  }, [S?.calories])

  return (
    <section
      className="card amber relative isolate mb-4 overflow-hidden p-4"
      data-tone="amber"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'آنالیز متابولیسم و TDEE' : 'Metabolism & TDEE Analytics'}
    >
      <CardHeader
        title={isFa ? 'تحلیل متابولیسم' : 'TDEE Analytics'}
        subtitle={summary.daysLogged > 0
          ? (isFa ? `بر پایه ${fmt(summary.daysLogged)} روز اخیر` : `${summary.daysLogged} recent days`)
          : (isFa ? 'تراز انرژی و روند وزن' : 'Energy & weight trend')}
        icon="chart"
        tone="amber"
        openLabel={isFa ? 'مشاهده تحلیل' : 'Analytics'}
        openButtonProps={{ as: Link, to: '/nutrition-analytics' }}
      />

      <div className="mt-3 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-amber-500/[0.08] p-2.5">
          <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'میانگین ۷ روزه' : '7d Avg'}
          </p>
          <p className="m-0 mt-1 text-sm font-black tabular-nums text-[var(--label)]">
            {fmt(summary.avgKcal)} <span className="text-[10px] font-semibold">kcal</span>
          </p>
        </div>
        <div className="rounded-xl bg-amber-500/[0.08] p-2.5">
          <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'پروتئین میانگین' : 'Avg Protein'}
          </p>
          <p className="m-0 mt-1 text-sm font-black tabular-nums text-[var(--label)]">
            {fmt(summary.avgProtein)} <span className="text-[10px] font-semibold">{isFa ? 'گرم' : 'g'}</span>
          </p>
        </div>
        <div className="rounded-xl bg-amber-500/[0.08] p-2.5">
          <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'هدف فعلی' : 'Target'}
          </p>
          <p className="m-0 mt-1 text-sm font-black tabular-nums text-[var(--label)]">
            {fmt(summary.targetKcal)} <span className="text-[10px] font-semibold">kcal</span>
          </p>
        </div>
      </div>
    </section>
  )
}
