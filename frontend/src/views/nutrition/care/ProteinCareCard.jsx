import { Link } from 'react-router-dom'
import { CardIcon, CardOpenButton } from '@shared/ui'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  calcDailyProteinTarget,
  getNutritionDayLog,
} from '@domains/nutrition/lib/nutrition/nutrition.js'

export default function ProteinCareCard({ S, todayISO, isFa }) {
  const targetProtein = calcDailyProteinTarget(S) || 160
  const targetCreatine = S?.nutrition?.targets?.creatineTarget || 5
  const dayLog = getNutritionDayLog(S, todayISO)
  const protein = dayLog?.protein || 0
  const creatine = dayLog?.creatine || 0
  const vitaminsCount = (dayLog?.vitamins || []).length
  const suppsCount = (dayLog?.medicalSupplements || []).length
  const pct = Math.min(100, Math.round((protein / Math.max(1, targetProtein)) * 100))
  const fmt = v => (isFa ? toPersianDigits(String(Math.round(v))) : String(Math.round(v)))

  return (
    <section
      className="card blue relative isolate mb-4 overflow-hidden p-4"
      data-tone="blue"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'پروتئین و مکمل‌های ورزشی' : 'Protein & Supplements'}
    >
      <header className="flex items-center justify-between gap-2.5">
        <CardIcon name="pill" tone="blue" size="md" />
        <div className="min-w-0 flex-1 text-start">
          <h3 className="m-0 text-start text-sm font-extrabold text-[var(--label)]">
            {isFa ? 'پروتئین و مکمل‌های ورزشی' : 'Protein & Supplements'}
          </h3>
          <p className="m-0 mt-0.5 truncate text-start text-xs text-[var(--label-2)]">
            {protein > 0
              ? (isFa ? `${fmt(pct)}٪ از هدف پروتئین روزانه` : `${pct}% of daily protein goal`)
              : (isFa ? 'ثبت شیک، وعده پروتئینی، کراتین و ویتامین' : 'Log protein, creatine & daily vitamins')}
          </p>
        </div>
        <CardOpenButton
          as={Link}
          to="/nutrition"
          size="sm"
          label={isFa ? 'ورود و ثبت' : 'Open'}
        />
      </header>

      <div className="my-3 rounded-2xl bg-blue-500/[0.08] p-3">
        <div className="flex items-baseline justify-between gap-2">
          <p className="m-0 flex items-baseline gap-1.5 tabular-nums">
            <strong className="text-2xl font-black leading-none text-[var(--label)]">
              {fmt(protein)}
            </strong>
            <span className="text-xs font-bold text-[var(--label-2)]">
              {isFa ? `از ${fmt(targetProtein)} گرم پروتئین` : `/ ${Math.round(targetProtein)} g protein`}
            </span>
          </p>
          <span className="text-xs font-extrabold tabular-nums text-blue-700 dark:text-blue-300">
            {fmt(pct)}٪
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={isFa ? 'پیشرفت پروتئین روزانه' : 'Daily protein progress'}
          className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10"
        >
          <div
            className="h-full rounded-full bg-blue-600 transition-[width] duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
        <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'کراتین' : 'Creatine'}
          </p>
          <p className="m-0 mt-1 truncate text-xs font-black tabular-nums text-[var(--label)]">
            {fmt(creatine)} / {fmt(targetCreatine)}g
          </p>
        </li>
        <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'ویتامین‌ها' : 'Vitamins'}
          </p>
          <p className="m-0 mt-1 truncate text-xs font-black tabular-nums text-[var(--label)]">
            {fmt(vitaminsCount)} {isFa ? 'مورد' : 'items'}
          </p>
        </li>
        <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'مکمل‌ها' : 'Supplements'}
          </p>
          <p className="m-0 mt-1 truncate text-xs font-black tabular-nums text-[var(--label)]">
            {fmt(suppsCount)} {isFa ? 'مورد' : 'items'}
          </p>
        </li>
      </ul>
    </section>
  )
}
