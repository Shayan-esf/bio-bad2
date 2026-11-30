import { Link } from 'react-router-dom'
import { calculateDayTotals } from '../../../nutrition/features/calories/calorie-model.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO as localTodayISO } from '@shared/lib/i18n/format.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

const macros = [
  ['protein', 'proteinGrams', 'پروتئین', 'Protein', 'bg-sky-500'],
  ['carbs', 'carbsGrams', 'کربوهیدرات', 'Carbs', 'bg-amber-500'],
  ['fat', 'fatGrams', 'چربی', 'Fat', 'bg-violet-500'],
  ['fiber', 'fiberGrams', 'فیبر', 'Fiber', 'bg-emerald-500'],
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
  const pct = Math.min(100, percentOfGoal)
  const kcal = isFa ? 'کیلوکالری' : 'kcal'
  const health = S?.healthMetrics?.dailySummaries?.[todayISO]
  const status = !hasLogs
    ? (isFa ? 'هنوز غذایی برای امروز ثبت نشده' : 'No food logged today')
    : difference > 0
      ? (isFa ? `${n(difference)} ${kcal} تا هدف` : `${n(difference)} ${kcal} to goal`)
      : difference < 0
        ? (isFa ? `${n(-difference)} ${kcal} بالاتر از هدف` : `${n(-difference)} ${kcal} above goal`)
        : (isFa ? 'به هدف کالری رسیدی' : 'Calorie goal reached')

  return (
    <section className="card mint relative isolate mb-4 p-4" data-tone="mint" dir={isFa ? 'rtl' : 'ltr'}>
      <header className="flex items-center gap-2.5">
        <CardIcon name="apple" tone="emerald" size="md" />
        <div className="min-w-0">
          <h3 className="text-sm font-extrabold text-[var(--label)]">{isFa ? 'کالری‌شمار و درشت‌مغذی‌ها' : 'Calories & Macros'}</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--label-2)]">
            {hasLogs
              ? (isFa ? 'خلاصهٔ وعده‌های ثبت‌شدهٔ امروز' : 'Summary of meals logged today')
              : (isFa ? 'با ثبت اولین وعده، مصرف امروز را دنبال کن' : 'Log your first meal to track today’s intake')}
          </p>
        </div>
      </header>

      <div className="my-3 rounded-2xl bg-emerald-500/[0.08] p-3">
        <p className="text-xs font-semibold text-[var(--label-2)]">{isFa ? 'کالری ثبت‌شده امروز' : 'Calories logged today'}</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2 tabular-nums">
          <strong className="text-3xl leading-none text-[var(--label)]">{n(totals.kcal)}</strong>
          <span className="text-xs text-[var(--label-2)]">{isFa ? 'از' : 'of'} {n(target)} {kcal}</span>
        </div>
        <div
          role="progressbar"
          aria-label={isFa ? 'پیشرفت هدف کالری' : 'Calorie goal progress'}
          aria-valuenow={Math.round(pct)}
          className="my-2.5 h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10"
        >
          <div className={`h-full rounded-full motion-safe:transition-[width] ${difference < 0 ? 'bg-amber-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} />
        </div>
        <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs font-semibold text-[var(--label-2)]">
          <p>{status}</p>
          {hasLogs && <span>{format.format(Math.round(percentOfGoal))}{isFa ? '٪ هدف روزانه' : '% of daily goal'}</span>}
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {macros.map(([key, goal, fa, en, color]) => {
          const value = totals[key] || 0
          const limit = key === 'fiber' ? goals[goal] || 28 : goals[goal]
          return (
            <li key={key} className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
              <p className="text-xs font-bold text-[var(--label)]">{isFa ? fa : en}</p>
              <p className="mt-1 text-xs leading-relaxed tabular-nums text-[var(--label-2)]">
                {n(value)}{limit > 0 && ` ${isFa ? 'از' : 'of'} ${n(limit)}`} {isFa ? 'گرم' : 'g'}
              </p>
              {hasLogs && limit > 0 && (
                <div aria-hidden="true" className="mt-1.5 h-1 rounded-full bg-black/10 dark:bg-white/10">
                  <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, value / limit * 100)}%` }} />
                </div>
              )}
            </li>
          )
        })}
      </ul>

      {(health?.steps > 0 || health?.activeCalories > 0) && (
        <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--label-2)]">
          {health.steps > 0 && <span>{n(health.steps)} {isFa ? 'گام' : 'steps'}</span>}
          {health.activeCalories > 0 && <span>{n(health.activeCalories)} {isFa ? 'کیلوکالری فعال' : 'active kcal'}</span>}
        </p>
      )}

      <Link to="/calories" className="mt-3 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-500/10 px-3 text-xs font-extrabold text-emerald-900 after:absolute after:inset-0 after:rounded-2xl hover:bg-emerald-500/20 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-emerald-200">
        {hasLogs ? (isFa ? 'ثبت غذا و جزئیات' : 'Log food and view details') : (isFa ? 'ثبت اولین وعده' : 'Log first meal')}
        <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={15} />
      </Link>
    </section>
  )
}
