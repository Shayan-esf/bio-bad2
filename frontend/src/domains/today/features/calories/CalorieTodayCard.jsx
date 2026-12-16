import { useId } from 'react'
import { Link } from 'react-router-dom'
import { CardHeader, Icon } from '@shared/ui'
import { calculateDayTotals } from '../../../nutrition/features/calories/calorie-model.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO as localTodayISO } from '@shared/lib/i18n/format.js'
import './calorie-today.css'

const MACROS = [
  ['protein', 'پروتئین', 'Protein'],
  ['carbs', 'کربوهیدرات', 'Carbs'],
  ['fat', 'چربی', 'Fat'],
]

export default function CalorieTodayCard({ S, todayISO = localTodayISO(), showOpen = true }) {
  const isFa = baseLang(getLang()) === 'fa'
  const ringGradId = useId()
  const fmt = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en', { maximumFractionDigits: 0 }).format
  const goals = S?.calories?.goals || { proteinGrams: 100, carbsGrams: 250, fatGrams: 67 }
  const totals = calculateDayTotals(S?.calories?.days?.[todayISO] || {})
  const target = goals.targetKcal > 0 ? goals.targetKcal : 2000

  const isEmpty = totals.kcal <= 0
  const difference = target - totals.kcal
  const isOver = difference < 0
  const isReached = !isEmpty && difference === 0
  const rawProgress = Math.max(0, (totals.kcal * 100) / target)
  const clampedProgress = Math.min(100, Math.round(rawProgress))
  const ringOffset = 100 - clampedProgress
  const percentText = fmt(Math.floor(rawProgress)) + (isFa ? '٪' : '%')

  const heroLabel = isEmpty
    ? (isFa ? 'کیلوکالری هدف امروز' : 'kcal daily target')
    : isOver
      ? (isFa ? 'کیلوکالری مازاد از هدف' : 'kcal over target')
      : (isFa ? 'کیلوکالری باقی‌مانده' : 'kcal remaining')

  const heroValue = isEmpty
    ? fmt(target)
    : isOver
      ? `+${fmt(Math.abs(difference))}`
      : fmt(difference)

  const activeMacros = MACROS
    .map(([key, fa, en]) => ({
      key,
      label: isFa ? fa : en,
      value: totals[key] || 0,
      limit: goals[key + 'Grams'] || 0,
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
        icon="flame"
        tone="mint"
        showOpen={showOpen}
        openLabel={isFa ? 'جزئیات کالری‌شمار' : 'View calorie details'}
        openButtonProps={{ as: Link, to: '/calories' }}
      />

      <div className="calorie-hero">
        <div className="calorie-hero-copy">
          {isReached ? (
            <strong className="calorie-hero-value calorie-hero-reached">
              {isFa ? 'به هدف امروز رسیدی' : 'Daily goal reached'}
            </strong>
          ) : (
            <strong className="calorie-hero-value">
              <bdi dir="ltr">{heroValue}</bdi>
            </strong>
          )}
          <span className="calorie-hero-label">{heroLabel}</span>
        </div>

        <div className="calorie-ring">
          <progress
            className="calorie-ring-progress sr-only"
            value={clampedProgress}
            max={100}
            aria-label={isFa ? 'درصد مصرف از هدف امروز' : 'Daily calorie progress'}
            aria-valuetext={`${percentText} (${fmt(totals.kcal)} / ${fmt(target)})`}
          />
          <svg
            className="calorie-ring-svg"
            viewBox="0 0 104 104"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--ring-grad-start)" />
                <stop offset="100%" stopColor="var(--ring-grad-end)" />
              </linearGradient>
            </defs>
            <circle
              className="calorie-ring-track"
              cx="52"
              cy="52"
              r="43"
              strokeWidth="8.5"
            />
            {clampedProgress > 0 && (
              <circle
                className="calorie-ring-arc"
                cx="52"
                cy="52"
                r="43"
                strokeWidth="8.5"
                stroke={`url(#${ringGradId})`}
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="100"
                style={{ '--ring-offset': ringOffset }}
                transform="rotate(-90 52 52)"
              />
            )}
          </svg>
          <span className="calorie-ring-center" aria-hidden="true">
            <bdi dir="ltr" className="calorie-ring-pct">
              <span className="calorie-ring-pct-num">{fmt(Math.floor(rawProgress))}</span>
              <span className="calorie-ring-pct-sign">{isFa ? '٪' : '%'}</span>
            </bdi>
          </span>
        </div>
      </div>

      {isEmpty ? (
        activeMacros.length > 0 && (
          <p className="calorie-empty-targets">
            {activeMacros.map((m, i) => (
              <span key={m.key}>
                {i > 0 && <span className="calorie-dot" aria-hidden="true"> · </span>}
                {m.label} <b>{fmt(m.limit)}</b>
              </span>
            ))}
            <span> {unitG}</span>
          </p>
        )
      ) : (
        <ul className="calorie-macros">
          {activeMacros.map((m, idx) => {
            const pct = m.limit > 0 ? Math.min(100, Math.max(0, Math.round((m.value / m.limit) * 100))) : 0
            return (
              <li
                key={m.key}
                data-macro={m.key}
                data-done={pct >= 100 ? 'true' : 'false'}
                style={{ '--macro-delay': `${90 + idx * 75}ms` }}
              >
                <span className="calorie-macro-head">
                  <span className="calorie-macro-dot" aria-hidden="true" />
                  <span className="calorie-macro-name">{m.label}</span>
                </span>
                {m.limit > 0 && (
                  <div className="calorie-macro-meter">
                    <progress
                      className="sr-only"
                      value={pct}
                      max={100}
                      aria-label={
                        isFa
                          ? `${m.label}: ${fmt(m.value)} از ${fmt(m.limit)} گرم`
                          : `${m.label}: ${fmt(m.value)} of ${fmt(m.limit)} g`
                      }
                    />
                    <div className="calorie-macro-track" aria-hidden="true">
                      <div
                        className="calorie-macro-fill"
                        style={{ '--macro-scale': pct / 100 }}
                      />
                    </div>
                  </div>
                )}
                <span className="calorie-macro-val">
                  <b>{fmt(m.value)}</b>
                  {m.limit > 0 && <span className="calorie-macro-limit"> / {fmt(m.limit)} {unitG}</span>}
                  {m.limit <= 0 && <span className="calorie-macro-limit"> {unitG}</span>}
                </span>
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
        <span>{isEmpty ? (isFa ? 'ثبت اولین وعده' : 'Log first meal') : (isFa ? 'ثبت غذا' : 'Log food')}</span>
      </Link>
    </section>
  )
}
