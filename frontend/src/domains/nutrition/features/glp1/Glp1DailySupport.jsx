import { useState } from 'react'
import { Link } from 'react-router-dom'
import CardHeader from '@shared/ui/CardHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { QUICK_WATER_SIZES, HYDRATION_BEVERAGES } from '../../lib/hydration/hydration-model.js'

const HYDRATION_ART = new Set(['glass', 'bottle_sm', 'shaker', 'bottle_lg', 'electrolyte_drink', 'tea'])

function HydrationArtThumb({ id, fallbackIcon = 'drop', size = 28 }) {
  if (HYDRATION_ART.has(id)) {
    return (
      <img
        src={`${import.meta.env.BASE_URL}img/hydration-icons/${id}.webp`}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="block object-contain"
        loading="lazy"
      />
    )
  }
  return <IllustratedIcon name={fallbackIcon} size={Math.max(18, size - 4)} className="block" />
}

const waterSizes = QUICK_WATER_SIZES.slice(0, 2)
const proteinQuickSizes = [
  { id: 'glp1_protein_10', grams: 10, label: 'پروتئین سریع (۱۰ گرم)' },
  { id: 'glp1_protein_20', grams: 20, label: 'پروتئین سریع (۲۰ گرم)' },
  { id: 'glp1_protein_30', grams: 30, label: 'پروتئین سریع (۳۰ گرم)' },
  { id: 'glp1_protein_40', grams: 40, label: 'پروتئین سریع (۴۰ گرم)' },
]
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-300'
const secondaryText = 'text-slate-700 dark:text-slate-300'
const themes = {
  water: {
    icon: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200',
    fill: 'bg-linear-to-l from-blue-600 to-sky-600 dark:from-blue-300 dark:to-sky-300',
    badge: 'bg-blue-500/10 text-blue-800 dark:text-blue-200',
  },
  protein: {
    icon: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200',
    fill: 'bg-linear-to-l from-blue-700 to-indigo-600 dark:from-blue-300 dark:to-indigo-300',
    badge: 'bg-blue-500/10 text-blue-800 dark:text-blue-200',
  },
}

