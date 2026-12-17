import { useMemo, useId } from 'react'
import { Link } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CardHeader } from '@shared/ui'
import { goalHubSheet } from '@app/sheets.jsx'
import { isAddonActive } from '@domains/addons/index.js'
import { calcTodayScore, DAILY_MAX_SCORE, getTodayTemptationLogs } from '@domains/nutrition/lib/temptations/temptations-model.js'
import { hydrationOf } from '@domains/nutrition/lib/hydration/hydration-model.js'
import { calcCaffeineDaySummary } from '@domains/nutrition/lib/caffeine/caffeine.js'
import { resolveCaffeineSettings } from '@domains/nutrition/lib/caffeine/settings.js'
import { fastingEnabled, fastingWindow } from '@domains/nutrition/lib/fasting/fasting.js'
import { sleepOf, calculateSleepNeed } from '@domains/health/lib/sleep/sleep-model.js'

import './nutrition-care-hero.css'

function clampPct(value) {
  return Math.max(0, Math.min(100, Math.round(value)))
}

function CareIllustration({ kind }) {
  const gradient = useId()
  return (
    <svg className="care-symbol" viewBox="0 0 36 36" aria-hidden="true"
      fill={`url(#${gradient})`} strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id={gradient} x2=".6" y2="1">
          <stop stopColor="var(--bright)" />
          <stop offset="1" stopColor="var(--deep)" />
        </linearGradient>
      </defs>
      {kind === 'water' && (
        <>
          <path d="M18 1C15 7 6 15 6 22a12 12 0 0 0 24 0C30 15 21 7 18 1" />
          <path d="M11 23q-1-4 5-11" stroke="white" strokeWidth="2.6" opacity=".8" fill="none" />
          <path d="M14 29q8 3 12-6" stroke="white" strokeWidth="2" opacity=".35" fill="none" />
        </>
      )}
      {kind === 'sleep' && (
        <>
          <path d="M18 3A15.5 15.5 0 1 0 33 23A15 15 0 0 1 18 3" />
          <path d="m26 2 1.8 5.2L33 9l-5.2 1.8L26 16l-1.8-5.2L19 9l5.2-1.8ZM32 13l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" />
          <path d="M7 20q0-5 4-9" stroke="white" opacity=".65" strokeWidth="2" fill="none" />
        </>
      )}
      {kind === 'fasting' && (
        <>
          <rect x="6" y="2" width="24" height="4" rx="2" />
          <rect x="6" y="30" width="24" height="4" rx="2" />
          <path d="M9 7h18c0 7-6 8-6 11s6 4 6 11H9c0-7 6-8 6-11S9 14 9 7" />
          <path d="M13 11h10l-5 5ZM12 27l6-5 6 5Z" fill="white" opacity=".8" />
        </>
      )}
      {kind === 'caffeine' && (
        <>
          <path d="M3 12h22v2h4a6 6 0 0 1 0 12h-6Q20 30 14 30 3 30 3 19Zm22 5v6h4a3 3 0 0 0 0-6Z" fillRule="evenodd" />
          <rect x="2" y="31" width="26" height="3" rx="1.5" />
          <path d="M10 9c-4-4 3-4 0-8M17 9c-4-4 3-4 0-8" fill="none" stroke="var(--bright)" strokeWidth="2.5" />
          <path d="M7 16q0 7 3 8" fill="none" stroke="white" opacity=".65" strokeWidth="2" />
        </>
      )}
      {kind === 'cravings' && (
        <>
          <path d="M18 1Q25 6 32 7V16Q32 28 18 35Q4 28 4 16V7Q11 6 18 1Z" />
          <path d="m11 17 5 5 9-10" stroke="white" strokeWidth="3.5" fill="none" />
        </>
      )}
      {kind === 'weight' && (
        <>
          <rect x="2" y="3" width="32" height="30" rx="8" />
          <path d="M8 10Q18 4 28 10L24 18H12Z" fill="white" opacity=".9" />
          <path d="m18 17 3-6" stroke="var(--deep)" strokeWidth="2" />
          <path d="M8 27h20" stroke="white" strokeWidth="2" opacity=".5" />
        </>
      )}
      {kind === 'training' && (
        <g transform="rotate(-35 18 18)">
          <rect x="0" y="15" width="36" height="6" rx="2" />
          <rect x="4" y="7" width="8" height="22" rx="3" />
          <rect x="24" y="7" width="8" height="22" rx="3" />
          <path d="M7 11v10m20-10v10" stroke="white" strokeWidth="2" opacity=".55" />
        </g>
      )}
    </svg>
  )
}

