import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import Icon from '@shared/ui/Icon.jsx'

export default function ManualEntryFilters({
  categories,
  activeCategory,
  setActiveCategory,
  isAthleteMode,
  setIsAthleteMode,
  filteredFoods,
  minProtein,
  setMinProtein,
  proteinSource,
  setProteinSource,
  isLeanOnly,
  setIsLeanOnly,
  isLowCarbOnly,
  setIsLowCarbOnly,
}) {
  return (
    <div className="border-b border-[var(--sep)] px-3.5 pb-2.5 sm:px-4">
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-1">
        {categories.map(c => {
          const active = activeCategory === c.id
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveCategory(c.id)}
              className={`cursor-pointer whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all active:scale-95 ${
                active
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {c.labelFa}
            </button>
          )
        })}
      </div>

      {/* High-Protein Athletic Filter Toggle */}
      <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--sep)] pt-2">
        <button
          type="button"
          onClick={() => setIsAthleteMode(!isAthleteMode)}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-extrabold transition-all active:scale-95 ${
            isAthleteMode
              ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
              : 'border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-700 hover:bg-emerald-500/12 dark:text-emerald-300'
          }`}
        >
          <Icon name="bolt" size={13} />
          <span>فیلتر پروتئین بالا</span>
          <span
            className={`rounded-full px-1.5 py-0.2 text-[9.5px] font-black ${
              isAthleteMode
                ? 'bg-white/20 text-white'
                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            {isAthleteMode ? 'فعال' : 'خاموش'}
          </span>
        </button>
        <span className="text-[11px] font-bold tabular-nums text-[var(--label-2)]">
          {toFaNum(filteredFoods.length)} مورد
        </span>
      </div>

      {/* Sub-Filters when Athlete Mode Active */}
      {isAthleteMode && (
        <div className="mt-2 p-2 rounded-xl bg-amber-500/5 border border-amber-500/15 space-y-2">
          {/* Row 1: Min Protein Threshold */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[10px]">
            <span className="text-[var(--label-2)] font-bold shrink-0">حداقل پروتئین:</span>
            {[
              { label: 'همه', val: 0 },
              { label: '10g+ 🔥', val: 10 },
              { label: '18g+ ⚡', val: 18 },
              { label: '25g+ 🏆', val: 25 },
              { label: '35g+ 🥩', val: 35 },
            ].map(p => (
              <button
                key={p.val}
                type="button"
                onClick={() => setMinProtein(p.val)}
                className={`px-2 py-0.5 rounded-lg font-bold font-mono transition-all cursor-pointer ${
                  minProtein === p.val
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-[var(--surface)] text-[var(--label-2)] border border-black/5 dark:border-white/5 hover:text-[var(--label)]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Row 2: Protein Source Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[10px]">
            <span className="text-[var(--label-2)] font-bold shrink-0">منبع پروتئین:</span>
            {[
              { id: 'all', label: 'همه منابع 🍽️' },
              { id: 'animal', label: 'مرغ و گوشت 🥩' },
              { id: 'seafood', label: 'دریایی و ماهی 🐟' },
              { id: 'plant_vegan', label: 'گیاهی وگان 🥗' },
              { id: 'dairy', label: 'لبنیات و تخم‌مرغ 🧀' },
            ].map(s => (
              <button
                key={s.id}
                type="button"
                onClick={() => setProteinSource(s.id)}
                className={`px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                  proteinSource === s.id
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'bg-[var(--surface)] text-[var(--label-2)] border border-black/5 dark:border-white/5 hover:text-[var(--label)]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Row 3: Macro Modifiers */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-[10px]">
            <span className="text-[var(--label-2)] font-bold shrink-0">محدودیت ماکرو:</span>
            <button
              type="button"
              onClick={() => setIsLeanOnly(!isLeanOnly)}
              className={`px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                isLeanOnly
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-[var(--surface)] text-[var(--label-2)] border border-black/5 dark:border-white/5'
              }`}
            >
              کم‌چرب (Lean ≤ 5g) 🥩
            </button>
            <button
              type="button"
              onClick={() => setIsLowCarbOnly(!isLowCarbOnly)}
              className={`px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                isLowCarbOnly
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-[var(--surface)] text-[var(--label-2)] border border-black/5 dark:border-white/5'
              }`}
            >
              کم‌کربو (Keto/Cut ≤ 5g) 🥑
            </button>
          </div>
        </div>
      )}
    </div>
  )
}