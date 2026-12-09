import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { calculateDayTotals } from '@domains/nutrition/features/calories/calorie-model.js'
import { calcDailyProteinTarget, getNutritionDayLog } from '@domains/nutrition/lib/nutrition/nutrition.js'
import { hydrationOf } from '@domains/nutrition/lib/hydration/hydration-model.js'
import { calcCaffeineDaySummary } from '@domains/nutrition/lib/caffeine/caffeine.js'
import { resolveCaffeineSettings } from '@domains/nutrition/lib/caffeine/settings.js'
import { fastingEnabled, fastingWindow } from '@domains/nutrition/lib/fasting/fasting.js'

const RING_RADIUS = 30
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

export const CARE_FILTERS = [
  { id: 'all', labelFa: 'همه بخش‌ها', labelEn: 'All' },
  { id: 'nutrition', labelFa: 'تغذیه و رژیم', labelEn: 'Nutrition & Diet' },
  { id: 'hydration', labelFa: 'آب، کافئین و فستینگ', labelEn: 'Hydration & Fasting' },
  { id: 'recovery', labelFa: 'خواب و خودمراقبتی', labelEn: 'Sleep & Self-Care' },
]

export default function NutritionCareHero({
  S,
  user,
  today,
  isFa,
  activeCount,
  totalCount,
  activeFilter,
  onFilterChange,
}) {
  const num = (n, digits = 0) => {
    const rounded = digits > 0 ? Number(n.toFixed(digits)) : Math.round(n)
    return isFa ? toPersianDigits(new Intl.NumberFormat('fa-IR', { maximumFractionDigits: digits }).format(rounded)) : String(rounded)
  }

  const metrics = useMemo(() => {
    const dayLogs = S?.calories?.days?.[today] || {}
    const totals = calculateDayTotals(dayLogs)
    const targetKcal = S?.calories?.goals?.targetKcal || 2000
    const kcalPct = Math.min(100, Math.round((totals.kcal / Math.max(1, targetKcal)) * 100))

    const targetProtein = calcDailyProteinTarget(S) || 140
    const proteinLog = getNutritionDayLog(S, today)
    const protein = proteinLog?.protein || 0
    const proteinPct = Math.min(100, Math.round((protein / Math.max(1, targetProtein)) * 100))

    const hyd = hydrationOf(S, today)
    const waterLiters = (hyd.total || 0) / 1000
    const targetLiters = (hyd.target || 2500) / 1000
    const waterPct = Math.min(100, Math.round(((hyd.total || 0) / Math.max(1, hyd.target || 2500)) * 100))

    const cafSettings = resolveCaffeineSettings(S?.caffeine?.settings, S?.goals?.recovery || {})
    const caf = calcCaffeineDaySummary(S?.caffeine, today, new Date(), cafSettings)
    const cafPct = Math.min(100, Math.round(caf.goalPct || 0))

    const isFastingOn = fastingEnabled(S, user)
    const fastWin = isFastingOn ? fastingWindow(S?.fasting, Date.now()) : null

    const pillarsDone = [
      totals.kcal > 0,
      protein >= targetProtein * 0.5,
      hyd.total >= (hyd.target || 2500) * 0.4,
      !caf.isOverGoal,
    ].filter(Boolean).length

    const score = Math.round(
      (Math.min(100, kcalPct) * 0.3 +
        Math.min(100, proteinPct) * 0.3 +
        Math.min(100, waterPct) * 0.25 +
        (caf.isOverGoal ? 40 : 100) * 0.15)
    )

    return {
      kcal: totals.kcal || 0,
      targetKcal,
      kcalPct,
      protein,
      targetProtein,
      proteinPct,
      waterLiters,
      targetLiters,
      waterPct,
      cafMg: caf.totalMg || 0,
      cafGoal: caf.goal || 400,
      cafPct,
      cafOver: caf.isOverGoal,
      isFastingOn,
      fastPhase: fastWin?.phase,
      fastRunning: fastWin?.startMs !== null,
      pillarsDone,
      score,
    }
  }, [S, user, today])

  const insight = useMemo(() => {
    if (metrics.kcal === 0 && metrics.protein === 0 && metrics.waterLiters === 0) {
      return isFa
        ? 'هنوز داده‌ای برای امروز ثبت نشده؛ با ثبت یک وعده یا یک لیوان آب، ریتم تغذیه و خودمراقبتی امروز را شروع کن.'
        : 'No logs yet today — log a meal or glass of water to start tracking your daily nutrition & self-care rhythm.'
    }
    if (metrics.waterPct < 40) {
      return isFa
        ? `هیدراتاسیون امروز روی ${num(metrics.waterPct)}٪ است؛ نوشیدن یک لیوان آب در ساعت آینده تمرکز و متابولیسم را بالا نگه می‌دارد.`
        : `Hydration is at ${metrics.waterPct}% — a glass of water soon will support focus and metabolic pacing.`
    }
    if (metrics.proteinPct < 60) {
      return isFa
        ? `تا الان ${num(metrics.protein)} گرم از ${num(metrics.targetProtein)} گرم پروتئین را دریافت کرده‌ای؛ یک وعده یا شیک پروتئینی ریکاوری عضلانی را تکمیل می‌کند.`
        : `You have logged ${Math.round(metrics.protein)}g of ${Math.round(metrics.targetProtein)}g protein — adding a protein-rich meal will support recovery.`
    }
    if (metrics.cafOver) {
      return isFa
        ? 'مصرف کافئین امروز از سقف پیشنهادی عبور کرده؛ برای محافظت از کیفیت خواب امشب، ادامه روز را بدون کافئین بگذران.'
        : 'Caffeine intake is above your daily cap — switch to decaf or water for the rest of the day to protect sleep quality.'
    }
    return isFa
      ? 'تعادل تغذیه، پروتئین و هیدراتاسیون امروز در مسیر پایداری است؛ ریتم فعلی را تا پایان روز حفظ کن.'
      : 'Your nutrition, protein, and hydration balance is on a steady track today — keep this rhythm going.'
  }, [metrics, isFa])

  const strokeDashoffset = RING_CIRCUMFERENCE - (RING_CIRCUMFERENCE * Math.min(100, metrics.score)) / 100

  const tiles = [
    {
      to: '/calories',
      icon: 'apple',
      tone: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/12',
      label: isFa ? 'کالری' : 'Calories',
      value: num(metrics.kcal),
      sub: isFa ? `از ${num(metrics.targetKcal)}` : `of ${Math.round(metrics.targetKcal)}`,
    },
    {
      to: '/nutrition',
      icon: 'pill',
      tone: 'text-blue-600 dark:text-blue-400 bg-blue-500/12',
      label: isFa ? 'پروتئین' : 'Protein',
      value: `${num(metrics.protein)}g`,
      sub: isFa ? `از ${num(metrics.targetProtein)} گرم` : `of ${Math.round(metrics.targetProtein)}g`,
    },
    {
      to: '/hydration',
      icon: 'drop',
      tone: 'text-sky-600 dark:text-sky-400 bg-sky-500/12',
      label: isFa ? 'آب امروز' : 'Water',
      value: num(metrics.waterLiters, 1),
      sub: isFa ? `از ${num(metrics.targetLiters, 1)} لیتر` : `of ${metrics.targetLiters.toFixed(1)}L`,
    },
    {
      to: metrics.isFastingOn ? '/fasting' : '/caffeine',
      icon: metrics.isFastingOn ? 'timer' : 'coffee',
      tone: metrics.isFastingOn
        ? 'text-violet-600 dark:text-violet-400 bg-violet-500/12'
        : 'text-amber-700 dark:text-amber-400 bg-amber-500/12',
      label: metrics.isFastingOn
        ? (isFa ? 'فستینگ' : 'Fasting')
        : (isFa ? 'کافئین' : 'Caffeine'),
      value: metrics.isFastingOn
        ? (metrics.fastRunning
            ? (metrics.fastPhase === 'eat' ? (isFa ? 'پنجره تغذیه' : 'Eating') : (isFa ? 'در حال ناشتا' : 'Fasting'))
            : (isFa ? 'آماده' : 'Ready'))
        : `${num(metrics.cafMg)}mg`,
      sub: metrics.isFastingOn
        ? (isFa ? 'مدیریت تایمر' : 'Open timer')
        : (isFa ? `سقف ${num(metrics.cafGoal)}` : `cap ${metrics.cafGoal}`),
    },
  ]

  return (
    <section
      className="card emerald relative isolate mb-5 overflow-hidden border border-emerald-500/20 bg-gradient-to-br from-emerald-500/[0.08] via-[var(--surface-1)] to-[var(--surface-1)] p-4 sm:p-5"
      data-tone="emerald"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'نمای کلی تغذیه و خودمراقبتی' : 'Nutrition & Self-Care Overview'}
    >
      {/* Atmospheric corner glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-14 -end-14 h-44 w-44 rounded-full bg-emerald-400/20 blur-3xl dark:bg-emerald-500/15"
      />

      {/* Top status badges */}
      <div className="relative mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-black text-emerald-700 dark:text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {isFa ? 'مرکز زیست‌متابولیک و خودمراقبتی' : 'Metabolic & Self-Care Hub'}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.05] px-2.5 py-1 text-[11px] font-bold text-[var(--label-2)] dark:bg-white/[0.08]">
            {isFa
              ? `${num(activeCount)} از ${num(totalCount)} ماژول فعال`
              : `${activeCount} / ${totalCount} active`}
          </span>
        </div>

        <Link
          to="/nutrition-analytics"
          className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-bold text-[var(--label)] no-underline transition-colors hover:bg-emerald-500/15"
        >
          <Icon name="chart" size={12} />
          <span>{isFa ? 'آنالیز TDEE' : 'TDEE Analytics'}</span>
        </Link>
      </div>

      {/* Hero Headline + Radial Progress */}
      <div className="relative flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1 text-start">
          <p className="m-0 text-xs font-semibold text-[var(--label-2)]">
            {isFa ? 'شاخص هم‌ترازی تغذیه و مراقبت امروز' : 'Today’s Nutrition & Care Alignment'}
          </p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
            <strong className="text-3xl font-black leading-none tracking-tight tabular-nums text-[var(--label)]">
              {num(metrics.score)}٪
            </strong>
            <span className="text-xs font-bold text-[var(--label-2)]">
              {isFa
                ? `${num(metrics.pillarsDone)} از ۴ ستون پایه در مسیر`
                : `${metrics.pillarsDone} of 4 core pillars active`}
            </span>
          </div>
          <p className="m-0 mt-1.5 text-xs leading-relaxed text-[var(--label-2)]">
            {isFa
              ? 'کالری، پروتئین، رژیم، ناشتایی، آب، کافئین، خواب و ابزارهای خودمراقبتی یکجا'
              : 'Calories, protein, diet plan, fasting, hydration, caffeine, sleep & self-care'}
          </p>
        </div>

        {/* Radial Ring */}
        <div className="relative flex h-[74px] w-[74px] shrink-0 items-center justify-center" aria-hidden="true">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 72 72">
            <circle
              cx="36"
              cy="36"
              r={RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              className="text-emerald-500/15"
            />
            <circle
              cx="36"
              cy="36"
              r={RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              className="text-emerald-500 transition-[stroke-dashoffset] duration-500"
            />
          </svg>
          <Icon name="utensils" size={20} className="absolute text-emerald-600 dark:text-emerald-400" />
        </div>
      </div>

      {/* 4 Glanceable Pillar Tiles */}
      <div className="relative mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {tiles.map(tile => (
          <Link
            key={tile.label}
            to={tile.to}
            className="flex min-w-0 flex-col justify-between rounded-2xl bg-[var(--surface-1)]/85 p-2.5 no-underline ring-1 ring-black/[0.05] transition-all hover:ring-emerald-500/35 active:scale-[0.98] dark:bg-white/[0.04] dark:ring-white/[0.08]"
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="truncate text-[11px] font-bold text-[var(--label-2)]">{tile.label}</span>
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${tile.tone}`}>
                <Icon name={tile.icon} size={13} />
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1 tabular-nums">
              <strong className="truncate text-base font-black text-[var(--label)]">{tile.value}</strong>
              <span className="truncate text-[10.5px] font-medium text-[var(--label-3)]">{tile.sub}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Insight Subcard Standard */}
      <div className="relative mt-3 flex items-start gap-2 rounded-2xl bg-black/[0.03] px-3 py-2.5 text-xs leading-relaxed text-[var(--label-2)] dark:bg-white/[0.05]">
        <span className="mt-0.5 shrink-0 text-sm font-black text-emerald-600 dark:text-emerald-400" aria-hidden="true">
          ✦
        </span>
        <p className="m-0 flex-1 text-start">{insight}</p>
      </div>

      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label={isFa ? 'فیلتر بخش‌های تغذیه و خودمراقبتی' : 'Filter nutrition & self-care sections'}
        className="relative mt-3.5 flex flex-wrap gap-1.5"
      >
        {CARE_FILTERS.map(f => {
          const selected = activeFilter === f.id
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onFilterChange(f.id)}
              className={`min-h-9 cursor-pointer rounded-full px-3 py-1.5 text-xs font-extrabold transition-colors ${
                selected
                  ? 'bg-[#0a090a] text-white dark:bg-white dark:text-[#0a090a]'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {isFa ? f.labelFa : f.labelEn}
            </button>
          )
        })}
      </div>
    </section>
  )
}
