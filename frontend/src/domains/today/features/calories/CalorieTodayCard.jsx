import { CardHeader } from '@shared/ui'
import { Link } from 'react-router-dom'
import { calculateDayTotals } from '../../../nutrition/features/calories/calorie-model.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO as localTodayISO } from '@shared/lib/i18n/format.js'

const macros = [
  ['protein', 'proteinGrams', 'پروتئین', 'Protein', 'text-sky-600 dark:text-sky-400'],
  ['carbs', 'carbsGrams', 'کربوهیدرات', 'Carbs', 'text-amber-500 dark:text-amber-400'],
  ['fat', 'fatGrams', 'چربی', 'Fat', 'text-violet-500 dark:text-violet-400'],
]

export default function CalorieTodayCard({ S, todayISO = localTodayISO() }) {
  const isFa = baseLang(getLang()) === 'fa'
  const format = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { maximumFractionDigits: 1 })
  const n = value => format.format(value)
  const calories = S?.calories
  const dayLogs = calories?.days?.[todayISO] || {}
  const goals = calories?.goals || { proteinGrams: 100, carbsGrams: 250, fatGrams: 67 }
  const totals = calculateDayTotals(dayLogs)
  const hasLogs = Object.values(dayLogs).some(meal => Array.isArray(meal) && meal.length > 0)
  const target = goals.targetKcal || 2000
  const difference = target - totals.kcal
  const percentOfGoal = Math.max(0, totals.kcal * 100 / target)
  const percentLabel = `${n(Math.floor(percentOfGoal))}${isFa ? '٪' : '%'}`
  const kcal = isFa ? 'کیلوکالری' : 'kcal'
  const status = !hasLogs
    ? (isFa ? 'با ثبت اولین وعده، مصرف امروز را دنبال کن' : 'Log your first meal to track today’s intake')
    : difference > 0
      ? (isFa ? `${n(difference)} ${kcal} تا هدف` : `${n(difference)} ${kcal} to goal`)
      : difference < 0
        ? (isFa ? `${n(-difference)} ${kcal} بالاتر از هدف` : `${n(-difference)} ${kcal} above goal`)
        : (isFa ? 'به هدف کالری رسیدی' : 'Calorie goal reached')

  return (
    <section
      className="card mint relative isolate mb-4 overflow-hidden p-4"
      data-tone="mint"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'کالری‌شمار و درشت‌مغذی‌ها' : 'Calories & Macros'}
    >
      {/* 1. Standardized Header Row */}
      <CardHeader
        title={isFa ? 'کالری‌شمار' : 'Calories & Macros'}
        subtitle={status}
        icon="apple"
        tone="emerald"
        openLabel={hasLogs
          ? (isFa ? 'ثبت غذا و جزئیات' : 'Log food and view details')
          : (isFa ? 'ثبت اولین وعده' : 'Log first meal')}
        openButtonProps={{ as: Link, to: '/calories' }}
      />

      <div className="my-3 flex items-center justify-between gap-2 rounded-2xl bg-gradient-to-bl from-emerald-500/[0.12] to-emerald-500/[0.035] p-3 tabular-nums">
        <div className="min-w-0 text-start">
          <p className="m-0 text-xs font-semibold text-[var(--label-2)]">
            {isFa ? 'مصرف امروز' : 'Consumed today'}
          </p>
          <p className="my-1 flex flex-wrap items-baseline gap-x-1.5">
            <strong className="text-3xl font-black leading-tight text-[var(--label)]">{n(totals.kcal)}</strong>
            <span className="text-xs font-medium text-[var(--label-2)]">
              {isFa ? 'از' : 'of'} {n(target)} {kcal}
            </span>
          </p>
          <p className={`m-0 text-xs font-bold ${difference < 0 ? 'text-amber-800 dark:text-amber-300' : 'text-emerald-800 dark:text-emerald-300'}`}>
            {difference > 0
              ? (isFa ? `${n(difference)} ${kcal} باقی‌مانده` : `${n(difference)} kcal left`)
              : status}
          </p>
        </div>
        <div className={`relative grid h-20 w-24 shrink-0 place-content-center pt-3 text-center ${difference < 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
          <svg role="progressbar" aria-label={isFa ? 'پیشرفت هدف کالری' : 'Calorie goal progress'}
            aria-valuenow={Math.min(100, Math.floor(percentOfGoal))} aria-valuetext={percentLabel}
            viewBox="0 0 96 80" className="absolute inset-0 size-full fill-none stroke-current" strokeWidth="8" strokeLinecap="round">
            <path d="M18 74 A40 40 0 1 1 78 74" opacity=".16" />
            {percentOfGoal > 0 && (
              <path d="M18 74 A40 40 0 1 1 78 74" pathLength="100" strokeDasharray="100"
                strokeDashoffset={100 - Math.min(100, percentOfGoal)}
                className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-500" />
            )}
          </svg>
          <bdi aria-hidden="true" dir="ltr" className="text-lg font-black leading-tight text-[var(--label)]">
            {percentLabel}
          </bdi>
          <span className="text-[11px] font-medium text-[var(--label-2)]">{isFa ? 'از هدف' : 'of goal'}</span>
        </div>
      </div>

      <ul className="m-0 grid list-none gap-3 p-0 pt-1">
        {macros.map(([key, goalKey, fa, en, color]) => {
          const value = totals[key] || 0
          const limit = goals[goalKey]
          return (
            <li key={key} className={color}>
              <div className="flex flex-wrap items-center justify-between gap-x-2 text-xs">
                <span className="flex items-center gap-2">
                  <span aria-hidden="true" className="size-2 rounded-full bg-current" />
                  <strong className="text-[var(--label)]">{isFa ? fa : en}</strong>
                </span>
                <span className="tabular-nums text-[var(--label-2)]">
                  <strong className="text-[var(--label)]">{n(value)}</strong>
                  {limit > 0 && ` ${isFa ? 'از' : 'of'} ${n(limit)}`} {isFa ? 'گرم' : 'g'}
                </span>
              </div>
              {limit > 0 && (
                <div aria-hidden="true" className="relative mt-1.5 h-1.5 overflow-hidden rounded-full">
                  <div className="absolute inset-0 bg-current opacity-15" />
                  <div className="h-full rounded-full bg-current motion-safe:transition-[width] motion-safe:duration-500"
                    style={{ width: `${Math.min(100, Math.max(0, value / limit * 100))}%` }} />
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
