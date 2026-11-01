import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { FREQUENT_FITNESS_FOODS } from '../../../../nutrition/lib/diet/diet-combos.js'

const FOOD_CATEGORY_PILLS = [
  { id: 'all', label: 'همه غذاها', icon: '🍽️' },
  { id: 'fitness_protein', label: 'پروتئین فیتنس', icon: '🥩' },
  { id: 'meat_poultry', label: 'گوشت و مرغ', icon: '🍗' },
  { id: 'dairy_eggs', label: 'لبنیات و تخم‌مرغ', icon: '🥛' },
  { id: 'grains_bread', label: 'نان و غلات', icon: '🍞' },
  { id: 'fruits_salads', label: 'میوه و سبزیجات', icon: '🥗' },
  { id: 'traditional_persian', label: 'غذاهای سنتی', icon: '🍲' },
]

export default function NutritionFoodPresetBuilder({
  presets,
  selectedPortionGrams,
  setSelectedPortionGrams,
  showAddManualPreset,
  setShowAddManualPreset,
  foodsList,
  isLoadingFoods,
  foodQuery,
  setFoodQuery,
  foodCategory,
  setFoodCategory,
  onAddFoodToPresets,
  newTitle,
  setNewTitle,
  newProtein,
  setNewProtein,
  newCreatine,
  setNewCreatine,
  onAddManualPreset,
  onDeletePreset,
  onResetPresets,
}) {
  return (
    <div className="card p-5 rounded-2xl bg-[var(--surface)] border border-amber-500/20 shadow-xs space-y-4">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--sep)] pb-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black text-base shrink-0">
            🍔
          </div>
          <div>
            <h3 className="m-0 text-[15px] font-black text-[var(--label)] flex items-center gap-2">
              <span>بانک جامع غذاها و پریست‌های هوشمند</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10.5px] font-mono">
                ۱۵,۸۵۴ غذا متصل
              </span>
            </h3>
            <p className="m-0 text-[12px] text-[var(--label-2)] mt-0.5">
              جستجو در میان تمام غذاهای ایرانی و ورزشی و افزودن با یک کلیک به پریست‌های ثبت روزانه
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddManualPreset(v => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] text-[11.5px] font-bold text-[var(--label)] cursor-pointer transition-colors"
        >
          <Icon name={showAddManualPreset ? 'cross' : 'plus'} style={{ fontSize: 11 }} />
          <span>{showAddManualPreset ? 'بستن فرم دستی' : 'تعریف دستی بدون بانک'}</span>
        </button>
      </div>

      {/* Portion Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-[var(--label-3)] shrink-0 font-bold">مقدار مصرف پیش‌فرض:</span>
        {[50, 100, 150, 200, 250, 300].map(grams => (
          <button
            key={grams}
            type="button"
            onClick={() => setSelectedPortionGrams(grams)}
            className={`px-2.5 py-1 rounded-xl font-bold cursor-pointer transition-all border ${
              selectedPortionGrams === grams
                ? 'bg-amber-500 text-black border-amber-500 shadow-2xs'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
            }`}
          >
            {toPersianDigits(grams)} گرم
          </button>
        ))}
      </div>

      {/* Frequent High-Protein Staples (Quick 1-Click Chips) */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-[var(--label-3)]">
          اقلام پرمصرف فیتنس (یک کلیک برای افزودن به پریست‌ها):
        </span>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {FREQUENT_FITNESS_FOODS.slice(0, 8).map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => onAddFoodToPresets(item, item.defaultGrams || 100)}
              className="shrink-0 px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-amber-500/15 border border-[var(--sep)] hover:border-amber-500/30 text-xs font-bold text-[var(--label)] cursor-pointer transition-all flex items-center gap-1.5 shadow-2xs"
              title={`${item.kcalPer100g} kcal | ${item.proteinPer100g}g پروتئین`}
            >
              <span>{item.icon}</span>
              <span>{item.nameFa}</span>
              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-mono">
                +{toPersianDigits(item.proteinPer100g)}g
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar & Category Filters */}
      <div className="space-y-2.5">
        <div className="relative">
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--label-3)]">
            <Icon name="search" size={14} />
          </span>
          <input
            type="text"
            value={foodQuery}
            onChange={e => setFoodQuery(e.target.value)}
            placeholder="جست و جو در بانک ۱۵,۸۵۴ غذای استاندارد (مثال: سینه مرغ، فیله ماهی، کینوا، ماست ایسلندی)..."
            className="w-full pe-3.5 ps-10 py-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:border-amber-500 transition-colors"
          />
          {foodQuery && (
            <button
              type="button"
              onClick={() => setFoodQuery('')}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {FOOD_CATEGORY_PILLS.map(cat => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFoodCategory(cat.id)}
              className={`shrink-0 px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border ${
                foodCategory === cat.id
                  ? 'bg-amber-500 text-black border-amber-500 shadow-2xs'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Food Dataset Results Grid */}
      <div className="max-h-72 overflow-y-auto pe-1 scrollbar-thin space-y-1.5">
        {isLoadingFoods ? (
          <div className="py-8 text-center text-xs text-[var(--label-3)]">
            در حال جستجو در میان ۱۵,۸۵۴ غذا...
          </div>
        ) : foodsList.length === 0 ? (
          <div className="py-8 text-center text-xs text-[var(--label-3)]">
            غذایی با این عنوان در بانک یافت نشد.
          </div>
        ) : (
          foodsList.map(food => {
            const r = selectedPortionGrams / 100
            const p = Math.round((food.proteinPer100g || 0) * r * 10) / 10
            const kcal = Math.round((food.kcalPer100g || 0) * r)
            const c = Math.round((food.carbsPer100g || 0) * r * 10) / 10
            const f = Math.round((food.fatPer100g || 0) * r * 10) / 10

            return (
              <div
                key={food.id || food.nameFa}
                className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] hover:border-amber-500/30 transition-all flex items-center justify-between gap-2.5"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-base shrink-0">{food.icon || '🍽️'}</span>
                    <span className="font-extrabold text-xs text-[var(--label)] truncate">
                      {food.nameFa || food.nameEn || food.name}
                    </span>
                    {food.categoryFa && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-[var(--surface)] text-[var(--label-3)] border border-[var(--sep)]">
                        {food.categoryFa}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-[var(--label-3)] font-mono flex items-center gap-2">
                    <span className="font-bold text-amber-600 dark:text-amber-400">
                      {toPersianDigits(kcal)} kcal
                    </span>
                    <span>•</span>
                    <span>P: {toPersianDigits(p)}g</span>
                    <span>•</span>
                    <span>C: {toPersianDigits(c)}g</span>
                    <span>•</span>
                    <span>F: {toPersianDigits(f)}g</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onAddFoodToPresets(food, selectedPortionGrams)}
                  className="shrink-0 px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-bold cursor-pointer transition-all flex items-center gap-1"
                  title={`افزودن ${selectedPortionGrams} گرم به پریست‌ها`}
                >
                  <span>+</span>
                  <span>افزودن ({toPersianDigits(selectedPortionGrams)}g)</span>
                </button>
              </div>
            )
          })
        )}
      </div>

      {/* Optional Manual Add Preset Form */}
      {showAddManualPreset && (
        <form onSubmit={onAddManualPreset} className="p-4 rounded-xl bg-[var(--surface-2)] border border-amber-500/20 flex flex-col gap-3">
          <span className="text-[13px] font-bold text-[var(--label)]">
            تعریف دستی منبع غذایی:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-[var(--label-2)] mb-1">
                نام آیتم
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="شیک پروتئین اختصاصی ۲۰۰ گرم"
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-[13px] text-[var(--label)] outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--label-2)] mb-1">
                پروتئین (گرم)
              </label>
              <input
                type="number"
                step="any"
                value={newProtein}
                onChange={e => setNewProtein(e.target.value)}
                placeholder="25"
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-[13px] text-[var(--label)] outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[var(--label-2)] mb-1">
                کراتین (گرم)
              </label>
              <input
                type="number"
                step="any"
                value={newCreatine}
                onChange={e => setNewCreatine(e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-[13px] text-[var(--label)] outline-none focus:border-amber-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-1">
            <button
              type="button"
              onClick={() => setShowAddManualPreset(false)}
              className="px-3 py-1.5 rounded-lg text-[12px] font-medium text-[var(--label-2)] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-black font-bold text-[12px] shadow-xs cursor-pointer"
            >
              ذخیره منبع دستی
            </button>
          </div>
        </form>
      )}

      {/* Existing Presets List */}
      <div className="pt-3 border-t border-[var(--sep)] space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-[var(--label)]">
          <span>پریست‌های فعال ثبت سریع شما ({toPersianDigits(presets.length)} قلم):</span>
          <button
            type="button"
            onClick={onResetPresets}
            className="text-[11px] text-[var(--label-3)] hover:text-amber-500 cursor-pointer underline"
          >
            بازنشانی به پیش‌فرض
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {presets.map(p => (
            <div
              key={p.id}
              className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="m-0 text-xs font-bold text-[var(--label)] truncate">{p.title}</p>
                <p className="m-0 text-[10.5px] text-[var(--label-2)] font-mono">
                  {p.proteinGrams > 0 && `${toPersianDigits(p.proteinGrams)}g پروتئین`}
                  {p.proteinGrams > 0 && p.creatineGrams > 0 && ' • '}
                  {p.creatineGrams > 0 && `${toPersianDigits(p.creatineGrams)}g کراتین`}
                  {p.kcal > 0 && ` • ${toPersianDigits(p.kcal)} kcal`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onDeletePreset(p.id)}
                className="w-7 h-7 rounded-lg text-[var(--label-3)] hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                title="حذف"
              >
                <Icon name="trash" style={{ fontSize: 12 }} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
