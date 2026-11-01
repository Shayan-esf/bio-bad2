import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { FREQUENT_FITNESS_FOODS } from '../../../nutrition/lib/diet/diet-combos.js'

export default function DietFoodAdder({
  slotLabel,
  isDatabaseConnected,
  totalDatabaseCount,
  isLoadingFoods,
  addMode,
  setAddMode,
  searchQuery,
  setSearchQuery,
  categories,
  selectedCategory,
  setSelectedCategory,
  athleteOnly,
  setAthleteOnly,
  minProtein,
  setMinProtein,
  proteinSource,
  setProteinSource,
  filteredFoods,
  hasMore,
  isLoadingMore,
  onLoadMore,
  onAddCatalogFood,
  onAddFrequentFood,
  manualItem,
  setManualItem,
  onAddManualItem,
}) {
  return (
    <div className="p-4 rounded-2xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-[var(--label)]">
            افزودن غذا به {slotLabel}:
          </span>
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black border font-mono ${
            isDatabaseConnected
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isDatabaseConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            {totalDatabaseCount > 0 ? `${toPersianDigits(totalDatabaseCount)} غذا` : 'پایگاه جامع'}
          </span>
          {isLoadingFoods && (
            <span className="text-[10px] text-[var(--label-3)] animate-pulse">در حال جستجو...</span>
          )}
        </div>
        <div className="flex rounded-xl bg-[var(--surface-2)] p-0.5">
          <button
            type="button"
            onClick={() => setAddMode('catalog')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              addMode === 'catalog'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            بانک غذاهای آماده
          </button>
          <button
            type="button"
            onClick={() => setAddMode('manual')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              addMode === 'manual'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            ثبت دستی دلخواه
          </button>
        </div>
      </div>

      {/* Mode A: Food Database Catalog */}
      {addMode === 'catalog' && (
        <div className="space-y-3">
          {/* Quick Frequent Fitness Food Chips (1-Tap Add) */}
          <div className="space-y-1.5 pb-2 border-b border-black/5 dark:border-white/5">
            <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)]">
              <span className="flex items-center gap-1 text-[var(--label)]">
                <span className="text-amber-500">⚡</span>
                <span>اقلام پرمصرف ورزشی (افزودن سریع با ۱ لمس):</span>
              </span>
              <span className="text-[10px] text-[var(--label-3)]">مقدار استاندارد</span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 no-scrollbar">
              {FREQUENT_FITNESS_FOODS.map(freqFood => (
                <button
                  key={freqFood.id}
                  type="button"
                  onClick={() => onAddFrequentFood(freqFood)}
                  className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-emerald-500/15 hover:border-emerald-500/30 border border-black/5 dark:border-white/5 transition-all text-right shrink-0 flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95 group"
                  title={`افزودن ${freqFood.nameFa} (${freqFood.defaultGrams} گرم)`}
                >
                  <span className="text-base group-hover:scale-110 transition-transform">{freqFood.icon}</span>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-[var(--label)] group-hover:text-emerald-700 dark:group-hover:text-emerald-300">
                      {freqFood.nameFa}
                    </span>
                    <span className="text-[9.5px] font-mono text-[var(--label-3)]">
                      +{toPersianDigits(freqFood.defaultGrams)}g
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              placeholder="جستجو در بین غذاهای ورزشی و ایرانی (مثلاً سینه مرغ، برنج، جو دوسر...)"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full p-2.5 pr-8 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10"
            />
            <span className="absolute right-2.5 top-3 text-[var(--label-3)]">
              <Icon name="magnifyingGlass" style={{ fontSize: 13 }} />
            </span>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute left-2.5 top-2.5 text-xs text-[var(--label-3)]"
              >
                پاک کردن
              </button>
            )}
          </div>

          {/* Category Chips */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-2.5 py-1 rounded-lg whitespace-nowrap font-bold transition-colors cursor-pointer shrink-0 ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Athletic Sports Food Toolbar */}
          <div className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  const next = !athleteOnly
                  setAthleteOnly(next)
                  if (next && minProtein === 0) setMinProtein(15)
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95 ${
                  athleteOnly
                    ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                    : 'bg-[var(--surface-2)] text-[var(--label)] border border-emerald-500/30'
                }`}
              >
                <span>⚡</span>
                <span>فیلتر غذاهای ورزشی (High-Protein)</span>
              </button>

              {athleteOnly && (
                <button
                  type="button"
                  onClick={() => {
                    setAthleteOnly(false)
                    setMinProtein(0)
                    setProteinSource('all')
                  }}
                  className="text-[11px] text-[var(--label-3)] hover:text-rose-500 underline cursor-pointer"
                >
                  بازنشانی فیلتر ورزشی
                </button>
              )}
            </div>

            {athleteOnly && (
              <div className="space-y-1.5 pt-1 text-[10.5px]">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <span className="font-bold text-[var(--label-2)] shrink-0">حداقل پروتئین:</span>
                  {[
                    { label: 'همه', val: 0 },
                    { label: '+۱۰g', val: 10 },
                    { label: '+۱۵g', val: 15 },
                    { label: '+۲۰g', val: 20 },
                    { label: '+۲۵g', val: 25 },
                  ].map(p => (
                    <button
                      key={p.val}
                      type="button"
                      onClick={() => setMinProtein(p.val)}
                      className={`px-2 py-0.5 rounded-md font-bold font-mono transition-all cursor-pointer ${
                        minProtein === p.val
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <span className="font-bold text-[var(--label-2)] shrink-0">منبع پروتئین:</span>
                  {[
                    { id: 'all', label: 'همه 🍽️' },
                    { id: 'animal', label: 'گوشت و مرغ 🥩' },
                    { id: 'seafood', label: 'دریایی 🐟' },
                    { id: 'plant_vegan', label: 'گیاهی 🥗' },
                    { id: 'dairy', label: 'لبنیات 🧀' },
                  ].map(s => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setProteinSource(s.id)}
                      className={`px-2 py-0.5 rounded-md font-bold transition-all cursor-pointer whitespace-nowrap ${
                        proteinSource === s.id
                          ? 'bg-teal-600 text-white'
                          : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Food Items Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
            {filteredFoods.map(food => (
              <div
                key={food.id}
                className="p-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2 transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xl flex-none">{food.icon || '🍽️'}</span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-bold text-xs text-[var(--label)] truncate">{food.nameFa}</span>
                      {(food.isHighProtein || (food.proteinPer100g >= 12) || ((food.percentEnergy || 0) >= 0.25)) && (
                        <span className="px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-[9px] font-black shrink-0">
                          ⚡ {toPersianDigits(food.proteinPer100g)}g
                        </span>
                      )}
                      {food.proteinSource && food.proteinSource !== 'other' && (
                        <span className="text-[10px]">
                          {food.proteinSource === 'animal' ? '🥩' :
                           food.proteinSource === 'seafood' ? '🐟' :
                           food.proteinSource === 'plant_vegan' ? '🥗' : '🧀'}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[var(--label-3)] font-mono">
                      ۱۰۰گ: {toPersianDigits(food.kcalPer100g)} kcal | P: {toPersianDigits(food.proteinPer100g)}g
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 flex-wrap justify-end">
                  {[50, 100, 150, 200].map(grams => (
                    <button
                      key={grams}
                      type="button"
                      onClick={() => onAddCatalogFood(food, grams)}
                      className="px-1.5 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600 text-emerald-700 dark:text-emerald-300 hover:text-white font-bold text-[10.5px] font-mono transition-colors cursor-pointer active:scale-95"
                      title={`افزودن ${grams} گرم`}
                    >
                      +{toPersianDigits(grams)}g
                    </button>
                  ))}
                </div>
              </div>
            ))}

            {filteredFoods.length === 0 && !isLoadingFoods && (
              <div className="text-center py-6 text-xs text-[var(--label-3)] bg-[var(--surface-2)] rounded-xl col-span-full">
                غذایی با این مشخصات یافت نشد. می‌توانید با دکمه بالا «ثبت دستی دلخواه» اضافه کنید.
              </div>
            )}
          </div>

          {/* Load More Button for Complete Database Access */}
          {hasMore && (
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={onLoadMore}
                disabled={isLoadingMore}
                className="px-4 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-xs flex items-center gap-2 border border-black/5 dark:border-white/5 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
              >
                {isLoadingMore ? (
                  <span className="animate-pulse">در حال دریافت موارد بیشتر از دیتابیس...</span>
                ) : (
                  <>
                    <Icon name="arrowDown" style={{ fontSize: 12 }} />
                    <span>بارگذاری بیشتر (+۸۰ غذا)</span>
                    <span className="text-[10px] text-[var(--label-3)] font-mono">
                      (نمایش {toPersianDigits(filteredFoods.length)}{totalDatabaseCount > 0 ? ` از ${toPersianDigits(totalDatabaseCount)}` : ''})
                    </span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Mode B: Manual Entry */}
      {addMode === 'manual' && (
        <form onSubmit={onAddManualItem} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">نام غذا:</label>
              <input
                type="text"
                placeholder="مثلاً: فیله مرغ تنوری با آویشن"
                value={manualItem.name}
                onChange={e => setManualItem(prev => ({ ...prev, name: e.target.value }))}
                className="w-full p-2 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">مقدار یا واحد:</label>
              <input
                type="text"
                placeholder="مثلاً: ۲۰۰ گرم / ۲ تکه"
                value={manualItem.amount}
                onChange={e => setManualItem(prev => ({ ...prev, amount: e.target.value }))}
                className="w-full p-2 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="block text-[10px] text-[var(--label-2)] mb-1">کالری (kcal):</label>
              <input
                type="number"
                value={manualItem.kcal}
                onChange={e => setManualItem(prev => ({ ...prev, kcal: e.target.value }))}
                className="w-full p-2 text-center text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[var(--label-2)] mb-1">پروتئین (g):</label>
              <input
                type="number"
                value={manualItem.protein}
                onChange={e => setManualItem(prev => ({ ...prev, protein: e.target.value }))}
                className="w-full p-2 text-center text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[var(--label-2)] mb-1">کربوهیدرات (g):</label>
              <input
                type="number"
                value={manualItem.carbs}
                onChange={e => setManualItem(prev => ({ ...prev, carbs: e.target.value }))}
                className="w-full p-2 text-center text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[var(--label-2)] mb-1">چربی (g):</label>
              <input
                type="number"
                value={manualItem.fat}
                onChange={e => setManualItem(prev => ({ ...prev, fat: e.target.value }))}
                className="w-full p-2 text-center text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-colors"
          >
            <Icon name="plus" style={{ fontSize: 13 }} />
            <span>افزودن این غذا به {slotLabel}</span>
          </button>
        </form>
      )}
    </div>
  )
}
