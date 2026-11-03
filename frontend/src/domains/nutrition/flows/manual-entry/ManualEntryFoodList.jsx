import { FOOD_UNITS, toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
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
    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-emerald-500/10 via-[var(--surface-2)] to-teal-500/10 dark:from-emerald-950/40 dark:via-white/5 dark:to-teal-950/30 border border-black/5 dark:border-white/10 shrink-0 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
      <span className="text-xl sm:text-2xl select-none drop-shadow-xs">{icon}</span>
    </div>
  )
}

export default function ManualEntryFoodList({
  filteredFoods,
  favoritesList,
  isLoadingMore,
  handleListScroll,
  handleSelectFood,
  handleToggleFav,
}) {
  return (
    <div
      onScroll={handleListScroll}
      className="p-3 sm:p-4 overflow-y-auto flex-1 space-y-2 overscroll-contain"
    >
      {filteredFoods.length === 0 ? (
        <div className="py-12 text-center text-[var(--label-2)]">
          <Icon name="search" size={28} className="mx-auto mb-2 opacity-40" />
          <p className="text-xs font-bold">غذایی با این عنوان یافت نشد</p>
        </div>
      ) : (
        <>
          {filteredFoods.map(food => {
            const unitObj =
              (food.units && food.units.find(u => u.id === food.defaultUnit || u.labelFa === food.defaultUnit)) ||
              FOOD_UNITS[food.defaultUnit] ||
              FOOD_UNITS.grams
            const defGrams = (food.defaultAmount || 100) * (unitObj.gramEquivalent || 1)
            const defKcal = Math.round((food.kcalPer100g || 0) * (defGrams / 100))

            const isFav = favoritesList.some(f => f.id === food.id || (food.rawId && f.rawId === food.rawId))

            return (
              <div
                key={food.id}
                onClick={() => handleSelectFood(food)}
                className="p-2.5 sm:p-3.5 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 hover:border-emerald-500/40 cursor-pointer transition-all flex items-center justify-between group shadow-2xs gap-2"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  {/* 3D Themed Icon Badge */}
                  <FoodItem3dIcon food={food} />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-black text-[var(--label)] group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate">
                        {food.nameFa}
                      </span>
                      {(food.isHighProtein || (food.proteinPer100g >= 12) || ((food.percentEnergy || 0) >= 0.25)) && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-[9.5px] font-black shrink-0">
                          <span>⚡</span>
                          <span>{toFaNum(food.proteinPer100g)}g</span>
                          {(food.percentEnergy || 0) > 0 && (
                            <span className="opacity-80">({toFaNum(Math.round(food.percentEnergy * 100))}٪)</span>
                          )}
                        </span>
                      )}
                      {food.proteinSource && food.proteinSource !== 'other' && (
                        <span className="text-[11px]" title={
                          food.proteinSource === 'animal' ? 'پروتئین حیوانی / گوشت' :
                          food.proteinSource === 'seafood' ? 'پروتئین دریایی / ماهی' :
                          food.proteinSource === 'plant_vegan' ? 'پروتئین گیاهی / وگان' : 'پروتئین لبنیات'
                        }>
                          {food.proteinSource === 'animal' ? '🥩' :
                           food.proteinSource === 'seafood' ? '🐟' :
                           food.proteinSource === 'plant_vegan' ? '🥗' : '🧀'}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[10.5px] sm:text-[11px] text-[var(--label-2)] flex-wrap">
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                        {toFaNum(food.defaultAmount || 100)} {unitObj.labelFa} ({toFaNum(defGrams)} گرم)
                      </span>
                      <span>•</span>
                      <span className="font-mono text-[9.5px] sm:text-[10px] font-bold">
                        P:{toFaNum(food.proteinPer100g)} C:{toFaNum(food.carbsPer100g)} F:{toFaNum(food.fatPer100g)}
                      </span>
                      {food.micronutrients?.gi != null && (
                        <>
                          <span>•</span>
                          <span className="text-[9.5px] font-bold font-mono text-teal-600 dark:text-teal-400">
                            Gi:{food.micronutrients.gi}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-left font-mono">
                    <span className="text-xs sm:text-sm font-black text-[var(--label)] block leading-tight">
                      {toFaNum(defKcal)}
                    </span>
                    <span className="text-[9px] text-[var(--label-2)] block">kcal</span>
                  </div>

                  {/* Favorite Button */}
                  <button
                    type="button"
                    onClick={(e) => handleToggleFav(e, food)}
                    className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                      isFav
                        ? 'text-amber-500 bg-amber-500/10'
                        : 'text-[var(--label-2)] hover:text-amber-500 hover:bg-amber-500/10'
                    }`}
                    title={isFav ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
                    aria-label="علاقه‌مندی"
                  >
                    <Icon name={isFav ? 'starFilled' : 'star'} size={13} />
                  </button>
                </div>
              </div>
            )
          })}

          {isLoadingMore && (
            <div className="py-4 text-center text-xs text-[var(--label-2)] flex items-center justify-center gap-2">
              <div className="w-3.5 h-3.5 border-2 border-emerald-500/30 border-t-emerald-600 rounded-full animate-spin" />
              <span>بارگذاری غذاهای بیشتر...</span>
            </div>
          )}
        </>
      )}
    </div>
  )
}