function SupportCard({ id, title, syncLabel, icon, tone, metric, target, unit, progressLabel, status, children }) {
  const theme = themes[tone]
  const progress = target > 0 ? Math.min(metric, target) : 0

  return (
    <section aria-labelledby={id} className="card flex min-w-0 flex-col p-4 text-(--label) sm:p-5">
      <CardHeader
        title={<span id={id}>{title}</span>}
        icon={icon}
        tone="blue"
        size="sm"
        className="!mb-0"
        actions={syncLabel ? (
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${theme.badge}`}>
            {syncLabel}
          </span>
        ) : null}
      />
      <div className="my-4" aria-live="polite">
        <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
          <strong className="text-3xl font-black leading-none tabular-nums">{fa(metric)}</strong>
          <span className={`text-xs font-medium ${secondaryText}`}>{target > 0 ? `از ${fa(target)} ${unit}` : unit}</span>
        </p>
        {target > 0 && (
          <div
            role="progressbar"
            aria-label={progressLabel}
            aria-valuenow={progress}
            aria-valuemax={target}
            aria-valuetext={`${fa(metric)} از ${fa(target)} ${unit}`}
            className="mt-3 h-2 overflow-hidden rounded-full bg-(--label)/12"
          >
            <div className={`h-full rounded-full motion-safe:transition-[width] ${theme.fill}`} style={{ width: `${100 * progress / target}%` }} />
          </div>
        )}
        {status && <p className={`mt-2 text-xs leading-relaxed ${secondaryText}`}>{status}</p>}
      </div>
      {children}
    </section>
  )
}

function WaterCard({ hydration, onAddWater }) {
  const [selectedBevId, setSelectedBevId] = useState('water')
  const { total, target, electrolytes, isMet, deficitMl } = hydration
  const activeBev = HYDRATION_BEVERAGES.find(b => b.id === selectedBevId) || HYDRATION_BEVERAGES[0]
  const pct = target > 0 ? Math.min(100, Math.round((total / target) * 100)) : 0
  const progress = target > 0 ? Math.min(total, target) : 0

  const add = (rawAmount, type) => {
    const effectiveMl = Math.round(rawAmount * activeBev.factor)
    const logType = activeBev.id === 'water' ? type : activeBev.id
    onAddWater(effectiveMl, logType)
  }

  return (
    <section aria-labelledby="glp1-water-title" className="card blue flex min-w-0 flex-col p-4 text-(--label) sm:p-5" data-tone="blue">
      <CardHeader
        title={<span id="glp1-water-title">ثبت سریع آب</span>}
        icon="droplets"
        tone="blue"
        size="sm"
        className="!mb-3"
        actions={(
          <Link to="/hydration" className={`inline-flex shrink-0 items-center gap-0.5 text-[11px] font-black text-blue-700 hover:underline dark:text-blue-300 ${focus}`}>
            <span>صفحه آب</span>
            <Icon name="chevronLeft" size={13} className="shrink-0" />
          </Link>
        )}
      />

      {/* Compact Synced Progress Bar */}
      <div className="mb-3 rounded-2xl border border-blue-500/15 bg-blue-500/[0.06] px-3 py-2.5">
        <div className="flex items-baseline justify-between gap-2" aria-live="polite">
          <div className="flex items-baseline gap-1 tabular-nums">
            <strong className="text-xl font-black leading-none text-(--label)">{fa(total)}</strong>
            <span className="text-[11px] font-bold text-(--label-2)">
              {target > 0 ? `/ ${fa(target)} میلی‌لیتر` : 'میلی‌لیتر'}
            </span>
          </div>
          <span
            className={`rounded-full px-2 py-0.5 text-[10.5px] font-black tabular-nums ${
              isMet
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-blue-500/12 text-blue-700 dark:text-blue-300'
            }`}
          >
            {isMet ? 'تکمیل شد ✓' : `${fa(pct)}٪`}
          </span>
        </div>

        {target > 0 && (
          <div
            role="progressbar"
            aria-label="آب مصرفی امروز"
            aria-valuenow={progress}
            aria-valuemax={target}
            aria-valuetext={`${fa(total)} از ${fa(target)} میلی‌لیتر`}
            className="mt-2 h-2 overflow-hidden rounded-full bg-blue-500/15"
          >
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${isMet ? 'bg-emerald-500' : 'bg-blue-600 dark:bg-blue-400'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </div>

      {/* Beverage Type Selector with 3D Illustrated Icons */}
      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
        {HYDRATION_BEVERAGES.map(bev => {
          const active = bev.id === selectedBevId
          return (
            <button
              key={bev.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedBevId(bev.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border px-2.5 py-1.5 text-xs font-bold transition-all active:scale-95 ${
                active
                  ? 'border-sky-600 bg-sky-600 text-white shadow-xs'
                  : 'border-black/5 bg-(--surface-2) text-(--label-2) hover:border-sky-500/35 hover:text-(--label) dark:border-white/5'
              }`}
            >
              <span className={`flex size-6 items-center justify-center rounded-lg ${active ? 'bg-white/95' : 'bg-white/80 dark:bg-white/10'}`}>
                <HydrationArtThumb id={bev.id} fallbackIcon={bev.icon || 'drop'} size={18} />
              </span>
              <span>{bev.labelFa}</span>
            </button>
          )
        })}
      </div>

      {/* Spacious 2×2 Quick-Add Cards with Bespoke 3D Illustrated Icons */}
      <div className="grid grid-cols-2 gap-2.5">
        {QUICK_WATER_SIZES.map(sz => {
          const eff = Math.round(sz.ml * activeBev.factor)
          return (
            <button
              key={sz.id}
              type="button"
              onClick={() => add(sz.ml, sz.id)}
              aria-label={`ثبت ${fa(eff)} میلی‌لیتر آب`}
              className={`flex min-h-[66px] cursor-pointer items-center justify-between gap-2 rounded-2xl border border-black/5 bg-(--surface-2) px-3 py-2 text-start transition-all hover:border-sky-500/40 hover:bg-sky-500/[0.06] active:scale-[0.98] dark:border-white/5 ${focus}`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/95 p-0.5 shadow-xs dark:bg-white/10">
                  <HydrationArtThumb id={sz.id} fallbackIcon="droplets" size={34} />
                </span>
                <div className="min-w-0">
                  <bdi dir="ltr" className="block text-[14px] font-black leading-tight tabular-nums text-(--label)">
                    +{fa(eff)}
                  </bdi>
                  <span className="block truncate text-[11px] font-semibold text-(--label-2)">
                    {sz.labelFa.split(' ')[0]}
                  </span>
                </div>
              </div>
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sky-500/12 text-sky-700 dark:text-sky-300">
                <Icon name="plus" size={13} />
              </span>
            </button>
          )
        })}
      </div>

      {electrolytes.length > 0 && (
        <p className={`mb-0 mt-2.5 text-[11px] font-medium ${secondaryText}`}>
          {fa(electrolytes.length)} ثبت الکترولیت امروز
        </p>
      )}
    </section>
  )
}

