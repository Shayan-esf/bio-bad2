import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { FREQUENT_FITNESS_FOODS } from '../../../nutrition/lib/diet/diet-combos.js'

const CATEGORY_LABELS_FA = {
  fitness_protein: 'پروتئین فیتنس',
  bread_grains: 'نان و غلات',
  dairy_breakfast: 'لبنیات و صبحانه',
  fruits_salads: 'میوه و سالاد',
  stews_rice: 'خورش و پلو',
  traditional: 'غذای سنتی',
  fast_food: 'فست‌فود',
}

function getCategoryIcon(category = '') {
  if (category === 'fitness_protein') return 'dumbbell'
  if (category === 'fruits_salads') return 'apple'
  if (category === 'dairy_breakfast') return 'cup'
  if (category === 'fast_food') return 'flame'
  return 'utensils'
}

export default function DietFoodAdder({
  slotLabel,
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
    <section
      className="card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 space-y-3.5"
      data-tone="emerald"
    >
      {/* Clean Uncluttered Header */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
              <Icon name="plus" size={15} />
            </span>
            <h3 className="m-0 truncate text-sm font-black text-[var(--label)]">
              افزودن به {slotLabel}
            </h3>
          </div>
          {totalDatabaseCount > 0 && (
            <span className="shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10.5px] font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
              {toPersianDigits(totalDatabaseCount)} مورد
            </span>
          )}
        </div>

        {/* Full-Width 2-Tab Mode Toggle */}
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[var(--surface-2)] p-1">
          <button
            type="button"
            onClick={() => setAddMode('catalog')}
            className={`min-h-9 cursor-pointer rounded-xl text-xs font-extrabold transition-colors ${
              addMode === 'catalog'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            بانک غذاها
          </button>
          <button
            type="button"
            onClick={() => setAddMode('manual')}
            className={`min-h-9 cursor-pointer rounded-xl text-xs font-extrabold transition-colors ${
              addMode === 'manual'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            ثبت دستی
          </button>
        </div>
      </div>

      {/* Mode A: Food Database Catalog */}
      {addMode === 'catalog' && (
        <div className="space-y-3">
          {/* Clean Emoji-Free Quick-Add Strip */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-extrabold text-[var(--label-2)]">
              افزودن سریع پرمصرف‌ها
            </div>
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
              {FREQUENT_FITNESS_FOODS.map(freqFood => (
                <button
                  key={freqFood.id}
                  type="button"
                  onClick={() => onAddFrequentFood(freqFood)}
                  className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-xs font-bold text-[var(--label)] transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/10"
                >
                  <Icon name="plus" size={12} className="text-emerald-600 dark:text-emerald-400" />
                  <span>{freqFood.nameFa}</span>
                  <span className="text-[10.5px] font-semibold tabular-nums text-[var(--label-2)]">
                    {toPersianDigits(freqFood.defaultGrams)} گرم
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 start-3 -translate-y-1/2 text-[var(--label-3)]">
              <Icon name="magnifier" size={14} />
            </span>
            <input
              type="text"
              placeholder="جست‌وجو در غذاها (مثلاً سینه مرغ، برنج، جو دوسر)..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="min-h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] ps-9 pe-14 text-xs font-bold text-[var(--label)] outline-none focus:border-emerald-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 end-2.5 -translate-y-1/2 cursor-pointer rounded-lg px-2 py-1 text-[11px] font-bold text-[var(--label-2)] hover:text-[var(--label)]"
              >
                پاک
              </button>
            )}
          </div>

          {/* Category Chips + High-Protein Toggle */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 text-xs">
            <button
              type="button"
              onClick={() => {
                const next = !athleteOnly
                setAthleteOnly(next)
                if (next && minProtein === 0) setMinProtein(15)
                if (!next) {
                  setMinProtein(0)
                  setProteinSource('all')
                }
              }}
              className={`inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl border px-2.5 text-[11px] font-extrabold transition-colors ${
                athleteOnly
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              <Icon name="bolt" size={12} />
              <span>پروتئین بالا</span>
            </button>

            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-8 shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-2.5 text-[11px] font-bold transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* High-Protein Sub-Filters (Only when active) */}
          {athleteOnly && (
            <div className="space-y-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                <span className="shrink-0 text-[11px] font-extrabold text-[var(--label-2)]">حداقل پروتئین:</span>
                {[
                  { label: 'همه', val: 0 },
                  { label: '+۱۰ گرم', val: 10 },
                  { label: '+۱۵ گرم', val: 15 },
                  { label: '+۲۰ گرم', val: 20 },
                  { label: '+۲۵ گرم', val: 25 },
                ].map(p => (
                  <button
                    key={p.val}
                    type="button"
                    onClick={() => setMinProtein(p.val)}
                    className={`min-h-7 shrink-0 cursor-pointer rounded-lg px-2 text-[10.5px] font-bold tabular-nums transition-colors ${
                      minProtein === p.val
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[var(--surface-1)] text-[var(--label-2)]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                <span className="shrink-0 text-[11px] font-extrabold text-[var(--label-2)]">منبع:</span>
                {[
                  { id: 'all', label: 'همه' },
                  { id: 'animal', label: 'گوشت و مرغ' },
                  { id: 'seafood', label: 'دریایی' },
                  { id: 'plant_vegan', label: 'گیاهی' },
                  { id: 'dairy', label: 'لبنیات' },
                ].map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setProteinSource(s.id)}
                    className={`min-h-7 shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-2 text-[10.5px] font-bold transition-colors ${
                      proteinSource === s.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[var(--surface-1)] text-[var(--label-2)]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Food Cards List (Redesigned 2x2 Macro Card Layout, No Nested Scroll, Zero Emojis) */}
          {isLoadingFoods && filteredFoods.length === 0 ? (
            <div className="py-6 text-center text-xs font-bold text-[var(--label-2)]">
              در حال دریافت لیست غذاها...
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredFoods.map(food => {
                const catLabel = food.categoryFa || CATEGORY_LABELS_FA[food.category] || 'مادهٔ غذایی'
                return (
                  <div
                    key={food.id}
                    className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/70 p-3.5 space-y-3"
                  >
                    {/* Top Row: Category Icon + Title/Category + Quick 100g Add */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/15 dark:text-emerald-400">
                          <Icon name={getCategoryIcon(food.category)} size={18} />
                        </span>
                        <div className="min-w-0">
                          <strong className="block truncate text-[13.5px] font-black leading-snug text-[var(--label)]">
                            {food.nameFa}
                          </strong>
                          <span className="mt-0.5 block truncate text-[11px] font-semibold text-[var(--label-2)]">
                            {catLabel}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onAddCatalogFood(food, 100)}
                        aria-label={`افزودن ۱۰۰ گرم ${food.nameFa}`}
                        className="flex min-h-10 min-w-14 shrink-0 cursor-pointer flex-col items-center justify-center rounded-2xl bg-emerald-500/12 px-2.5 py-1 text-emerald-700 ring-1 ring-emerald-500/20 transition-colors hover:bg-emerald-600 hover:text-white dark:text-emerald-300"
                      >
                        <Icon name="plus" size={14} />
                        <span className="text-[9.5px] font-extrabold tabular-nums">۱۰۰ گرم</span>
                      </button>
                    </div>

                    {/* 2x2 Readable Macro Grid per 100g */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-[var(--surface-1)] px-3 py-2 text-center">
                        <span className="block text-[10px] font-semibold text-[var(--label-2)]">کالری / ۱۰۰ گرم</span>
                        <strong className="mt-0.5 block text-xs font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                          {toPersianDigits(Math.round(Number(food.kcalPer100g) || 0))}
                        </strong>
                      </div>
                      <div className="rounded-xl bg-[var(--surface-1)] px-3 py-2 text-center">
                        <span className="block text-[10px] font-semibold text-[var(--label-2)]">پروتئین / ۱۰۰ گرم</span>
                        <strong className="mt-0.5 block text-xs font-black tabular-nums text-[var(--label)]">
                          {toPersianDigits(Number(food.proteinPer100g) || 0)} گرم
                        </strong>
                      </div>
                      <div className="rounded-xl bg-[var(--surface-1)] px-3 py-2 text-center">
                        <span className="block text-[10px] font-semibold text-[var(--label-2)]">کربوهیدرات / ۱۰۰ گرم</span>
                        <strong className="mt-0.5 block text-xs font-black tabular-nums text-[var(--label)]">
                          {toPersianDigits(Number(food.carbsPer100g) || 0)} گرم
                        </strong>
                      </div>
                      <div className="rounded-xl bg-[var(--surface-1)] px-3 py-2 text-center">
                        <span className="block text-[10px] font-semibold text-[var(--label-2)]">چربی / ۱۰۰ گرم</span>
                        <strong className="mt-0.5 block text-xs font-black tabular-nums text-[var(--label)]">
                          {toPersianDigits(Number(food.fatPer100g) || 0)} گرم
                        </strong>
                      </div>
                    </div>

                    {/* Quick Portion Add Buttons */}
                    <div className="grid grid-cols-4 gap-1.5">
                      {[50, 100, 150, 200].map(grams => (
                        <button
                          key={grams}
                          type="button"
                          onClick={() => onAddCatalogFood(food, grams)}
                          className="min-h-9 cursor-pointer rounded-xl border border-emerald-500/20 bg-[var(--surface-1)] text-[11px] font-extrabold tabular-nums text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white dark:text-emerald-300"
                        >
                          +{toPersianDigits(grams)} گرم
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}

              {filteredFoods.length === 0 && !isLoadingFoods && (
                <div className="rounded-2xl bg-[var(--surface-2)] py-6 text-center text-xs font-semibold text-[var(--label-2)]">
                  غذایی با این مشخصات یافت نشد؛ می‌توانید از تب «ثبت دستی» اضافه کنید.
                </div>
              )}
            </div>
          )}

          {/* Load More Button (Backend Pagination) */}
          {hasMore && (
            <button
              type="button"
              onClick={onLoadMore}
              disabled={isLoadingMore}
              className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-emerald-500/25 bg-[var(--surface-2)] px-4 text-xs font-extrabold text-emerald-700 transition-colors hover:bg-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
            >
              <Icon name="refresh" size={14} className={isLoadingMore ? 'animate-spin' : ''} />
              <span>
                {isLoadingMore
                  ? 'در حال دریافت موارد بیشتر...'
                  : `بارگذاری بیشتر (${toPersianDigits(filteredFoods.length)}${totalDatabaseCount > 0 ? ` از ${toPersianDigits(totalDatabaseCount)}` : ''})`}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Mode B: Manual Entry */}
      {addMode === 'manual' && (
        <form onSubmit={onAddManualItem} className="space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[11px] font-extrabold text-[var(--label-2)]">نام غذا</span>
              <input
                type="text"
                placeholder="مثلاً: فیله مرغ تنوری"
                value={manualItem.name}
                onChange={e => setManualItem(prev => ({ ...prev, name: e.target.value }))}
                className="min-h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)] outline-none focus:border-emerald-500"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-extrabold text-[var(--label-2)]">مقدار یا واحد</span>
              <input
                type="text"
                placeholder="مثلاً: ۲۰۰ گرم / ۲ تکه"
                value={manualItem.amount}
                onChange={e => setManualItem(prev => ({ ...prev, amount: e.target.value }))}
                className="min-h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)] outline-none focus:border-emerald-500"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              ['kcal', 'کالری (kcal)'],
              ['protein', 'پروتئین (گرم)'],
              ['carbs', 'کربوهیدرات (گرم)'],
              ['fat', 'چربی (گرم)'],
            ].map(([key, label]) => (
              <label key={key} className="block rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2">
                <span className="block text-[10.5px] font-bold text-[var(--label-2)]">{label}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={manualItem[key]}
                  onChange={e => setManualItem(prev => ({ ...prev, [key]: e.target.value }))}
                  className="mt-0.5 w-full bg-transparent text-sm font-black tabular-nums text-[var(--label)] outline-none"
                />
              </label>
            ))}
          </div>

          <button
            type="submit"
            className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 text-xs font-black text-white shadow-xs transition-colors hover:bg-emerald-700"
          >
            <Icon name="plus" size={14} />
            <span>افزودن به {slotLabel}</span>
          </button>
        </form>
      )}
    </section>
  )
}
