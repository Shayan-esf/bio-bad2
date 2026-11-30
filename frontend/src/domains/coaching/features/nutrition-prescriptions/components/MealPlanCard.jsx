import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import DossierChipRail from '@domains/coaching/components/ui/DossierChipRail.jsx'
import { checkFoodConflicts } from '../constants/dietary-restrictions.js'

const EASE = [0.22, 1, 0.36, 1]
const NOTE_CHIPS = ['۴۵ دقیقه قبل تمرین', 'بلافاصله بعد تمرین', 'همراه سالاد و لیموترش', 'بدون روغن و نمک', 'با ۲ لیوان آب', '۱ ساعت قبل خواب']

const iconBtn =
  'grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)] transition-colors active:scale-[0.96]'

export default function MealPlanCard({
  category,
  items,
  mealNote,
  dietaryRestrictions,
  onCopyMeal,
  onAutoBalance,
  onOpenFoodPicker,
  onOpenCustomFood,
  onOpenRecipePicker,
  onScaleItemPortion,
  onRemoveFoodFromMeal,
  onOpenSubstitutes,
  onMealNotesChange,
  onAppendMealNote,
}) {
  const reduce = useReducedMotion()
  const [showMore, setShowMore] = useState(false)

  const mealTotalKcal = items.reduce((acc, it) => acc + (Number(it.kcal) || 0), 0)
  const mealTotalProtein = items.reduce((acc, it) => acc + (Number(it.protein) || 0), 0)
  const mealTotalCarbs = items.reduce((acc, it) => acc + (Number(it.carbs) || 0), 0)
  const mealTotalFat = items.reduce((acc, it) => acc + (Number(it.fat) || 0), 0)

  const secondary = [
    { key: 'copy', icon: 'copy', label: 'کپی وعده', title: 'کپی این وعده به سایر روزها یا سایر وعده‌ها', run: () => onCopyMeal(category.key) },
    { key: 'balance', icon: 'sparkles', label: 'چینش خودکار', title: 'چینش خودکار هوشمند پروتئین و کربو این وعده', run: () => onAutoBalance(category.key) },
    { key: 'custom', icon: 'pencil', label: 'غذای دستی', title: 'افزودن دستی غذای دلخواه با کالری و ماکروها', run: () => onOpenCustomFood(category.key) },
    ...(onOpenRecipePicker ? [{ key: 'recipe', icon: 'book', label: 'دستور پخت', title: 'افزودن از دستورهای پخت سالم یا اختصاصی مربی', run: () => onOpenRecipePicker(category.key) }] : []),
  ]

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
      className="flex min-w-0 flex-col gap-2.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--surface)] ${category.color || 'text-[var(--amber)]'}`} aria-hidden="true">
          <Icon name={category.icon} size={16} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12.5px] font-black text-[var(--label)]">{category.label}</span>
          {mealTotalKcal > 0 && (
            <span className="block text-[10.5px] font-bold tabular-nums text-[var(--green)]">
              {toPersianDigits(mealTotalKcal)} kcal
            </span>
          )}
        </span>

        <button
          type="button"
          onClick={() => onOpenFoodPicker(category.key)}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--acc)] px-3 text-[11.5px] font-black text-[var(--on-acc)] transition-transform active:scale-[0.97]"
        >
          <Icon name="plus" size={14} />
          از بانک غذا
        </button>

        <button
          type="button"
          onClick={() => setShowMore(v => !v)}
          aria-expanded={showMore}
          aria-label={`کارهای وعده ${category.label}`}
          className={`${iconBtn} ${showMore ? '!border-[var(--acc)]/40 !text-[var(--acc)]' : ''}`}
        >
          <Icon name="list" size={16} />
        </button>
      </div>

      {showMore && (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.18, ease: EASE }}
          className="grid grid-cols-3 gap-1.5"
        >
          {secondary.map(action => (
            <button
              key={action.key}
              type="button"
              title={action.title}
              onClick={() => {
                action.run()
                setShowMore(false)
              }}
              className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-1 text-[10.5px] font-extrabold text-[var(--label-2)] transition-colors active:scale-[0.97]"
            >
              <Icon name={action.icon} size={15} className="text-[var(--label-3)]" />
              <span className="truncate">{action.label}</span>
            </button>
          ))}
        </motion.div>
      )}

      {items.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          {items.map((item, idx) => {
            const itemConflicts = checkFoodConflicts(item, dietaryRestrictions)
            return (
              <div
                key={item.id || idx}
                className={`flex flex-col gap-2 rounded-xl border p-2.5 ${
                  itemConflicts.length > 0
                    ? 'border-[var(--amber)]/45 bg-[var(--amber)]/6'
                    : 'border-[var(--sep)] bg-[var(--surface)]'
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className="shrink-0 text-base leading-6" aria-hidden="true">{item.icon || '🍲'}</span>

                  <div className="min-w-0 flex-1">
                    <span className="block truncate text-[12px] font-extrabold text-[var(--label)]">{item.name}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10px] font-semibold text-[var(--label-3)]">
                      <span className="whitespace-nowrap tabular-nums">{item.amount}</span>
                      {item.note && <span className="text-[var(--amber)]">({item.note})</span>}
                    </span>
                    {itemConflicts.length > 0 && (
                      <span className="mt-1 flex flex-wrap gap-1">
                        {itemConflicts.map((c, ci) => (
                          <span
                            key={ci}
                            title={c.message}
                            className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-[var(--amber)]/15 px-1.5 py-0.5 text-[9px] font-black text-[var(--amber)]"
                          >
                            <Icon name="warning" size={10} />
                            {c.restrictionLabel}
                          </span>
                        ))}
                      </span>
                    )}
                  </div>

                  <div className="shrink-0 text-end">
                    <span className="block whitespace-nowrap text-[11.5px] font-black tabular-nums text-[var(--green)]">
                      {toPersianDigits(item.kcal)} kcal
                    </span>
                    <span className="mt-0.5 block whitespace-nowrap text-[9.5px] font-semibold tabular-nums text-[var(--label-3)]">
                      P:{toPersianDigits(item.protein || 0)} C:{toPersianDigits(item.carbs || 0)} F:{toPersianDigits(item.fat || 0)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 border-t border-[var(--sep)] pt-2">
                  <div className="flex min-w-0 flex-1 overflow-hidden rounded-xl border border-[var(--sep)]">
                    <button
                      type="button"
                      onClick={() => onScaleItemPortion(category.key, idx, 0.75)}
                      title="کاهش ۲۵٪ مقدار"
                      aria-label={`کاهش ۲۵٪ مقدار ${item.name}`}
                      className="grid h-11 min-w-0 flex-1 place-items-center bg-[var(--surface-2)] text-[10.5px] font-black tabular-nums text-[var(--label-2)] transition-colors active:bg-[var(--surface-3)]"
                    >
                      -25%
                    </button>
                    <span className="w-px shrink-0 bg-[var(--sep)]" aria-hidden="true" />
                    <button
                      type="button"
                      onClick={() => onScaleItemPortion(category.key, idx, 1.25)}
                      title="افزایش ۲۵٪ مقدار"
                      aria-label={`افزایش ۲۵٪ مقدار ${item.name}`}
                      className="grid h-11 min-w-0 flex-1 place-items-center bg-[var(--surface-2)] text-[10.5px] font-black tabular-nums text-[var(--label-2)] transition-colors active:bg-[var(--surface-3)]"
                    >
                      +25%
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenSubstitutes(item, category.key, idx)}
                    title="جایگزین‌های معادل پروتئین"
                    aria-label={`جایگزین‌های ${item.name}`}
                    className={iconBtn}
                  >
                    <Icon name="swap" size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveFoodFromMeal(category.key, idx)}
                    title="حذف غذا"
                    aria-label={`حذف ${item.name}`}
                    className={`${iconBtn} active:!border-[var(--red)]/40 active:!text-[var(--red)]`}
                  >
                    <Icon name="trash" size={15} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onOpenFoodPicker(category.key)}
          className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface)]/50 px-3 py-5 text-center transition-colors active:bg-[var(--surface-3)]"
        >
          <Icon name="plus" size={18} className="text-[var(--label-3)]" />
          <span className="text-[11px] font-bold text-[var(--label-3)]">
            هنوز غذایی به وعده {category.label} اضافه نشده است.
          </span>
        </button>
      )}

      <div className="flex flex-col gap-1.5 border-t border-[var(--sep)] pt-2.5">
        <label className="flex items-center gap-1.5 text-[10.5px] font-extrabold text-[var(--label-2)]" htmlFor={`meal-note-${category.key}`}>
          <Icon name="note" size={12} className="text-[var(--label-3)]" />
          <span className="min-w-0 truncate">توضیحات و دستور مربی برای وعده {category.label}:</span>
        </label>
        <input
          id={`meal-note-${category.key}`}
          type="text"
          value={mealNote || ''}
          onChange={e => onMealNotesChange(category.key, e.target.value)}
          placeholder="مثلاً: قبل تمرین همراه با سالاد و آب فراوان مصرف شود..."
          className="min-h-11 w-full min-w-0 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-[16px] text-[var(--label)] outline-none placeholder:text-[11px] placeholder:text-[var(--label-3)] focus:border-[var(--acc)] sm:text-[11.5px]"
        />
        <div className="flex items-center gap-1.5">
          <span className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">افزودن سریع:</span>
          <DossierChipRail className="min-w-0 flex-1" ariaLabel={`افزودن سریع توضیحات وعده ${category.label}`}>
            {NOTE_CHIPS.map(chip => (
              <button
                key={chip}
                type="button"
                onClick={() => onAppendMealNote(category.key, chip)}
                className="dossier-chip !min-h-9 !text-[10px]"
              >
                +{chip}
              </button>
            ))}
          </DossierChipRail>
        </div>
      </div>

      {items.length > 0 && (
        <div className="grid grid-cols-3 gap-1.5 border-t border-[var(--sep)] pt-2.5">
          {[
            { label: 'پروتئین', value: mealTotalProtein, color: 'text-[var(--red)]' },
            { label: 'کربوهیدرات', value: mealTotalCarbs, color: 'text-[var(--amber)]' },
            { label: 'چربی', value: mealTotalFat, color: 'text-[var(--blue)]' },
          ].map(macro => (
            <div key={macro.label} className="min-w-0 rounded-lg bg-[var(--surface)] px-2 py-1.5 text-center">
              <div className="truncate text-[9.5px] font-bold text-[var(--label-3)]">
                مجموع {macro.label} وعده
              </div>
              <div className={`text-[12px] font-black tabular-nums ${macro.color}`}>
                {toPersianDigits(Math.round(macro.value))}g
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
