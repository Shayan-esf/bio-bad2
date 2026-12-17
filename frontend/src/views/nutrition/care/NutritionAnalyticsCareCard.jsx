import { todayISO } from '@shared/lib/i18n/format.js'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CardHeader } from '@shared/ui'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { calculateDayTotals } from '@domains/nutrition/features/calories/calorie-model.js'

export default function NutritionAnalyticsCareCard({ S, isFa, today = todayISO() }) {
  const fmt = v => (isFa ? toPersianDigits(String(Math.round(v))) : String(Math.round(v)))

  const summary = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const day = new Date(today)
      day.setUTCDate(day.getUTCDate() - 6 + index)
      const iso = day.toISOString().slice(0, 10)
      return { iso, ...calculateDayTotals(S?.calories?.days?.[iso] || {}) }
    })
    const logged = days.filter(day => day.kcal > 0)
    const avgKcal = logged.length
      ? logged.reduce((sum, t) => sum + t.kcal, 0) / logged.length
      : 0
    const avgProtein = logged.length
      ? logged.reduce((sum, t) => sum + t.protein, 0) / logged.length
      : 0
    const targetKcal = S?.calories?.goals?.targetKcal || 2000

    return {
      days,
      max: Math.max(1, targetKcal, ...days.map(day => day.kcal)) * 1.1,
      daysLogged: logged.length,
      avgKcal,
      avgProtein,
      targetKcal,
    }
  }, [S?.calories, today])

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

      <div className="care-week">
        <div className="care-week-summary">
          {summary.daysLogged ? (
            <>
              <span>{isFa ? 'میانگین مصرف' : 'Average intake'}</span>
              <strong>{fmt(summary.avgKcal)}</strong>
              <span>{isFa ? 'کیلوکالری' : 'kcal'}</span>
            </>
          ) : <b>{isFa ? 'در ۷ روز گذشته غذایی ثبت نشده' : 'No meals logged in the last 7 days'}</b>}
        </div>
        <div className="care-bars" style={{ '--goal-height': `${100 * summary.targetKcal / summary.max}%` }}>
          {summary.days.map(({ iso, kcal }) => (
            <div key={iso} className="care-bar" title={`${iso} · ${fmt(kcal)} kcal`}>
              <div style={{ height: `${100 * kcal / summary.max}%` }} />
            </div>
          ))}
        </div>
      </div>
      <div className="care-week-key">
        <span>{isFa ? `هدف روزانه ${fmt(summary.targetKcal)}` : `Daily goal ${fmt(summary.targetKcal)}`}</span>
        {summary.daysLogged > 0 && <span>{isFa ? `میانگین پروتئین ${fmt(summary.avgProtein)} گرم` : `Avg protein ${fmt(summary.avgProtein)} g`}</span>}
      </div>
    </section>
  )
}
