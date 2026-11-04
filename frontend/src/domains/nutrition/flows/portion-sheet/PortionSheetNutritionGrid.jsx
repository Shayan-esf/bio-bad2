import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'

const CELL_BASE = 'relative overflow-hidden rounded-2xl p-2.5 border backdrop-blur-md text-center shadow-sm flex flex-col justify-between before:content-[""] before:absolute before:inset-x-0 before:top-0 before:h-1/2 before:bg-gradient-to-b before:from-white/40 before:to-transparent before:pointer-events-none dark:before:from-white/10'

const CELLS = [
  { key: 'kcal', label: 'کالری', unit: 'کالری', tone: 'bg-gradient-to-br from-rose-100/80 to-orange-50/50 dark:from-rose-950/60 dark:to-orange-950/25 border-rose-200/70 dark:border-rose-900/40', labelTone: 'text-rose-700/80 dark:text-rose-300/80', valueTone: 'text-rose-600 dark:text-rose-400' },
  { key: 'protein', label: 'پروتئین', unit: 'گرم', tone: 'bg-gradient-to-br from-sky-100/80 to-indigo-50/50 dark:from-sky-950/60 dark:to-indigo-950/25 border-sky-200/70 dark:border-sky-900/40', labelTone: 'text-sky-700/80 dark:text-sky-300/80', valueTone: 'text-blue-600 dark:text-blue-400' },
  { key: 'carbs', label: 'کربوهیدرات', unit: 'گرم', tone: 'bg-gradient-to-br from-amber-100/80 to-yellow-50/50 dark:from-amber-950/60 dark:to-yellow-950/25 border-amber-200/70 dark:border-amber-900/40', labelTone: 'text-amber-700/80 dark:text-amber-300/80', valueTone: 'text-amber-700 dark:text-amber-400' },
  { key: 'fat', label: 'چربی', unit: 'گرم', tone: 'bg-gradient-to-br from-purple-100/80 to-fuchsia-50/50 dark:from-purple-950/60 dark:to-fuchsia-950/25 border-purple-200/70 dark:border-purple-900/40', labelTone: 'text-purple-700/80 dark:text-purple-300/80', valueTone: 'text-purple-600 dark:text-purple-400' },
  { key: 'fiber', label: 'فیبر', unit: 'گرم', tone: 'bg-gradient-to-br from-lime-100/80 to-emerald-50/50 dark:from-lime-950/60 dark:to-emerald-950/25 border-lime-200/70 dark:border-lime-900/40', labelTone: 'text-lime-700/80 dark:text-lime-300/80', valueTone: 'text-emerald-600 dark:text-emerald-400' },
  { key: 'sugar', label: 'قند', unit: 'گرم', tone: 'bg-gradient-to-br from-pink-100/80 to-rose-50/50 dark:from-pink-950/60 dark:to-rose-950/25 border-pink-200/70 dark:border-pink-900/40', labelTone: 'text-pink-700/80 dark:text-pink-300/80', valueTone: 'text-pink-600 dark:text-pink-400' },
  { key: 'sodium', label: 'سدیم', unit: 'میلی‌گرم', tone: 'bg-gradient-to-br from-orange-100/80 to-amber-50/50 dark:from-orange-950/60 dark:to-amber-950/25 border-orange-200/70 dark:border-orange-900/40', labelTone: 'text-orange-700/80 dark:text-orange-300/80', valueTone: 'text-orange-600 dark:text-orange-400' },
  { key: 'cholesterol', label: 'کلسترول', unit: 'میلی‌گرم', tone: 'bg-gradient-to-br from-slate-100/80 to-zinc-50/50 dark:from-slate-800/60 dark:to-zinc-900/40 border-slate-200/70 dark:border-slate-700/50', labelTone: 'text-slate-600/80 dark:text-slate-400/80', valueTone: 'text-slate-700 dark:text-slate-300' },
]

export default function PortionSheetNutritionGrid({ nutrients }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {CELLS.map(c => {
        const value = nutrients[c.key]
        const hasValue = value != null
        return (
          <div key={c.key} className={`${CELL_BASE} ${c.tone}`}>
            <span className={`relative text-[10px] font-bold ${c.labelTone}`}>{c.label}</span>
            <span className={`relative text-xs font-black font-mono mt-0.5 ${c.valueTone}`}>
              {hasValue ? `${toFaNum(value)} ${c.unit}` : '—'}
            </span>
          </div>
        )
      })}
    </div>
  )
}
