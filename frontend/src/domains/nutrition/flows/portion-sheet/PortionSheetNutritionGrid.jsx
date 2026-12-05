import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import Icon from '@shared/ui/Icon.jsx'

// Each macro is shown on its own. Calories are not a sum of these three (fiber,
// other compounds and data rounding also count), so nothing here draws them as
// slices of one whole.
const MACROS = [
  { key: 'protein', label: 'پروتئین', kcalPerGram: 4, thresholds: [5, 15], higherIsBetter: true },
  { key: 'carbs', label: 'کربوهیدرات', kcalPerGram: 4, thresholds: [5, 20], higherIsBetter: false },
  { key: 'fat', label: 'چربی', kcalPerGram: 9, thresholds: [3, 15], higherIsBetter: false },
]

const DETAILS = [
  { key: 'fiber', label: 'فیبر', unit: 'گرم' },
  { key: 'sugar', label: 'قند', unit: 'گرم' },
  { key: 'sodium', label: 'سدیم', unit: 'میلی‌گرم' },
  { key: 'cholesterol', label: 'کلسترول', unit: 'میلی‌گرم' },
]

export default function PortionSheetNutritionGrid({ nutrients }) {
  const kcal = nutrients.kcal
  const gramsPer100 = Object.fromEntries(MACROS.map(m => [m.key, nutrients.grams > 0 ? (Number(nutrients[m.key]) || 0) * 100 / nutrients.grams : 0]))
  const densityState = (macro, value) => {
    const [lowLimit, highLimit] = macro.thresholds
    const level = value < lowLimit ? 'low' : value < highLimit ? 'medium' : 'high'
    return macro.higherIsBetter ? ({ low: 'high', medium: 'medium', high: 'low' })[level] : level
  }
  const densityStyle = {
    low: { tile: 'bg-emerald-500/[0.09] border-emerald-500/25', dot: 'bg-emerald-500', value: 'text-emerald-700 dark:text-emerald-300' },
    medium: { tile: 'bg-amber-400/[0.13] border-amber-500/30', dot: 'bg-amber-500', value: 'text-amber-700 dark:text-amber-300' },
    high: { tile: 'bg-rose-500/[0.09] border-rose-500/25', dot: 'bg-rose-500', value: 'text-rose-700 dark:text-rose-300' },
    unknown: { tile: 'bg-[var(--surface-2)] border-[var(--sep)]', dot: 'bg-slate-400', value: 'text-[var(--label)]' },
  }

  return (
    <section aria-label="ارزش غذایی این سهم" className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="m-0 text-[13px] font-black text-[var(--label)]">ارزش غذایی این سهم</h3>
        <span className="text-[11px] font-bold text-[var(--label-2)]">
          {toFaNum(Math.round(nutrients.grams || 0))} گرم
        </span>
      </div>

      {/* Total calories: its own figure, straight from the food data */}
      <div className="flex items-center gap-3.5 rounded-3xl border border-emerald-500/20 bg-gradient-to-l from-emerald-500/15 via-emerald-500/[0.07] to-transparent px-4 py-3.5" aria-live="polite">
        <span className="w-12 h-12 shrink-0 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25">
          <Icon name="flame" size={22} />
        </span>
        <div className="leading-none">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black font-mono text-[var(--label)]">
              {kcal != null ? toFaNum(kcal) : '—'}
            </span>
            <span className="text-xs font-bold text-[var(--label-2)]">کالری</span>
          </div>
          <div className="mt-1.5 text-[11px] font-bold text-[var(--label-2)]">انرژی کل این سهم</div>
        </div>
      </div>

      {/* Macros as independent tiles */}
      <div className="grid grid-cols-3 gap-2">
        {MACROS.map(m => {
          const grams = nutrients[m.key]
          const density = grams == null || !(nutrients.grams > 0) ? 'unknown' : densityState(m, gramsPer100[m.key])
          const style = densityStyle[density]
          return (
            <div key={m.key} data-density={density} className={`rounded-2xl border px-2.5 py-3 text-center min-w-0 transition-colors ${style.tile}`}>
              <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-[var(--label-2)]">
                <span className={`w-2 h-2 rounded-full shrink-0 ${style.dot}`} aria-hidden />
                <span className="truncate">{m.label}</span>
              </div>
              <div className={`mt-1.5 text-xl font-black font-mono leading-none ${style.value}`}>
                {grams != null ? toFaNum(grams) : '—'}
              </div>
              <div className="mt-1 text-[10px] font-bold text-[var(--label-2)]">گرم</div>
              {grams != null && (
                <div className="mt-1.5 text-[10px] font-bold text-[var(--label-3)]">
                  ≈ {toFaNum(Math.round(grams * m.kcalPerGram))} کالری
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Secondary nutrients as small tiles */}
      <dl className="m-0 grid grid-cols-4 gap-2">
        {DETAILS.map(d => {
          const value = nutrients[d.key]
          return (
            <div key={d.key} className="rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 px-2 py-2.5 text-center min-w-0">
              <dt className="text-[10.5px] font-bold text-[var(--label-2)] truncate">{d.label}</dt>
              <dd className="m-0 mt-1 text-[13px] font-black font-mono text-[var(--label)]">
                {value != null ? toFaNum(value) : <span className="font-sans text-[10px] font-bold text-[var(--label-3)]">—</span>}
              </dd>
              <div className="text-[9.5px] font-bold text-[var(--label-3)] mt-0.5">
                {value != null ? d.unit : 'ثبت نشده'}
              </div>
            </div>
          )
        })}
      </dl>
    </section>
  )
}
