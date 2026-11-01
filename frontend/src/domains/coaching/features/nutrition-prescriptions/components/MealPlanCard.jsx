import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { checkFoodConflicts } from '../constants/dietary-restrictions.js'

export default function MealPlanCard({
  category,
  items,
  mealNote,
  dietaryRestrictions,
  onCopyMeal,
  onAutoBalance,
  onOpenFoodPicker,
  onOpenCustomFood,
  onScaleItemPortion,
  onRemoveFoodFromMeal,
  onOpenSubstitutes,
  onMealNotesChange,
  onAppendMealNote,
}) {
  const mealTotalKcal = items.reduce((acc, it) => acc + (Number(it.kcal) || 0), 0)
  const mealTotalProtein = items.reduce((acc, it) => acc + (Number(it.protein) || 0), 0)
  const mealTotalCarbs = items.reduce((acc, it) => acc + (Number(it.carbs) || 0), 0)
  const mealTotalFat = items.reduce((acc, it) => acc + (Number(it.fat) || 0), 0)

  return (
    <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2.5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2 mb-2">
          <div className="flex items-center gap-1.5">
            <Icon name={category.icon} size={15} className={category.color} />
            <span className="font-extrabold text-[var(--label)]">{category.label}</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {mealTotalKcal > 0 && (
              <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400 me-1">
                {toPersianDigits(mealTotalKcal)} kcal
              </span>
            )}
            <button
              type="button"
              onClick={() => onCopyMeal(category.key)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-700 dark:text-blue-300 border border-blue-500/25 text-[10.5px] font-bold cursor-pointer transition-colors"
              title="کپی این وعده به سایر روزها یا سایر وعده‌ها"
            >
              <Icon name="copy" size={11} />
              <span>کپی وعده</span>
            </button>
            <button
              type="button"
              onClick={() => onAutoBalance(category.key)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 text-teal-700 dark:text-teal-300 border border-teal-500/25 text-[10.5px] font-bold cursor-pointer transition-colors"
              title="چینش خودکار هوشمند پروتئین و کربو این وعده"
            >
              <span>⚡</span>
              <span>چینش خودکار</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenFoodPicker(category.key)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-[10.5px] font-bold cursor-pointer transition-colors"
            >
              <Icon name="plus" size={11} />
              <span>از بانک غذا</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenCustomFood(category.key)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/25 text-[10.5px] font-bold cursor-pointer transition-colors"
              title="افزودن دستی غذای دلخواه با کالری و ماکروها"
            >
              <span>➕</span>
              <span>غذای دستی</span>
            </button>
          </div>
        </div>

        {/* Food Items List */}
        {items.length > 0 ? (
          <div className="space-y-1.5">
            {items.map((item, idx) => {
              const itemConflicts = checkFoodConflicts(item, dietaryRestrictions)
              return (
                <div
                  key={item.id || idx}
                  className={`flex items-center justify-between text-xs p-2.5 rounded-xl bg-[var(--surface)] border group shadow-2xs ${
                    itemConflicts.length > 0
                      ? 'border-amber-500/50 bg-amber-500/5'
                      : 'border-[var(--sep)]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-base shrink-0">{item.icon || '🍲'}</span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-[var(--label)] truncate">
                          {item.name}
                        </span>
                        {itemConflicts.map((c, ci) => (
                          <span
                            key={ci}
                            className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[9px] font-bold"
                            title={c.message}
                          >
                            ⚠️ {c.restrictionLabel}
                          </span>
                        ))}
                      </div>
                      <div className="text-[10px] text-[var(--label-3)] font-mono flex items-center gap-1 flex-wrap">
                        <span>{item.amount}</span>
                        {item.note && <span className="text-amber-600 dark:text-amber-400">({item.note})</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onScaleItemPortion(category.key, idx, 0.75)}
                        className="px-1 py-0.5 rounded bg-[var(--surface-2)] hover:bg-[var(--surface)] text-[9px] font-mono text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                        title="کاهش ۲۵٪ مقدار"
                      >
                        -25%
                      </button>
                      <button
                        type="button"
                        onClick={() => onScaleItemPortion(category.key, idx, 1.25)}
                        className="px-1 py-0.5 rounded bg-[var(--surface-2)] hover:bg-[var(--surface)] text-[9px] font-mono text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                        title="افزایش ۲۵٪ مقدار"
                      >
                        +25%
                      </button>
                    </div>

                    <div className="text-end font-mono text-[10.5px]">
                      <div className="font-bold text-emerald-600 dark:text-emerald-400">
                        {toPersianDigits(item.kcal)} kcal
                      </div>
                      <div className="text-[9.5px] text-[var(--label-3)]">
                        P:{toPersianDigits(item.protein || 0)} C:{toPersianDigits(item.carbs || 0)} F:{toPersianDigits(item.fat || 0)}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenSubstitutes(item, category.key, idx)}
                      className="text-[var(--label-3)] hover:text-emerald-500 p-1 cursor-pointer transition-colors"
                      title="جایگزین‌های معادل پروتئین"
                    >
                      <span className="text-xs">🔄</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveFoodFromMeal(category.key, idx)}
                      className="text-[var(--label-3)] hover:text-rose-500 p-1 cursor-pointer transition-colors"
                      title="حذف غذا"
                    >
                      <Icon name="trash" size={12} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-xs text-[var(--label-3)] py-4 text-center">
            هنوز غذایی به وعده {category.label} اضافه نشده است.
          </div>
        )}

        {/* Meal Notes / Instructions with Coach Quick Chips */}
        <div className="pt-2 border-t border-[var(--sep)] space-y-1.5 mt-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[var(--label-2)] flex items-center gap-1">
              <span>📝</span>
              <span>توضیحات و دستور مربی برای وعده {category.label}:</span>
            </span>
          </div>
          <input
            type="text"
            value={mealNote || ''}
            onChange={e => onMealNotesChange(category.key, e.target.value)}
            placeholder="مثلاً: قبل تمرین همراه با سالاد و آب فراوان مصرف شود..."
            className="w-full px-2.5 py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[10.5px] text-[var(--label)] focus:outline-none focus:border-emerald-500"
          />
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none text-[9.5px]">
            <span className="text-[var(--label-3)] shrink-0">افزودن سریع:</span>
            {['۴۵ دقیقه قبل تمرین', 'بلافاصله بعد تمرین', 'همراه سالاد و لیموترش', 'بدون روغن و نمک', 'با ۲ لیوان آب', '۱ ساعت قبل خواب'].map(chip => (
              <button
                key={chip}
                type="button"
                onClick={() => onAppendMealNote(category.key, chip)}
                className="px-1.5 py-0.5 rounded bg-[var(--surface)] border border-[var(--sep)] text-[var(--label-2)] hover:border-emerald-500 hover:text-emerald-600 transition-colors shrink-0 cursor-pointer"
              >
                +{chip}
              </button>
            ))}
          </div>
        </div>
      </div>

      {items.length > 0 && (
        <div className="pt-2 border-t border-[var(--sep)] flex items-center justify-between text-[10.5px] font-mono text-[var(--label-3)]">
          <span>مجموع درشت‌مغذی‌های وعده:</span>
          <span>
            پروتئین: {toPersianDigits(Math.round(mealTotalProtein))}g | کربوهیدرات: {toPersianDigits(Math.round(mealTotalCarbs))}g | چربی: {toPersianDigits(Math.round(mealTotalFat))}g
          </span>
        </div>
      )}
    </div>
  )
}
