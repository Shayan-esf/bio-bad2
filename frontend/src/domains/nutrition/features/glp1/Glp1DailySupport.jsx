import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits as fa } from '@shared/lib/i18n/format.js'
import { QUICK_WATER_SIZES } from '../../lib/hydration/hydration-model.js'

const waterSizes = QUICK_WATER_SIZES.slice(0, 2)
const proteinQuickSizes = [
  { id: 'glp1_protein_20', grams: 20, label: 'پروتئین سریع (۲۰ گرم)' },
  { id: 'glp1_protein_30', grams: 30, label: 'پروتئین سریع (۳۰ گرم)' },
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

function SupportCard({ id, title, subtitle, syncLabel, icon, tone, metric, target, unit, progressLabel, status, children }) {
  const theme = themes[tone]
  const progress = target > 0 ? Math.min(metric, target) : 0

  return (
    <section aria-labelledby={id} className="card flex min-w-0 flex-col p-4 text-(--label) sm:p-5">
      <header className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${theme.icon}`}><Icon name={icon} size={19} /></span>
          <div className="min-w-0">
            <h2 id={id} className="m-0 truncate text-sm font-extrabold">{title}</h2>
            {subtitle && <p className="m-0 mt-0.5 truncate text-[11px] text-(--label-2)">{subtitle}</p>}
          </div>
        </div>
        {syncLabel && (
          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${theme.badge}`}>
            {syncLabel}
          </span>
        )}
      </header>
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
  const { total, target, electrolytes, isMet, deficitMl } = hydration
  const status = isMet ? 'هدف امروز تکمیل شد' : total === 0 ? 'هنوز آبی ثبت نشده' : `${fa(deficitMl)} میلی‌لیتر تا هدف`

  return (
    <SupportCard
      id="glp1-water-title"
      title="آب امروز"
      subtitle="مصرف مایعات و پیشگیری از کم‌آبی"
      syncLabel="همگام با آب‌رسانی"
      icon="drop"
      tone="water"
      metric={total}
      target={target}
      unit="میلی‌لیتر"
      progressLabel="آب مصرفی امروز"
      status={status}
    >
      <div className="mt-auto grid grid-cols-2 gap-2">
        {waterSizes.map(({ id, ml }) => (
          <button key={id} type="button" onClick={() => onAddWater(ml, id)} aria-label={`ثبت ${fa(ml)} میلی‌لیتر آب`}
            className={`inline-flex min-h-11 items-center justify-center gap-1 rounded-xl bg-blue-100 px-2 py-2 text-xs font-bold text-blue-900 hover:bg-blue-200 dark:bg-blue-950 dark:text-blue-100 dark:hover:bg-blue-900 ${focus}`}>
            <Icon name="plus" size={14} className="shrink-0" /> {fa(ml)} میلی‌لیتر
          </button>
        ))}
      </div>
      <Link to="/hydration" className={`mt-2 flex min-h-11 items-center justify-between gap-2 rounded-lg text-xs font-bold text-blue-800 hover:underline dark:text-blue-200 ${focus}`}>
        <span>آب و الکترولیت{electrolytes.length > 0 && <span className={`block font-medium ${secondaryText}`}>{fa(electrolytes.length)} ثبت الکترولیت</span>}</span>
        <Icon name="chevronLeft" size={15} className="shrink-0" />
      </Link>
    </SupportCard>
  )
}

function ProteinCard({ todayProtein, proteinTarget, proteinSources, onAddProtein }) {
  const status = todayProtein === 0 ? 'هنوز پروتئینی ثبت نشده'
    : proteinTarget > 0 ? (todayProtein >= proteinTarget ? 'هدف امروز تکمیل شد' : `${fa(Math.round(proteinTarget - todayProtein))} گرم تا هدف`)
      : 'هدف روزانه تنظیم نشده'

  return (
    <SupportCard
      id="glp1-protein-title"
      title="پروتئین امروز"
      subtitle="محافظت از توده عضلانی در طول دوره"
      syncLabel="همگام با تغذیه"
      icon="utensils"
      tone="protein"
      metric={todayProtein}
      target={proteinTarget}
      unit="گرم"
      progressLabel="پروتئین ثبت‌شده امروز"
      status={status}
    >
      {onAddProtein && (
        <div className="mb-2 grid grid-cols-2 gap-2">
          {proteinQuickSizes.map(({ id, grams, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => onAddProtein(grams, label)}
              aria-label={`ثبت ${fa(grams)} گرم پروتئین`}
              className={`inline-flex min-h-11 items-center justify-center gap-1 rounded-xl bg-blue-100 px-2 py-2 text-xs font-bold text-blue-900 hover:bg-blue-200 dark:bg-blue-950 dark:text-blue-100 dark:hover:bg-blue-900 ${focus}`}
            >
              <Icon name="plus" size={14} className="shrink-0" /> {fa(grams)} گرم
            </button>
          ))}
        </div>
      )}
      <ul className="mt-auto divide-y divide-(--sep)">
        {[
          { path: '/calories', label: 'وعده‌های غذایی', amount: proteinSources.food },
          { path: '/nutrition?tab=log', label: 'روتین تغذیه و مکمل', amount: proteinSources.supplements },
        ].map(({ path, label, amount }) => (
          <li key={path}>
            <Link to={path} className={`flex min-h-11 items-center gap-2 rounded-lg py-2 text-xs hover:bg-(--surface-2) ${focus}`}>
              <span className="min-w-0 flex-1 font-bold">{label}</span>
              <span className={`shrink-0 tabular-nums ${secondaryText}`}>{fa(Math.round(amount))} گرم</span>
              <Icon name="chevronLeft" size={14} className={`shrink-0 ${secondaryText}`} />
            </Link>
          </li>
        ))}
        {proteinSources.legacy > 0 && (
          <li className={`flex flex-wrap justify-between gap-x-2 pt-2 text-xs ${secondaryText}`}>
            <span>ثبت‌های قبلی همیار</span><span>{fa(Math.round(proteinSources.legacy))} گرم</span>
          </li>
        )}
      </ul>
    </SupportCard>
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
