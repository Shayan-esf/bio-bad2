import MacroIllustration from './MacroIllustration.jsx'
import { useId } from 'react'
import { Link } from 'react-router-dom'
import { CardHeader, Icon } from '@shared/ui'
import { calculateDayTotals } from '../../../nutrition/features/calories/calorie-model.js'
import { DEFAULT_SYNC_PREFS, extractSupplementNutritionInputs, extractCaffeineNutritionInputs, extractHydrationSync, combineCalorieDayTotals, calorieGoalsForDay } from '../../../nutrition/features/calories/calorie-cross-sync.js'
import { workoutDay } from '@domains/workout/lib/history/history.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO as localTodayISO } from '@shared/lib/i18n/format.js'
import './calorie-today.css'

const MACROS = [
  ['protein', 'پروتئین', 'Protein', 116],
  ['carbs', 'کربوهیدرات', 'Carbs', 208],
  ['fat', 'چربی', 'Fat', 62],
]

export default function CalorieTodayCard({ S, todayISO = localTodayISO(), showOpen = true }) {
  const isFa = baseLang(getLang()) === 'fa'
  const ringGradId = useId()
  const fmt = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { maximumFractionDigits: 0 }).format
  const calories = S?.calories || {}
  const baseGoals = calories.goals || { targetKcal: 2000, proteinGrams: 100, carbsGrams: 250, fatGrams: 67 }
  const goals = calorieGoalsForDay(baseGoals, (S?.workouts || []).some(w => workoutDay(w) === todayISO))
  const logs = calories.days?.[todayISO] || {}
  const baseTotals = calculateDayTotals(logs)
  const prefs = { ...DEFAULT_SYNC_PREFS, ...calories.syncPrefs }
  const supplements = prefs.supplements ? extractSupplementNutritionInputs(todayISO, S, logs) : { items: [] }
  const caffeine = prefs.caffeine ? extractCaffeineNutritionInputs(S, todayISO) : { items: [] }
  const hydration = prefs.hydration ? extractHydrationSync(S, todayISO, baseTotals) : { items: [] }
  const excluded = new Set(calories.excludedSyncedByDate?.[todayISO] || [])
  const syncedInputs = [...supplements.items, ...caffeine.items, ...hydration.items]
    .map(item => ({ ...item, excluded: item.isDuplicate || excluded.has(item.syncId) }))
  const totals = combineCalorieDayTotals(baseTotals, syncedInputs)
  const target = goals.targetKcal > 0 ? goals.targetKcal : 2000

  const isEmpty = totals.kcal <= 0
  const difference = target - totals.kcal
  const isOver = difference < 0
  const isReached = !isEmpty && difference === 0

  const consumedPct = Math.min(100, Math.max(0, totals.kcal * 100 / target))
  const consumed = isFa ? 'مصرف‌شده' : 'Consumed'
  const remaining = isFa ? 'باقی‌مانده' : 'Remaining'
  const of = isFa ? 'از' : 'of'
  const kcal = isFa ? 'کیلوکالری' : 'kcal'
  const heroValue = totals.kcal
  const percent = fmt(Math.round(totals.kcal * 100 / target)) + (isFa ? '٪' : '%')
  const heroLabel = isReached ? (isFa ? 'به هدف رسیدی' : 'Goal reached')
    : `${percent} ${isFa ? 'از هدف' : 'of goal'}`
  const activeMacros = MACROS
    .map(([key, fa, en, fallback]) => ({
      key,
      label: isFa ? fa : en,
      value: totals[key] || 0,
      limit: goals[key + 'Grams'] || fallback,
    }))
    .filter(m => m.limit > 0 || m.value > 0)

  const unitG = isFa ? 'گرم' : 'g'

  return (
    <section
      className="card mint calorie-today"
      data-tone="mint"
      data-over={isOver ? 'true' : 'false'}
      data-empty={isEmpty ? 'true' : 'false'}
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'کالری‌شمار و درشت‌مغذی‌ها' : 'Calories & Macros'}
    >
      <CardHeader
        title={isFa ? 'کالری‌شمار' : 'Calories'}
        icon="calorieFood"
        tone="mint"
        showOpen={showOpen}
        openLabel={isFa ? 'جزئیات کالری‌شمار' : 'View calorie details'}
        openButtonProps={{ as: Link, to: '/calories' }}
      />

      <div className="calorie-dial" style={{ '--angle': `${consumedPct * 2.1}deg` }}>
        <svg viewBox="0 0 220 140" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={ringGradId} x1="0%" y1="80%" x2="100%" y2="20%">
              <stop stopColor="var(--ring-grad-start)" />
              <stop offset="53%" stopColor="var(--ring-mid)" />
              <stop offset="100%" stopColor="var(--ring-grad-end)" />
            </linearGradient>
          </defs>
          <g strokeWidth="14" strokeLinecap="round">
            <path d="M17.27 129.85 A96 96 0 1 1 202.73 129.85" stroke="var(--ring-track)" />
            <path
              className="calorie-arc"
              d="M17.27 129.85 A96 96 0 1 1 202.73 129.85"
              stroke={`url(#${ringGradId})`}
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={100 - consumedPct}
            />
          </g>
          <path d="M17.27 129.85 A96 96 0 1 1 202.73 129.85" pathLength="100"
            stroke="white" strokeWidth="7" strokeDasharray=".42 2.08" opacity=".38" />
          <g className="calorie-pointer">
            <circle cx="17.27" cy="129.85" r="12" fill="var(--progress)" opacity=".17" />
            <circle cx="17.27" cy="129.85" r="8" stroke="white" strokeWidth="3" fill="var(--ring-grad-end)" />
          </g>
        </svg>
        <div className="calorie-reading" aria-live="polite">
          <b>
            <svg viewBox="0 0 24 28" aria-hidden="true" fill="var(--progress)">
              <path d="M11 0c2 8-9 10-9 18a10 10 0 0 0 20 0c0-4-2-8-5-10 1 4-1 6-2 6C18 8 15 3 11 0" />
              <path fill="white" opacity=".85" d="M12 15c0 3-4 4-4 7a4 4 0 0 0 8 0c0-3-2-5-4-7" />
            </svg>
            {heroLabel}
          </b>
          <strong dir="ltr">{fmt(heroValue)}</strong>
          <span>{kcal} {consumed} {of} {fmt(target)}</span>
        </div>
      </div>

      {activeMacros.length > 0 && (
        <ul className="calorie-macros">
          {activeMacros.map(({ key, label, value, limit }) => {
            const hasGoal = limit > 0
            const progress = hasGoal ? Math.min(value, limit) : 0
            return (
              <li key={key} data-macro={key}>
                <span className="calorie-macro-label">
                  {label}
                </span>
                <div className="calorie-macro-head">
                  <MacroIllustration kind={key} />
                  <span className="calorie-amount">{fmt(value)}</span>
                </div>
                {hasGoal && (
                  <div className="calorie-track" role="meter" aria-label={`${label} ${consumed}`}
                    aria-valuenow={progress} aria-valuemax={limit}
                    aria-valuetext={`${fmt(value)} ${of} ${fmt(limit)} ${unitG} ${consumed}`}>
                    <div style={{ width: `${progress * 100 / limit}%` }} />
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <Link
        className="calorie-cta"
        to="/calories"
        state={{ openFoodEntry: true }}
      >
        <Icon name="plus" size={18} />
        <span>{isEmpty ? (isFa ? 'ثبت اولین وعده' : 'Log first meal') : (isFa ? 'ثبت کالری' : 'Log food')}</span>
      </Link>
    </section>
  )
}
