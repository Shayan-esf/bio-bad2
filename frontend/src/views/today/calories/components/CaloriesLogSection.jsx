import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MEAL_SLOTS, FOOD_UNITS, toFaNum } from '../../../../domains/calories/calorie-data.js'
import { calculateSlotTotals } from '../../../../domains/calories/calorie-model.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

const SLOT_CONFIG = {
  breakfast: { tone: 'amber', icon: 'coffee' },
  lunch: { tone: 'mint', icon: 'sun' },
  dinner: { tone: 'purple', icon: 'moon' },
  snack: { tone: 'peach', icon: 'cookie' },
}

export default function CaloriesLogSection({
  dayLogs = {},
  targetKcal = 2000,
  onAddFood,
  onEditFood,
  onDeleteFood,
  onToggleConsumed,
  onScanFood,
}) {
  const [openSlots, setOpenSlots] = useState({
    breakfast: true,
    lunch: true,
    dinner: true,
    snack: true,
  })

  const toggleSlot = (slotKey) => {
    setOpenSlots(prev => ({ ...prev, [slotKey]: !prev[slotKey] }))
  }

  const slotKeys = ['breakfast', 'lunch', 'dinner', 'snack']

  return (
    <div className="space-y-4 select-none">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-[15px] font-black text-[var(--label)]">وعده‌های غذایی امروز</h3>
        <span className="text-[11px] font-bold text-[var(--label-2)]">تفکیک وعده‌ها، تیک مصرف و اسکن</span>
      </div>

      {slotKeys.map(slotKey => {
        const slot = MEAL_SLOTS[slotKey] || {}
        const config = SLOT_CONFIG[slotKey] || { tone: 'mint', icon: 'sun' }
        const items = dayLogs[slotKey] || []
        const isOpen = openSlots[slotKey]
        const slotConsumedTotals = calculateSlotTotals(items)
        const slotEatenKcal = slotConsumedTotals.kcal
        const slotPlannedKcal = items.reduce((sum, it) => sum + (it.kcal || 0), 0)
        const hasUnconsumed = items.some(it => it.consumed === false)
        const consumedCount = items.filter(it => it.consumed !== false).length
        const budgetKcal = Math.round(targetKcal * (slot.suggestedRatio || 0.25))

        return (
          <div
            key={slotKey}
            className={`card ${config.tone} !p-0 !mb-3 select-none transition-all`}
            data-tone={config.tone}
          >
            {/* Standard Card Header */}
            <div
              onClick={() => toggleSlot(slotKey)}
              className="card-header flex items-center justify-between cursor-pointer select-none p-3 sm:p-3.5 gap-2"
            >
              {/* Right Title Wrap with CardIcon */}
              <div className="card-title-wrap flex items-center gap-2.5 min-w-0 flex-1">
                <CardIcon name={config.icon} tone={config.tone} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h4 className="text-[13.5px] sm:text-[14.5px] font-black text-[var(--label)] m-0 leading-tight">
                      {slot.labelFa}
                    </h4>
                    <span className="font-mono text-[9.5px] px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5 whitespace-nowrap">
                      تارگت: {toFaNum(budgetKcal)}
                    </span>
                  </div>
                  <div className="text-[10.5px] sm:text-[11px] text-[var(--label-2)] mt-0.5 font-medium truncate">
                    {items.length > 0
                      ? `${toFaNum(consumedCount)} از ${toFaNum(items.length)} میل‌شده`
                      : 'هنوز ثبت نشده'}
                  </div>
                </div>
              </div>

              {/* Left Action Area */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <div className="text-left font-mono pl-0.5">
                  <div className="text-xs sm:text-[13px] font-black text-[var(--label)] leading-none whitespace-nowrap">
                    {toFaNum(slotEatenKcal)}
                    {hasUnconsumed && (
                      <span className="text-[10px] text-[var(--label-2)] font-normal"> / {toFaNum(slotPlannedKcal)}</span>
                    )}
                  </div>
                  <div className="text-[9px] text-[var(--label-2)] font-bold mt-0.5">
                    کالری
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onAddFood(slotKey)
                  }}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-all cursor-pointer border border-black/5 dark:border-white/5 active:scale-95"
                  title={`افزودن دستی به ${slot.labelFa}`}
                  aria-label={`افزودن دستی به ${slot.labelFa}`}
                >
                  <Icon name="plus" size={13} />
                </button>

                <div
                  className={`w-5 h-5 rounded-lg flex items-center justify-center text-[var(--label-2)] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                >
                  <Icon name="chevronDown" size={13} />
                </div>
              </div>
            </div>

            {/* Slot Content Accordion */}
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="p-3 pt-0 sm:p-4 sm:pt-0 border-t border-black/5 dark:border-white/5">
                    {items.length === 0 ? (
                      <div className="py-5 text-center flex flex-col items-center justify-center bg-[var(--surface-2)] rounded-2xl border border-dashed border-black/10 dark:border-white/10 my-1">
                        <div className="w-9 h-9 rounded-full bg-[var(--surface-3)] flex items-center justify-center text-[var(--label-3)] mb-2">
                          <Icon name="utensils" size={16} />
                        </div>
                        <p className="text-xs text-[var(--label-2)] font-bold mb-2.5">
                          در این وعده هنوز غذایی ثبت نکرده‌اید
                        </p>
                        <button
                          type="button"
                          onClick={() => onAddFood(slotKey)}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 font-black text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Icon name="plus" size={13} />
                          <span>ثبت غذا در {slot.labelFa}</span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {items.map(item => {
                          const unitObj = FOOD_UNITS[item.unit] || FOOD_UNITS.grams
                          const isConsumed = item.consumed !== false
                          const isFromRegimen = !!item.fromRegimen

                          return (
                            <div
                              key={item.id}
                              className={`p-3 rounded-2xl transition-all border flex flex-col gap-2 ${
                                isConsumed
                                  ? 'bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border-black/5 dark:border-white/5'
                                  : 'bg-amber-500/[0.04] dark:bg-amber-500/[0.07] border-dashed border-amber-500/30'
                              }`}
                            >
                              {/* Top Row: Checkbox + Icon + Food Name + Regimen badge (right) & Calories (left) */}
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                  {/* Checkbox */}
                                  <button
                                    type="button"
                                    onClick={() => onToggleConsumed?.(slotKey, item.id)}
                                    className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all cursor-pointer shrink-0 border ${
                                      isConsumed
                                        ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xs active:scale-95'
                                        : 'bg-[var(--surface-3)] border-black/15 dark:border-white/15 text-transparent hover:border-emerald-500/50'
                                    }`}
                                    title={isConsumed ? 'میل شده (برای لغو مصرف کلیک کنید)' : 'تیک زدن مصرف این غذا'}
                                    aria-label={isConsumed ? 'میل شده' : 'تیک زدن مصرف'}
                                  >
                                    <Icon name="check" size={12} className={isConsumed ? 'stroke-[3]' : ''} />
                                  </button>

                                  <span className="text-lg select-none shrink-0">
                                    {item.icon || '🍲'}
                                  </span>

                                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                    <span className={`text-[13px] font-black truncate ${isConsumed ? 'text-[var(--label)]' : 'text-[var(--label)] opacity-90'}`}>
                                      {item.nameFa || item.name}
                                    </span>
                                    {isFromRegimen && (
                                      <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-bold leading-none shrink-0 ${
                                        isConsumed
                                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                      }`}>
                                        رژیم
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Calories Pill */}
                                <div className="px-2 py-0.5 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/5 font-mono text-xs font-black text-[var(--label)] shadow-2xs shrink-0 whitespace-nowrap">
                                  {toFaNum(item.kcal)} <span className="text-[9px] font-normal text-[var(--label-2)]">کالری</span>
                                </div>
                              </div>

                              {/* Bottom Row: Amount / Macros (right) & Actions: Edit / Delete (left) */}
                              <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-black/5 dark:border-white/5 text-[10.5px] text-[var(--label-2)]">
                                <div className="flex items-center gap-1.5 min-w-0 flex-1 flex-wrap">
                                  <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                                    {toFaNum(item.amount)} {unitObj.labelFa || item.unitFa || 'واحد'} ({toFaNum(item.grams || 100)} گرم)
                                  </span>
                                  <span>•</span>
                                  <span className="flex items-center gap-1 font-mono text-[9.5px] font-bold shrink-0">
                                    <span className="text-sky-500">P:{toFaNum(Math.round(item.protein || 0))}</span>
                                    <span className="text-amber-500">C:{toFaNum(Math.round(item.carbs || 0))}</span>
                                    <span className="text-purple-500">F:{toFaNum(Math.round(item.fat || 0))}</span>
                                  </span>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => onEditFood(slotKey, item)}
                                    className="w-7 h-7 rounded-lg text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface)] flex items-center justify-center transition-colors cursor-pointer"
                                    title="ویرایش سهم"
                                    aria-label="ویرایش سهم"
                                  >
                                    <Icon name="pencil" size={12} />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => onDeleteFood(slotKey, item.id)}
                                    className="w-7 h-7 rounded-lg text-[var(--label-2)] hover:text-rose-500 hover:bg-rose-500/10 flex items-center justify-center transition-colors cursor-pointer"
                                    title="حذف غذا"
                                    aria-label="حذف غذا"
                                  >
                                    <Icon name="trash" size={12} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          )
                        })}

                        {/* Add more button */}
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => onScanFood?.(slotKey)}
                            className="py-2.5 px-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                          >
                            <Icon name="camera" size={13} />
                            <span>اسکن با دوربین</span>
                            <span className="text-[9px] font-black px-1.5 py-0.2 rounded-md bg-amber-400 text-amber-950 font-sans shrink-0">
                              به‌زودی
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onAddFood(slotKey)}
                            className="py-2.5 px-2 rounded-2xl border border-dashed border-black/10 dark:border-white/10 hover:border-[var(--label-2)] text-[var(--label-2)] hover:text-[var(--label)] text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                          >
                            <Icon name="plus" size={13} />
                            <span>افزودن دستی</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
