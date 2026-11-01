import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { WEEK_DAYS_FA } from '../../../../nutrition/lib/diet/diet-service.js'
import { checkFoodConflicts } from '../constants/dietary-restrictions.js'
import { MEAL_CATEGORIES, STANDARD_UNITS } from '../constants/prescription-constants.js'

export default function CoachFoodPickerModal({
  isOpen,
  onClose,
  targetMealKey,
  activeDayIdx,
  isDatabaseConnected,
  totalDatabaseCount,
  foodSearchQuery,
  setFoodSearchQuery,
  foodCategories,
  selectedFoodCategory,
  setSelectedFoodCategory,
  coachAthleteOnly,
  setCoachAthleteOnly,
  coachMinProtein,
  setCoachMinProtein,
  coachProteinSource,
  setCoachProteinSource,
  filteredFoods,
  isLoadingFoods,
  hasMore,
  isLoadingMore,
  onLoadMore,
  dietaryRestrictions,
  selectedFoodItem,
  setSelectedFoodItem,
  setSelectedUnit,
  setPortionQuantity,
  availableUnitsForFood,
  pickerItemDetails,
  selectedUnit,
  portionQuantity,
  foodPreparationNote,
  setFoodPreparationNote,
  onOpenCustomFood,
  onAddFood,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-text">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-3xl p-4 sm:p-5 w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-3.5 text-start font-sans"
          >
            <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
                  <Icon name="apple" size={16} />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
                      بانک جامع غذاهای ایرانی و فیتنس
                    </h3>
                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9px] font-black border font-mono ${
                      isDatabaseConnected
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${isDatabaseConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                      {totalDatabaseCount > 0 ? `${toPersianDigits(totalDatabaseCount)} غذا` : 'پایگاه جامع'}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-[var(--label-3)] m-0">
                    افزودن به وعده «{MEAL_CATEGORIES.find(m => m.key === targetMealKey)?.label}» روز {WEEK_DAYS_FA[activeDayIdx]?.name}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-1 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] hover:bg-[var(--surface-2)] cursor-pointer"
              >
                <Icon name="xmark" size={16} />
              </button>
            </div>

            {/* Search & Category Filter */}
            <div className="space-y-2">
              <div className="relative">
                <input
                  type="text"
                  value={foodSearchQuery}
                  onChange={e => setFoodSearchQuery(e.target.value)}
                  placeholder="جستجوی غذا (مثلاً فیله مرغ، زرشک‌پلو، سنگک، تخم‌مرغ)..."
                  className="w-full ps-8 pe-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:border-emerald-500"
                />
                <Icon
                  name="magnifier"
                  size={13}
                  className="absolute start-2.5 top-1/2 -translate-y-1/2 text-[var(--label-3)] pointer-events-none"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[10.5px]">
                <button
                  type="button"
                  onClick={() => setSelectedFoodCategory('all')}
                  className={`px-2.5 py-1 rounded-lg shrink-0 cursor-pointer font-bold transition-all ${
                    selectedFoodCategory === 'all'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  همه دسته‌ها
                </button>
                {foodCategories.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedFoodCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-lg shrink-0 cursor-pointer font-bold transition-all ${
                      selectedFoodCategory === cat.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Coach Athletic High-Protein Filter Toolbar */}
              <div className="p-2 rounded-xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !coachAthleteOnly
                      setCoachAthleteOnly(next)
                      if (next && coachMinProtein === 0) setCoachMinProtein(15)
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 ${
                      coachAthleteOnly
                        ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                        : 'bg-[var(--surface-2)] text-[var(--label)] border border-emerald-500/30'
                    }`}
                  >
                    <span>⚡</span>
                    <span>فقط غذاهای ورزشی و پرپروتئین</span>
                  </button>

                  {coachAthleteOnly && (
                    <button
                      type="button"
                      onClick={() => {
                        setCoachAthleteOnly(false)
                        setCoachMinProtein(0)
                        setCoachProteinSource('all')
                      }}
                      className="text-[10px] text-[var(--label-3)] hover:text-rose-500 underline cursor-pointer"
                    >
                      حذف فیلتر ورزشی
                    </button>
                  )}
                </div>

                {coachAthleteOnly && (
                  <div className="space-y-1 pt-0.5 text-[10px]">
                    <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
                      <span className="font-bold text-[var(--label-3)] shrink-0">حداقل پروتئین:</span>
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
                          onClick={() => setCoachMinProtein(p.val)}
                          className={`px-1.5 py-0.5 rounded-md font-bold font-mono transition-all cursor-pointer ${
                            coachMinProtein === p.val
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[var(--surface)] text-[var(--label-2)]'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
                      <span className="font-bold text-[var(--label-3)] shrink-0">منبع پروتئین:</span>
                      {[
                        { id: 'all', label: 'همه 🍽️' },
                        { id: 'animal', label: 'گوشت 🥩' },
                        { id: 'seafood', label: 'دریایی 🐟' },
                        { id: 'plant_vegan', label: 'گیاهی 🥗' },
                        { id: 'dairy', label: 'لبنی 🧀' },
                      ].map(s => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setCoachProteinSource(s.id)}
                          className={`px-1.5 py-0.5 rounded-md font-bold transition-all cursor-pointer whitespace-nowrap ${
                            coachProteinSource === s.id
                              ? 'bg-teal-600 text-white'
                              : 'bg-[var(--surface)] text-[var(--label-2)]'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Food Items Selection List */}
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {filteredFoods.map(food => {
                const isSelected = selectedFoodItem?.id === food.id
                const itemConflicts = checkFoodConflicts(food, dietaryRestrictions)
                return (
                  <div
                    key={food.id}
                    onClick={() => {
                      setSelectedFoodItem(food)
                      if (food.defaultUnit) setSelectedUnit(food.defaultUnit)
                      if (food.defaultAmount) setPortionQuantity(String(food.defaultAmount))
                    }}
                    className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between text-xs ${
                      isSelected
                        ? 'bg-emerald-500/10 border-emerald-500 text-[var(--label)] font-bold'
                        : itemConflicts.length > 0
                          ? 'bg-amber-500/5 border-amber-500/40 text-[var(--label-2)] hover:border-amber-500'
                          : 'bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-2)] hover:border-emerald-500/40'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-base shrink-0">{food.icon || '🍲'}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-extrabold text-[var(--label)] truncate">
                            {food.nameFa || food.name}
                          </span>
                          {itemConflicts.length > 0 && (
                            <span
                              className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-800 dark:text-amber-300 font-mono text-[9px] font-black shrink-0"
                              title={itemConflicts.map(c => c.message).join(' | ')}
                            >
                              ⚠️ {itemConflicts[0].restrictionLabel}
                            </span>
                          )}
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
                        <div className="text-[10px] text-[var(--label-3)] truncate">
                          {food.categoryFa}
                        </div>
                      </div>
                    </div>

                    <div className="text-end shrink-0 font-mono text-[10.5px]">
                      <div className="font-bold text-emerald-600 dark:text-emerald-400">
                        {toPersianDigits(food.kcalPer100g)} kcal / 100g
                      </div>
                      <div className="text-[9.5px] text-[var(--label-3)]">
                        P:{toPersianDigits(food.proteinPer100g)} C:{toPersianDigits(food.carbsPer100g)} F:{toPersianDigits(food.fatPer100g)}
                      </div>
                    </div>
                  </div>
                )
              })}

              {filteredFoods.length === 0 && !isLoadingFoods && (
                <div className="text-center py-6 px-4 space-y-3 bg-[var(--surface-2)] rounded-2xl border border-dashed border-[var(--sep)]">
                  <div className="text-2xl">🔍</div>
                  <div className="text-xs font-bold text-[var(--label)]">
                    {foodSearchQuery ? `غذای «${foodSearchQuery}» در بانک داده یافت نشد.` : 'غذایی برای نمایش وجود ندارد.'}
                  </div>
                  <p className="text-[11px] text-[var(--label-3)] max-w-xs mx-auto">
                    می‌توانید همین غذا را به همراه مقدار، کالری، پروتئین و ماکروها به عنوان غذای دست‌نویس ثبت کنید.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenCustomFood}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md cursor-pointer transition-all active:scale-95"
                  >
                    <span>➕</span>
                    <span>ثبت دستی «{foodSearchQuery || 'غذای جدید'}» با کالری و ماکروها</span>
                  </button>
                </div>
              )}
            </div>

            {/* Load More Button for Complete Database Access */}
            {hasMore && (
              <div className="pt-1 flex justify-center">
                <button
                  type="button"
                  onClick={onLoadMore}
                  disabled={isLoadingMore}
                  className="w-full py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-[11px] flex items-center justify-center gap-2 border border-[var(--sep)] cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                >
                  {isLoadingMore ? (
                    <span className="animate-pulse">در حال دریافت موارد بیشتر...</span>
                  ) : (
                    <>
                      <Icon name="arrowDown" size={12} />
                      <span>بارگذاری بیشتر (+۸۰ غذا)</span>
                      <span className="text-[10px] text-[var(--label-3)] font-mono">
                        ({toPersianDigits(filteredFoods.length)}{totalDatabaseCount > 0 ? ` از ${toPersianDigits(totalDatabaseCount)}` : ''})
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Portion Amount, Unit & Live Macro Preview */}
            {selectedFoodItem && pickerItemDetails && (
              <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-emerald-500/30 space-y-3">
                <div className="flex items-center justify-between text-xs pb-1 border-b border-[var(--sep)]">
                  <span className="font-bold text-[var(--label)] flex items-center gap-1.5">
                    <span>{selectedFoodItem.icon || '🍲'}</span>
                    <span>{selectedFoodItem.nameFa}</span>
                  </span>
                  <span className="font-mono text-emerald-600 font-bold">
                    {toPersianDigits(pickerItemDetails.kcal)} kcal
                  </span>
                </div>

                {/* Unit & Quantity Selectors */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">
                      واحد اندازه‌گیری:
                    </label>
                    <select
                      value={selectedUnit}
                      onChange={e => setSelectedUnit(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] font-bold text-[var(--label)] text-xs cursor-pointer"
                    >
                      {availableUnitsForFood.map(u => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10.5px] font-bold text-[var(--label-2)] block mb-1">
                      مقدار / تعداد:
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="2000"
                      value={portionQuantity}
                      onChange={e => setPortionQuantity(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs font-mono font-bold text-center"
                    />
                  </div>
                </div>

                {/* Quick Pill Buttons */}
                <div className="flex items-center gap-1 justify-center text-[10.5px]">
                  <span className="text-[var(--label-3)] text-[10px] me-1">میانبر مقدار:</span>
                  {selectedUnit === 'grams' ? (
                    ['50', '100', '150', '200', '250'].map(val => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setPortionQuantity(val)}
                        className="px-2 py-0.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] font-mono text-[10px] cursor-pointer"
                      >
                        {val}g
                      </button>
                    ))
                  ) : (
                    ['1', '2', '3', '4'].map(val => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setPortionQuantity(val)}
                        className="px-2 py-0.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] font-mono text-[10px] cursor-pointer"
                      >
                        {toPersianDigits(val)} {STANDARD_UNITS.find(u => u.id === selectedUnit)?.name}
                      </button>
                    ))
                  )}
                </div>

                {/* Preparation Note */}
                <div>
                  <input
                    type="text"
                    value={foodPreparationNote}
                    onChange={e => setFoodPreparationNote(e.target.value)}
                    placeholder="توضیح آماده‌سازی مربی (مثلاً: آب‌پز، گریل بدون روغن)..."
                    className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)] focus:outline-none"
                  />
                </div>

                {/* Live Macros Bar */}
                <div className="flex items-center justify-around p-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-[11px] font-mono font-bold text-center">
                  <div>
                    <div className="text-[10px] text-rose-500">پروتئین</div>
                    <div>{toPersianDigits(pickerItemDetails.p)}g</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-amber-500">کربوهیدرات</div>
                    <div>{toPersianDigits(pickerItemDetails.c)}g</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-blue-500">چربی</div>
                    <div>{toPersianDigits(pickerItemDetails.f)}g</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-emerald-600">انرژی کل</div>
                    <div>{toPersianDigits(pickerItemDetails.kcal)} kcal</div>
                  </div>
                </div>
              </div>
            )}

            {/* Modal Footer */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--sep)] flex-wrap">
              <button
                type="button"
                onClick={onOpenCustomFood}
                className="text-[11px] text-amber-600 dark:text-amber-400 font-bold hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>✏️</span>
                <span>غذای مورد نظر در لیست نیست؟ افزودن دستی</span>
              </button>

              <div className="flex items-center gap-2 ms-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] text-[var(--label-2)] text-xs font-bold cursor-pointer"
                >
                  انصراف
                </button>

                <button
                  type="button"
                  disabled={!selectedFoodItem}
                  onClick={onAddFood}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-black shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Icon name="plus" size={13} />
                  <span>افزودن به وعده غذایی</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
