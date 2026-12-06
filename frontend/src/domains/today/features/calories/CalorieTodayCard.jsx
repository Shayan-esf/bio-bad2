import { CardOpenButton } from '@shared/ui'
import { Link } from 'react-router-dom'
import { calculateDayTotals } from '../../../nutrition/features/calories/calorie-model.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO as localTodayISO } from '@shared/lib/i18n/format.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import FastingProgressRing from '../fasting/FastingProgressRing.jsx'

const macros = [
  ['protein', 'proteinGrams', 'پروتئین', 'Protein'],
  ['carbs', 'carbsGrams', 'کربوهیدرات', 'Carbs'],
  ['fat', 'fatGrams', 'چربی', 'Fat'],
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
  const percentOfGoal = Math.max(0, totals.kcal / target * 100)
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
      <header className="flex items-center justify-between gap-2.5">
        <CardIcon name="apple" tone="emerald" size="md" />
        <div className="min-w-0 flex-1 text-start">
          <h3 className="m-0 text-start text-sm font-extrabold text-[var(--label)]">
            {isFa ? 'کالری‌شمار و درشت‌مغذی‌ها' : 'Calories & Macros'}
          </h3>
          <p className="m-0 mt-0.5 truncate text-start text-xs leading-relaxed text-[var(--label-2)]">
            {status}
          </p>
        </div>
        <CardOpenButton
          as={Link}
          to="/calories"
          size="sm"
          label={hasLogs
            ? (isFa ? 'ثبت غذا و جزئیات' : 'Log food and view details')
            : (isFa ? 'ثبت اولین وعده' : 'Log first meal')}
        />
      </header>

      {/* 2. Tinted Hero Summary Block */}
      <div className="my-3 rounded-2xl bg-emerald-500/[0.08] p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1 text-start">
            <p className="m-0 text-xs font-semibold text-[var(--label-2)]">
              {isFa ? 'کالری ثبت‌شده امروز' : 'Calories logged today'}
            </p>
            <p className="m-0 mt-1.5 flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
              <strong className="text-3xl font-black leading-none tracking-tight text-[var(--label)]">
                {n(totals.kcal)}
              </strong>
              <span className="text-xs font-bold text-[var(--label-2)]">
                {isFa ? 'از' : 'of'} {n(target)} {kcal}
              </span>
            </p>
          </div>

          <div className="shrink-0">
            <FastingProgressRing
              value={percentOfGoal}
              tone={difference < 0 ? 'amber' : 'mint'}
              size="sm"
              label={isFa ? 'پیشرفت هدف کالری' : 'Calorie goal progress'}
              isFa={isFa}
            />
          </div>
        </div>
      </div>

      {/* 3. Glanceable 3-Column Macro Tiles */}
      <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
        {macros.map(([key, goalKey, fa, en]) => {
          const value = totals[key] || 0
          const limit = goals[goalKey]
          return (
            <li key={key} className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
              <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
                {isFa ? fa : en}
              </p>
              <p className="m-0 mt-1 truncate text-xs font-black tabular-nums text-[var(--label)]">
                {n(value)}
                {limit > 0 && (
                  <span className="font-semibold text-[var(--label-2)]">/{n(limit)}</span>
                )}{' '}
                {isFa ? 'گرم' : 'g'}
              </p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
