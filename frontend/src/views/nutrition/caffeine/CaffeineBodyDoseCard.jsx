import { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'

function resolveUserWeightKg(S) {
  const profileW = Number(S?.profile?.weightKg)
  if (Number.isFinite(profileW) && profileW >= 30 && profileW <= 250) return profileW
  const list = Array.isArray(S?.bodyweight) ? S.bodyweight : []
  for (let i = list.length - 1; i >= 0; i--) {
    const val = Number(list[i]?.w ?? list[i]?.weight ?? list[i]?.kg ?? list[i]?.value)
    if (Number.isFinite(val) && val >= 30 && val <= 250) return val
  }
  return 75
}

export default function CaffeineBodyDoseCard({
  S,
  daySummary,
  isFa = true,
}) {
  const num = n => (isFa ? toPersianDigits(String(n)) : String(n))
  const weightKg = useMemo(() => resolveUserWeightKg(S), [S?.profile?.weightKg, S?.bodyweight])

  const mgPerKg = weightKg > 0 ? Math.round((daySummary.totalMg / weightKg) * 10) / 10 : 0
  const ergogenicMin = Math.round(weightKg * 3)
  const personalSafeCap = Math.min(400, Math.round(weightKg * 5.7))
  const doseGaugePct = Math.min(100, Math.round((mgPerKg / 6) * 100))

  return (
    <section
      className="card coffee mb-4 p-4"
      aria-label={isFa ? 'دوز علمی بر اساس وزن بدن' : 'Weight-based caffeine dose'}
    >
      {/* Compact Header */}
      <header className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="target" tone="coffee" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'دوز علمی بر اساس وزن بدن' : 'Weight-Based Dose'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {isFa
                ? `وزن ${num(weightKg)} کیلوگرم · استاندارد ISSN`
                : `${weightKg} kg · ISSN guideline`}
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-[#A77450]/12 px-2.5 py-1 text-[11px] font-black tabular-nums text-[#8A5A38] dark:text-[#DFB494]">
          {num(mgPerKg)} mg/kg
        </span>
      </header>

      {/* Row 1: 3 Compact Personal Metrics */}
      <ul className="m-0 mb-3 grid list-none grid-cols-3 gap-2 p-0 text-center">
        <li className="rounded-xl bg-black/[0.035] px-2 py-2 dark:bg-white/[0.06]">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'دوز امروز' : 'Today'}
          </div>
          <strong className="mt-0.5 block text-xs font-black tabular-nums text-[#A77450]">
            {num(mgPerKg)} mg/kg
          </strong>
        </li>

        <li className="rounded-xl bg-black/[0.035] px-2 py-2 dark:bg-white/[0.06]">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'آستانه ورزشی' : 'Athletic (3x)'}
          </div>
          <strong className="mt-0.5 block text-xs font-black tabular-nums text-(--label)">
            {num(ergogenicMin)} mg
          </strong>
        </li>

        <li className="rounded-xl bg-black/[0.035] px-2 py-2 dark:bg-white/[0.06]">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'سقف ایمن' : 'Safe Cap'}
          </div>
          <strong className="mt-0.5 block text-xs font-black tabular-nums text-(--label)">
            {num(personalSafeCap)} mg
          </strong>
        </li>
      </ul>

      {/* Row 2: Clean Visual Gauge */}
      <div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${doseGaugePct}%`,
              background: mgPerKg > 5.7
                ? 'linear-gradient(90deg, #A77450, #d97706)'
                : 'linear-gradient(90deg, #8A5A38, #C4916B)',
            }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[9.5px] font-semibold text-(--label-3)">
          <span>{isFa ? '۰ آرام' : '0'}</span>
          <span>{isFa ? '۱–۳ تمرکز' : '1–3 Focus'}</span>
          <span>{isFa ? '۳–۵ ورزشی' : '3–5 Peak'}</span>
          <span>{isFa ? '۶+ بالا' : '6+ High'}</span>
        </div>
      </div>
    </section>
  )
}
