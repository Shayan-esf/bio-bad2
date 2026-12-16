import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import Icon from '@shared/ui/Icon.jsx'

const MACROS = [
  { key: 'protein', label: 'پروتئین', color: 'text-sky-300', dot: 'bg-sky-500' },
  { key: 'carbs', label: 'کربوهیدرات', color: 'text-amber-300', dot: 'bg-amber-500' },
  { key: 'fat', label: 'چربی', color: 'text-teal-300', dot: 'bg-teal-500' },
]

const DETAILS = [
  { key: 'fiber', label: 'فیبر', unit: 'گرم' },
  { key: 'sugar', label: 'قند', unit: 'گرم' },
  { key: 'sodium', label: 'سدیم', unit: 'میلی‌گرم' },
  { key: 'cholesterol', label: 'کلسترول', unit: 'میلی‌گرم' },
]

// Standard thresholds per serving (FDA %DV labelling: <=5% low, >=20% high; WHO free sugar <25 g/day).
// `higherIsBetter` flips the scale for fiber. Each rule lists [maxValue, level] ascending.
const LEVELS = {
  good: { label: 'مناسب', tile: 'border-emerald-500/25 bg-gradient-to-br from-emerald-500/20 via-emerald-400/10 to-transparent', text: 'text-emerald-700 dark:text-emerald-300' },
  fair: { label: 'متوسط', tile: 'border-amber-500/30 bg-gradient-to-br from-amber-400/25 via-amber-300/10 to-transparent', text: 'text-amber-700 dark:text-amber-300' },
  warn: { label: 'زیاد', tile: 'border-orange-500/30 bg-gradient-to-br from-orange-500/25 via-orange-400/10 to-transparent', text: 'text-orange-700 dark:text-orange-300' },
  bad: { label: 'خیلی زیاد', tile: 'border-red-500/30 bg-gradient-to-br from-red-500/25 via-red-400/10 to-transparent', text: 'text-red-700 dark:text-red-300' },
  low: { label: 'کم', tile: 'border-orange-500/30 bg-gradient-to-br from-orange-500/20 via-orange-400/10 to-transparent', text: 'text-orange-700 dark:text-orange-300' },
  none: { label: 'ثبت نشده', tile: 'border-black/[0.05] bg-[var(--surface-2)] dark:border-white/[0.08]', text: 'text-[var(--label-3)]' },
}

function nutrientLevel(key, v) {
  if (v == null) return 'none'
  if (key === 'fiber') return v >= 5 ? 'good' : v >= 2.5 ? 'fair' : 'low'
  if (key === 'sugar') return v <= 5 ? 'good' : v <= 12 ? 'fair' : v <= 22 ? 'warn' : 'bad'
  if (key === 'sodium') return v <= 140 ? 'good' : v <= 360 ? 'fair' : v <= 460 ? 'warn' : 'bad'
  if (key === 'cholesterol') return v <= 20 ? 'good' : v <= 60 ? 'fair' : v <= 100 ? 'warn' : 'bad'
  return 'none'
}

function MacroRing({ nutrients }) {
  const total = MACROS.reduce((sum, { key }) => sum + nutrients[key], 0)
  if (!total || MACROS.some(({ key }) => nutrients[key] == null)) return null

  return (
    <figure className="relative m-0 grid size-[clamp(5.25rem,26vw,7rem)] shrink-0 place-items-center">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        {MACROS.map(({ key, color }, index) => {
          const preceding = MACROS.slice(0, index).reduce((sum, m) => sum + nutrients[m.key], 0)
          const share = 100 * nutrients[key] / total
          return (
            <circle
              key={key}
              cx="50" cy="50" r="43" fill="none" stroke="currentColor" strokeWidth="10"
              className={color}
              pathLength="100"
              strokeDasharray={share + ' 100'}
              strokeDashoffset={-100 * preceding / total}
            />
          )
        })}
      </svg>
      <figcaption className="text-center text-xs font-bold leading-5 text-blue-100">
        نسبت<br />وزنی<span className="sr-only"> سه درشت‌مغذی</span>
      </figcaption>
    </figure>
  )
}

