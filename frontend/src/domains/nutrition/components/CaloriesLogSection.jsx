import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MEAL_SLOTS, FOOD_UNITS, toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import { calculateSlotTotals } from '@domains/nutrition/features/calories/calorie-model.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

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

                {items.length > 0 && <button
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
                </button>}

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
                          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Icon name="plus" size={13} />
                          <span>ثبت غذا در {slot.labelFa}</span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2.5 pt-3">
                        {/* Slot budget progress */}
                        <div className="px-0.5">
                          <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)] mb-1.5">
                            <span>سهم این وعده از تارگت روز</span>
                            <span className="font-mono text-[var(--label)]">
                              {toFaNum(slotEatenKcal)} از {toFaNum(budgetKcal)}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden flex flex-row-reverse">
                            <div
                              className={`h-full rounded-full transition-all ${slotEatenKcal > budgetKcal ? 'bg-rose-500' : 'bg-emerald-500'}`}
                              style={{ width: `${budgetKcal > 0 ? Math.min(100, (slotEatenKcal / budgetKcal) * 100) : 0}%` }}
                            />
                          </div>
                        </div>

                        {items.map(item => {
                          const unitObj = FOOD_UNITS[item.unit] || FOOD_UNITS.grams
                          const isConsumed = item.consumed !== false
                          const isFromRegimen = !!item.fromRegimen

                          return (
                            <div
                              key={item.id}
                              className={`rounded-2xl transition-all border overflow-hidden ${
                                isConsumed
                                  ? 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                                  : 'bg-amber-500/[0.04] dark:bg-amber-500/[0.07] border-dashed border-amber-500/30'
                              }`}
                            >
                              {/* Main row: emoji + name/amount + calories */}
                              <div className="flex items-start gap-2.5 p-3">
                                <span className="w-9 h-9 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-center text-xl select-none shrink-0">
                                  {item.icon || '🍲'}
                                </span>

                                <div className="min-w-0 flex-1">
                                  <div className="text-[13px] font-black leading-snug text-[var(--label)] break-words">
                                    {item.nameFa || item.name}
                                  </div>
                                  <div className="flex items-center gap-1.5 flex-wrap mt-1 text-[11px] font-bold text-[var(--label-2)]">
                                    <span>
                                      {toFaNum(item.amount)} {unitObj.labelFa || item.unitFa || 'واحد'}
                                    </span>
                                    <span className="text-[var(--label-3)]">·</span>
                                    <span>{toFaNum(item.grams || 100)} گرم</span>
                                    {isFromRegimen && (
                                      <span className={`text-[9.5px] px-1.5 py-0.5 rounded-md font-black leading-none ${
                                        isConsumed
                                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                      }`}>
                                        رژیم
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="text-left shrink-0 font-mono leading-none">
                                  <div className="text-[15px] font-black text-[var(--label)]">{toFaNum(item.kcal)}</div>
                                  <div className="text-[10px] font-bold text-[var(--label-2)] mt-1">کالری</div>
                                </div>
                              </div>

                              {/* Macros */}
                              <div className="flex items-center gap-1.5 flex-wrap px-3 pb-3">
                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 text-[10.5px] font-black">
                                  پروتئین <span className="font-mono">{toFaNum(Math.round(item.protein || 0))}</span>
                                </span>
                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10.5px] font-black">
                                  کربو <span className="font-mono">{toFaNum(Math.round(item.carbs || 0))}</span>
                                </span>
                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[10.5px] font-black">
                                  چربی <span className="font-mono">{toFaNum(Math.round(item.fat || 0))}</span>
                                </span>
                              </div>

                              {/* Actions: consumed toggle + edit (delete lives inside the edit sheet) */}
                              {/* Actions: low-emphasis consumed toggle + edit (delete lives inside the edit sheet) */}
                              <div className="flex items-center gap-1.5 px-3 py-1.5 border-t border-black/5 dark:border-white/5">
                                <button
                                  type="button"
                                  onClick={() => onToggleConsumed?.(slotKey, item.id)}
                                  className={`flex-1 min-w-0 h-8 rounded-lg flex items-center justify-center gap-1.5 text-[11.5px] font-bold transition-colors cursor-pointer active:scale-[0.98] ${
                                    isConsumed
                                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15'
                                      : 'text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5 hover:text-emerald-600'
                                  }`}
                                  title={isConsumed ? 'میل شده (برای لغو مصرف کلیک کنید)' : 'تیک زدن مصرف این غذا'}
                                  aria-pressed={isConsumed}
                                >
                                  <Icon name="check" size={13} className={isConsumed ? 'stroke-[3]' : ''} />
                                  <span>{isConsumed ? 'میل شد' : 'هنوز نخورده‌ام'}</span>
                                </button>
                                <span className="w-px h-4 bg-black/10 dark:bg-white/10 shrink-0" aria-hidden />
                                <button
                                  type="button"
                                  onClick={() => onEditFood(slotKey, item)}
                                  className="h-8 px-3 rounded-lg text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[var(--label)] flex items-center justify-center gap-1.5 text-[11.5px] font-bold transition-colors cursor-pointer shrink-0"
                                  title="ویرایش یا حذف"
                                  aria-label="ویرایش یا حذف"
                                >
                                  <Icon name="pencil" size={12} />
                                  <span>ویرایش</span>
                                </button>
                              </div>
                            </div>
                          )
                        })}

                        {/* Add actions */}
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onAddFood(slotKey)}
                            className="py-3 px-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap active:scale-[0.98]"
                          >
                            <Icon name="plus" size={14} />
                            <span>افزودن دستی</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onScanFood?.(slotKey)}
                            className="py-2 px-2.5 rounded-2xl border border-black/10 dark:border-white/10 bg-[var(--surface-2)] hover:bg-[var(--surface-3)] flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
                            aria-label="اسکن با دوربین (به‌زودی)"
                          >
                            <span className="w-8 h-8 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/10 text-[var(--label-2)] flex items-center justify-center shrink-0">
                              <Icon name="camera" size={15} />
                            </span>
                            <span className="min-w-0 text-start leading-tight">
                              <span className="block text-xs font-black text-[var(--label)] whitespace-nowrap">اسکن با دوربین</span>
                              <span className="block text-[10.5px] font-bold text-amber-600 dark:text-amber-400 mt-0.5">به‌زودی</span>
                            </span>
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
