import { FOOD_UNITS, toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import { checkFoodConflicts } from '@domains/nutrition/features/calories/calorie-cross-sync.js'
import Icon from '@shared/ui/Icon.jsx'

const CATEGORY_ICONS = {
  fruits_salads: '🥗',
  stews_rice: '🍲',
  fitness_protein: '🥩',
  bread_grains: '🌾',
  dairy_breakfast: '🥛',
  traditional: '🥣',
  fast_food: '🍔',
}

function FoodItem3dIcon({ food }) {
  const icon = food.icon || CATEGORY_ICONS[food.category] || '🍽️'
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/15 bg-emerald-500/[0.08] text-lg"
    >
      {icon}
    </span>
  )
}

export default function ManualEntryFoodList({
  filteredFoods,
  favoritesList,
  activeRestrictions = [],
  isLoadingMore,
  handleListScroll,
  handleSelectFood,
  handleToggleFav,
}) {
  return (
    <div
      onScroll={handleListScroll}
      className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain p-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:p-4 sm:pb-[max(1rem,env(safe-area-inset-bottom,0px))]"
    >
      {filteredFoods.length === 0 ? (
        <div className="py-12 text-center text-[var(--label-2)]">
          <Icon name="search" size={28} className="mx-auto mb-2 opacity-40" />
          <p className="text-xs font-bold">غذایی با این عنوان یافت نشد</p>
        </div>
      ) : (
        <ul className="m-0 list-none space-y-2.5 p-0">
          {filteredFoods.map(food => {
            const unitObj =
              (food.units && food.units.find(u => u.id === food.defaultUnit || u.labelFa === food.defaultUnit)) ||
              FOOD_UNITS[food.defaultUnit] ||
              FOOD_UNITS.grams
            const defGrams = Math.round((food.defaultAmount || 100) * (unitObj.gramEquivalent || 1))
            const isFav = favoritesList.some(f => f.id === food.id || (food.rawId && f.rawId === food.rawId))

            const subtitleParts = [
              food.categoryFa,
              `${toFaNum(food.defaultAmount || 100)} ${unitObj.labelFa} (${toFaNum(defGrams)} گرم)`,
            ].filter(Boolean)
            const conflicts = checkFoodConflicts(food, activeRestrictions)

            return (
              <li
                key={food.id}
                onClick={() => handleSelectFood(food)}
                className={`group cursor-pointer space-y-2.5 rounded-2xl border p-3 shadow-2xs transition-all ${
                  conflicts.length > 0
                    ? 'border-amber-500/40 bg-amber-500/[0.05] hover:border-amber-500/70'
                    : 'border-[var(--sep)] bg-[var(--surface-2)]/70 hover:border-emerald-500/40 hover:bg-[var(--surface-2)]'
                }`}
              >
                {conflicts.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1 text-[10px] font-black text-amber-700 dark:text-amber-300">
                    <span>⚠️ ناسازگار با:</span>
                    {conflicts.map(c => (
                      <span key={c.restrictionId} className="rounded-md bg-amber-500/15 px-1.5 py-0.5">
                        {c.label}
                      </span>
                    ))}
                  </div>
                )}
                {/* Top Row: Icon + Title/Subtitle + Favorite + Add Button */}
                <div className="flex items-center gap-2.5">
                  <FoodItem3dIcon food={food} />

                  <div className="min-w-0 flex-1">
                    <p className="m-0 break-words text-[13.5px] font-black leading-snug text-[var(--label)] group-hover:text-emerald-700 dark:group-hover:text-emerald-300">
                      {food.nameFa}
                    </p>
                    <p className="m-0 mt-0.5 truncate text-[11px] font-medium text-[var(--label-2)]">
                      {subtitleParts.join(' · ')}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={e => handleToggleFav(e, food)}
                      className={`grid size-9 cursor-pointer place-items-center rounded-xl transition-colors ${
                        isFav
                          ? 'bg-amber-500/12 text-amber-500'
                          : 'bg-[var(--surface-1)] text-[var(--label-3)] hover:text-amber-500'
                      }`}
                      title={isFav ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
                      aria-label="علاقه‌مندی"
                    >
                      <Icon name={isFav ? 'starFilled' : 'star'} size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        handleSelectFood(food)
                      }}
                      aria-label={`افزودن ${food.nameFa}`}
                      className="grid size-10 cursor-pointer place-items-center rounded-xl bg-emerald-500/12 text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white dark:text-emerald-300"
                    >
                      <Icon name="plus" size={17} />
                    </button>
                  </div>
                </div>

                {/* Bottom 2x2 Macros Grid (same clean pattern as FoodSearchResultCard) */}
                <dl className="m-0 grid grid-cols-2 gap-2">
                  {[
                    ['کالری / ۱۰۰ گرم', food.kcalPer100g, '', true],
                    ['پروتئین / ۱۰۰ گرم', food.proteinPer100g, ' گرم', false],
                    ['کربوهیدرات / ۱۰۰ گرم', food.carbsPer100g, ' گرم', false],
                    ['چربی / ۱۰۰ گرم', food.fatPer100g, ' گرم', false],
                  ].map(([label, value, unit, highlight]) => (
                    <div
                      key={label}
                      className="rounded-xl bg-[var(--surface-1)] px-3 py-2 text-center"
                    >
                      <dt className="text-[10.5px] font-semibold text-[var(--label-2)]">
                        {label}
                      </dt>
                      <dd
                        className={`m-0 mt-0.5 text-xs font-black tabular-nums ${
                          highlight
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-[var(--label)]'
                        }`}
                      >
                        {value == null ? '–' : toPersianDigitsOrFa(value, unit)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </li>
            )
          })}

          {isLoadingMore && (
            <div className="flex items-center justify-center gap-2 py-4 text-xs text-[var(--label-2)]">
              <div className="size-3.5 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-600" />
              <span>بارگذاری غذاهای بیشتر...</span>
            </div>
          )}
        </ul>
      )}
    </div>
  )
}

function toPersianDigitsOrFa(value, unit) {
  return `${toFaNum(value)}${unit}`
}