function ProteinCard({ todayProtein, proteinTarget, proteinSources, onAddProtein }) {
  const pct = proteinTarget > 0 ? Math.min(100, Math.round((todayProtein / proteinTarget) * 100)) : 0
  const progress = proteinTarget > 0 ? Math.min(todayProtein, proteinTarget) : 0
  const isMet = proteinTarget > 0 && todayProtein >= proteinTarget

  return (
    <section aria-labelledby="glp1-protein-title" className="card blue flex min-w-0 flex-col p-4 text-(--label) sm:p-5" data-tone="blue">
      <CardHeader
        title={<span id="glp1-protein-title">پروتئین امروز</span>}
        icon="proteinFood"
        tone="blue"
        size="sm"
        className="!mb-3"
        actions={(
          <Link to="/nutrition" className={`inline-flex shrink-0 items-center gap-0.5 text-[11px] font-black text-blue-700 hover:underline dark:text-blue-300 ${focus}`}>
            <span>تغذیه</span>
            <Icon name="chevronLeft" size={13} className="shrink-0" />
          </Link>
        )}
      />

      {/* Synced Hero Progress Box */}
      <div className="mb-3 rounded-2xl border border-blue-500/15 bg-blue-500/[0.06] px-3 py-2.5">
        <div className="flex items-baseline justify-between gap-2" aria-live="polite">
          <div className="flex items-baseline gap-1 tabular-nums">
            <strong className="text-xl font-black leading-none text-(--label)">{fa(todayProtein)}</strong>
            <span className="text-[11px] font-bold text-(--label-2)">
              {proteinTarget > 0 ? `/ ${fa(proteinTarget)} گرم` : 'گرم'}
            </span>
          </div>
          <span
            className={`rounded-full px-2 py-0.5 text-[10.5px] font-black tabular-nums ${
              isMet
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'bg-blue-500/12 text-blue-700 dark:text-blue-300'
            }`}
          >
            {isMet ? 'تکمیل شد ✓' : proteinTarget > 0 ? `${fa(pct)}٪` : '–'}
          </span>
        </div>

        {proteinTarget > 0 && (
          <div
            role="progressbar"
            aria-label="پروتئین ثبت‌شده امروز"
            aria-valuenow={progress}
            aria-valuemax={proteinTarget}
            aria-valuetext={`${fa(todayProtein)} از ${fa(proteinTarget)} گرم`}
            className="mt-2 h-2 overflow-hidden rounded-full bg-blue-500/15"
          >
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${isMet ? 'bg-emerald-500' : 'bg-blue-600 dark:bg-blue-400'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </div>

      {/* Quick-Add Protein Cards */}
      {onAddProtein && (
        <div className="mb-3 grid grid-cols-2 gap-2.5">
          {proteinQuickSizes.map(({ id, grams, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => onAddProtein(grams, label)}
              aria-label={`ثبت ${fa(grams)} گرم پروتئین`}
              className={`flex min-h-[62px] cursor-pointer items-center justify-between gap-2 rounded-2xl border border-black/5 bg-(--surface-2) px-3 py-2 text-start transition-all hover:border-blue-500/40 hover:bg-blue-500/[0.06] active:scale-[0.98] dark:border-white/5 ${focus}`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/95 p-0.5 shadow-xs dark:bg-white/10">
                  <IllustratedIcon name="proteinFood" size={26} className="block" />
                </span>
                <div className="min-w-0">
                  <strong className="block text-[14px] font-black leading-tight tabular-nums text-(--label)">
                    +{fa(grams)}
                  </strong>
                  <span className="block truncate text-[11px] font-semibold text-(--label-2)">گرم</span>
                </div>
              </div>
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-blue-500/12 text-blue-700 dark:text-blue-300">
                <Icon name="plus" size={13} />
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Clean Source Breakdown Links */}
      <div className="mt-auto grid grid-cols-1 gap-2">
        {[
          { path: '/calories', label: 'وعده‌های غذایی', amount: proteinSources.food, icon: 'utensils' },
          { path: '/nutrition?tab=log', label: 'روتین تغذیه و مکمل', amount: proteinSources.supplements, icon: 'pill' },
        ].map(({ path, label, amount, icon }) => (
          <Link
            key={path}
            to={path}
            className={`flex min-h-12 items-center justify-between gap-2.5 rounded-2xl border border-black/5 bg-(--surface-2) px-3 py-2 text-xs transition-colors hover:border-blue-500/35 dark:border-white/5 ${focus}`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white/90 shadow-2xs dark:bg-white/10">
                <IllustratedIcon name={icon} size={20} className="block" />
              </span>
              <span className="truncate font-bold text-(--label)">{label}</span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="font-black tabular-nums text-blue-700 dark:text-blue-300">{fa(Math.round(amount))} گرم</span>
              <Icon name="chevronLeft" size={14} className={secondaryText} />
            </div>
          </Link>
        ))}
        {proteinSources.legacy > 0 && (
          <div className={`flex flex-wrap justify-between gap-x-2 px-1 pt-1 text-xs ${secondaryText}`}>
            <span>ثبت‌های قبلی همیار</span><span>{fa(Math.round(proteinSources.legacy))} گرم</span>
          </div>
        )}
      </div>
    </section>
  )
}

export default function Glp1DailySupport({ overview, onAddWater, onAddProtein }) {
  const { hydration, todayProtein, proteinTarget, proteinSources } = overview
  return (
    <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2">
      <WaterCard hydration={hydration} onAddWater={onAddWater} />
      <ProteinCard
        todayProtein={todayProtein}
        proteinTarget={proteinTarget}
        proteinSources={proteinSources}
        onAddProtein={onAddProtein}
      />
    </div>
  )
}