export default function PortionSheetNutritionGrid({ nutrients, children }) {
  return (
    <section aria-label="ارزش غذایی این سهم" className="space-y-3">
      {/* Primary Calories & Macros Card */}
      <div className="rounded-[26px] bg-linear-to-bl from-blue-800 via-blue-950 to-slate-900 p-4 text-white shadow-lg shadow-blue-950/15 ring-1 ring-inset ring-white/10">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3" aria-live="polite" aria-atomic="true">
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-full bg-orange-300/15 text-orange-300">
              <Icon name="flame" size={24} />
            </span>
            <strong className="text-3xl font-black">{toFaNum(nutrients.kcal ?? '—')}</strong>
            <span className="text-sm font-bold">کالری</span>
          </div>
          <span className="flex items-center gap-1.5 text-sm font-bold text-blue-100">
            <Icon name="scale" size={18} />
            {toFaNum(nutrients.grams)} گرم
          </span>
        </div>
        <div className="mt-3 flex items-center gap-4 sm:gap-8">
          <dl className="m-0 min-w-0 flex-1 space-y-3">
            {MACROS.map(({ key, label, color }) => (
              <div key={key} className="flex flex-wrap items-center justify-between gap-x-1">
                <dt className="flex items-center gap-1.5 text-xs font-bold">
                  <span className={'size-2.5 rounded-full bg-current ' + color} aria-hidden />
                  {label}
                </dt>
                <dd className="m-0 text-base font-black">
                  {nutrients[key] == null ? '—' : <>{toFaNum(nutrients[key])} <span className="text-xs font-medium text-blue-100">گرم</span></>}
                </dd>
              </div>
            ))}
          </dl>
          <MacroRing nutrients={nutrients} />
        </div>
      </div>

      {/* Always-visible compact row of key secondary nutrients */}
      <dl className="m-0 grid grid-cols-4 gap-2">
        {DETAILS.map(({ key, label, unit }) => {
          const val = nutrients[key]
          const level = LEVELS[nutrientLevel(key, val)]
          return (
            <div
              key={key}
              className={'rounded-2xl border px-2 py-2.5 text-center min-w-0 ' + level.tile}
            >
              <dt className="truncate text-[10.5px] font-bold text-[var(--label-2)]">{label}</dt>
              <dd className="m-0 mt-1 font-mono text-[13px] font-black text-[var(--label)]">
                {val == null ? (
                  <span className="font-sans text-[11px] font-bold text-[var(--label-3)]">—</span>
                ) : (
                  toFaNum(val)
                )}
              </dd>
              <div className="mt-0.5 text-[9.5px] font-bold text-[var(--label-3)]">
                {val == null ? 'ثبت نشده' : unit}
              </div>
              {val != null && (
                <div className={'mt-1 text-[10px] font-black ' + level.text}>{level.label}</div>
              )}
            </div>
          )
        })}
      </dl>

      {/* Expandable More Details (GI/GL + 12 micronutrients) */}
      <details className="group !mt-5 overflow-hidden rounded-2xl border border-black/[0.06] bg-[var(--surface-2)]/55 dark:border-white/[0.08]">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-3.5 pt-3 pb-2.5 text-xs font-black text-[var(--label)] transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03] [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-500/12 text-blue-600 dark:text-blue-400">
              <Icon name="chart" size={15} />
            </span>
            <span>جزئیات بیشتر</span>
            <span className="text-[10.5px] font-semibold text-[var(--label-3)]">
              (شاخص گلایسمی و ریزمغذی‌ها)
            </span>
          </span>
          <Icon
            name="chevronDown"
            size={16}
            className="text-[var(--label-2)] transition-transform duration-200 group-open:rotate-180"
          />
        </summary>

        <div className="space-y-4 border-t border-black/[0.05] px-3.5 pt-3.5 pb-4 dark:border-white/[0.07]">
          {children}
        </div>
      </details>
    </section>
  )
}