export default function NutritionCareHero({
  S,
  user,
  today,
  isFa,
}) {
  const chartId = useId()
  const num = (n, digits = 0) => {
    const rounded = digits > 0 ? Number(n.toFixed(digits)) : Math.round(n)
    return isFa
      ? toPersianDigits(new Intl.NumberFormat('fa-IR', { maximumFractionDigits: digits }).format(rounded))
      : String(rounded)
  }

  const { tiles } = useMemo(() => {
    const hyd = hydrationOf(S, today)
    const waterMl = Math.max(0, Number(hyd.total) || 0)
    const targetWaterMl = Math.max(1, Number(hyd.target) || 2500)
    const waterLiters = waterMl / 1000
    const targetLiters = targetWaterMl / 1000
    const waterPct = clampPct((waterMl / targetWaterMl) * 100)

    const isFastingOn = fastingEnabled(S, user)
    const fastWin = isFastingOn ? fastingWindow(S?.fasting, Date.now()) : null
    const fastActive = Boolean(fastWin && fastWin.startMs !== null && !fastWin.isStale)
    const fastPct = !fastActive
      ? 0
      : fastWin.phase === 'eat'
        ? 100
        : clampPct(fastWin.pct)

    const cafSettings = resolveCaffeineSettings(S?.caffeine?.settings, S?.goals?.recovery || {})
    const caf = calcCaffeineDaySummary(S?.caffeine, today, new Date(), cafSettings)
    const cafMg = Math.max(0, Number(caf.totalMg) || 0)
    const cafGoal = Math.max(1, Number(caf.goal) || 400)
    const cafPct = clampPct(cafMg / cafGoal * 100)

    const sleepEntry = sleepOf(S, today)
    const needInfo = calculateSleepNeed(S, today)
    const targetSleepMin = Math.max(360, Number(needInfo?.needMinutes) || 480)
    const sleepMin = sleepEntry?.recorded && sleepEntry.totalMinutes > 0 ? sleepEntry.totalMinutes : 0
    const sleepPct = sleepMin > 0 ? clampPct((sleepMin / targetSleepMin) * 100) : 0

    const water = {
      id: 'water',
      addon: 'water_hydration',
      pct: waterPct,
      to: '/hydration',
      label: isFa ? 'آب' : 'Water',
      value: num(waterLiters, 1),
      sub: isFa ? `از ${num(targetLiters, 1)} لیتر` : `of ${targetLiters.toFixed(1)}L`,
    }
    const fasting = {
      id: 'fasting',
      addon: 'fasting_protocol',
      pct: fastPct,
      to: '/fasting',
      label: isFa ? 'فستینگ' : 'Fasting',
      value: fastActive
        ? (fastWin.phase === 'eat' ? (isFa ? 'تغذیه' : 'Eating') : (isFa ? 'ناشتا' : 'Fasting'))
        : (isFa ? 'آماده' : 'Ready'),
      sub: fastActive ? `${num(fastPct)}٪` : (isFa ? 'شروع نشده' : 'Not started'),
    }
    const sleep = {
      id: 'sleep',
      addon: 'sleep_recovery',
      pct: sleepPct,
      to: '/sleep',
      label: isFa ? 'خواب' : 'Sleep',
      value: sleepMin > 0 ? num(sleepMin / 60, 1) : num(0),
      sub: isFa ? `از ${num(targetSleepMin / 60, 1)} ساعت` : `of ${(targetSleepMin / 60).toFixed(1)}h`,
    }
    const caffeine = {
      id: 'caffeine',
      addon: 'caffeine_window',
      pct: cafPct,
      to: '/caffeine',
      label: isFa ? 'کافئین' : 'Caffeine',
      value: num(cafMg),
      sub: isFa ? `سقف ${num(cafGoal)} میلی‌گرم` : `cap ${cafGoal} mg`,
    }

    const tiles = [water, sleep, fasting, caffeine]
      .filter(tile => tile.id === 'fasting' ? isFastingOn : isAddonActive(S, tile.addon))
      .slice(0, 3)
    if (tiles.length === 3) return { tiles }

    const logs = getTodayTemptationLogs(S?.temptations?.logs || [], today)
    const score = calcTodayScore(logs.filter(log => log.itemId !== 'no_refusal'))
    const weighed = (S?.bodyweight || []).some(entry => entry?.d === today || entry?.date === today)
    const trained = (S?.workouts || []).some(workout => workout?.d === today)
    const defaults = [
      {
        id: 'cravings',
        to: '/temptations',
        label: isFa ? 'مدیریت وسوسه' : 'Craving control',
        value: num(score),
        sub: isFa ? `از ${num(DAILY_MAX_SCORE)} امتیاز` : `of ${DAILY_MAX_SCORE} points`,
        pct: clampPct(score * 100 / DAILY_MAX_SCORE),
      },
      {
        id: 'weight',
        to: '/weight-trend',
        label: isFa ? 'وزن امروز' : 'Today’s weight',
        sub: weighed ? (isFa ? 'ثبت شد' : 'Logged') : (isFa ? 'ثبت وزن' : 'Log weight'),
        pct: weighed ? 100 : 0,
      },
      {
        id: 'training',
        to: trained ? '/history' : '/plan',
        label: isFa ? 'تمرین امروز' : 'Today’s workout',
        sub: trained ? (isFa ? 'ثبت شد' : 'Logged') : (isFa ? 'مشاهده برنامه' : 'View plan'),
        pct: trained ? 100 : 0,
      },
    ]
    return { tiles: [...tiles, ...defaults].slice(0, 3) }
  }, [S, user, today, isFa])

  return (
    <section
      className="card emerald care-overview relative isolate mb-4 overflow-hidden p-4"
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

      <div className="care-summary">
        <svg className="care-rings" viewBox="0 0 160 160" fill="none" aria-hidden="true">
          {tiles.map(({ id, pct }, index) => {
            const radius = 70 - index * 19
            const gradient = `${chartId}-${id}`
            return (
              <g key={id} data-goal={id} strokeWidth="16">
                <defs>
                  <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
                    <stop stopColor="var(--deep)" />
                    <stop offset="1" stopColor="var(--bright)" />
                  </linearGradient>
                </defs>
                <circle cx="80" cy="80" r={radius} stroke="var(--deep)" className="care-track" />
                <circle className="care-progress" cx="80" cy="80" r={radius}
                  transform="rotate(-90 80 80)" pathLength="100" strokeDasharray="100"
                  strokeDashoffset={100 - pct} strokeLinecap={pct ? 'round' : 'butt'}
                  stroke={`url(#${gradient})`} />
                {pct > 0 && (
                  <circle className="care-tip" cx="80" cy={80 - radius} r="3"
                    style={{ transform: `rotate(${pct * 3.6}deg)` }} fill="white" />
                )}
              </g>
            )
          })}
        </svg>
        <div className="care-goals">
          {tiles.map(tile => (
            <Link key={tile.id} to={tile.to} className="care-goal" data-goal={tile.id}>
              <CareIllustration kind={tile.id} />
              <span>
                <span className="care-label">{tile.label}</span>
                <span className="care-measure">{tile.value && <strong>{tile.value} </strong>}{tile.sub}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
