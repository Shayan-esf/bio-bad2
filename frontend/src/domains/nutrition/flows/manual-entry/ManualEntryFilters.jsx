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
    <div className="px-3 sm:px-4 pb-2 border-b border-black/5 dark:border-white/5">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
        {categories.map(c => {
          const active = activeCategory === c.id
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveCategory(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                active
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5'
              }`}
            >
              {c.labelFa}
            </button>
          )
        })}
      </div>

      {/* Athletic Protein Power Toggle */}
      <div className="mt-2 pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsAthleteMode(!isAthleteMode)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
            isAthleteMode
              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 shadow-2xs'
              : 'bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5 hover:text-[var(--label)]'
          }`}
        >
          <span>⚡</span>
          <span>فیلترهای پروتئین بالا (ورزشکاری)</span>
          <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${isAthleteMode ? 'bg-amber-500 text-white' : 'bg-black/10 dark:bg-white/10'}`}>
            {isAthleteMode ? 'فعال' : 'خاموش'}
          </span>
        </button>
        <span className="text-[10px] text-[var(--label-2)] font-mono">
          {filteredFoods.length} مورد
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