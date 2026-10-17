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
            className={`card ${config.tone} select-none transition-all`}
            data-tone={config.tone}
          >
            {/* Standard Card Header */}
            <div
              onClick={() => toggleSlot(slotKey)}
              className="card-header flex items-center justify-between cursor-pointer select-none"
            >
              {/* Right Title Wrap with Standard CardIcon */}
              <div className="card-title-wrap flex items-center gap-3">
                <CardIcon name={config.icon} tone={config.tone} size="md" />
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-[14.5px] font-black text-[var(--label)] m-0 leading-tight">
                      {slot.labelFa}
                    </h4>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] font-bold font-mono border border-black/5 dark:border-white/5">
                      تارگت: {toFaNum(budgetKcal)}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--label-2)] mt-0.5 font-medium">
                    {items.length > 0 ? (
                      <span>
                        {hasUnconsumed
                          ? `${toFaNum(consumedCount)} از ${toFaNum(items.length)} میل‌شده`
                          : `${toFaNum(items.length)} قلم غذا ثبت‌شده`}
                      </span>
                    ) : (
                      <span>هنوز غذایی ثبت نشده</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Left Action Area */}
              <div className="flex items-center gap-2">
                <div className="text-left pl-1">
                  <div className="text-[14.5px] font-black font-mono text-[var(--label)] leading-none">
                    {toFaNum(slotEatenKcal)}
                  </div>
                  <div className="text-[9.5px] text-[var(--label-2)] font-bold mt-0.5">
                    {hasUnconsumed ? `از ${toFaNum(slotPlannedKcal)} کالری` : 'کالری'}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onScanFood?.(slotKey)
                  }}
                  className="iconbtn cursor-pointer text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
                  title={`اسکن غذا با هوش مصنوعی برای ${slot.labelFa}`}
                  aria-label={`اسکن غذا در ${slot.labelFa}`}
                >
                  <Icon name="camera" size={15} />
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onAddFood(slotKey)
                  }}
                  className="iconbtn cursor-pointer"
                  title={`افزودن دستی به ${slot.labelFa}`}
                  aria-label={`افزودن دستی به ${slot.labelFa}`}
                >
                  <Icon name="plus" size={15} />
                </button>

                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center text-[var(--label-2)] transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                >
                  <Icon name="chevronDown" size={15} />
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
                  <div className="pt-3 mt-3 border-t border-black/5 dark:border-white/5">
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
                              className={`p-3 rounded-2xl transition-all flex items-center justify-between gap-2.5 border ${
                                isConsumed
                                  ? 'bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border-black/5 dark:border-white/5'
                                  : 'bg-amber-500/[0.04] dark:bg-amber-500/[0.07] border-dashed border-amber-500/30'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                {/* Checkbox / Ticking button */}
                                <button
                                  type="button"
                                  onClick={() => onToggleConsumed?.(slotKey, item.id)}
                                  className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all cursor-pointer shrink-0 border ${
                                    isConsumed
                                      ? 'bg-emerald-500 border-emerald-500 text-white shadow-2xs active:scale-95'
                                      : 'bg-[var(--surface-3)] border-black/15 dark:border-white/15 text-transparent hover:border-emerald-500/50 hover:text-emerald-500/40'
                                  }`}
                                  title={isConsumed ? 'میل شده (برای لغو مصرف کلیک کنید)' : 'تیک زدن مصرف این غذا'}
                                  aria-label={isConsumed ? 'میل شده' : 'تیک زدن مصرف'}
                                >
                                  <Icon name="check" size={14} className={isConsumed ? 'stroke-[3]' : ''} />
                                </button>

                                <div className="text-2xl select-none shrink-0">
                                  {item.icon || '🍲'}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className={`text-xs font-black truncate ${isConsumed ? 'text-[var(--label)]' : 'text-[var(--label)] opacity-90'}`}>
                                      {item.nameFa || item.name}
                                    </span>
                                    {isFromRegimen && (
                                      <span className={`text-[9.5px] px-1.5 py-0.5 rounded-md font-bold leading-none ${
                                        isConsumed
                                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                      }`}>
                                        {isConsumed ? 'رژیم (میل شد)' : 'رژیم غذایی'}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 mt-0.5 text-[11px] text-[var(--label-2)] flex-wrap">
                                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                      {toFaNum(item.amount)} {unitObj.labelFa || item.unitFa || 'واحد'} ({toFaNum(item.grams || 100)} گرم)
                                    </span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1 font-mono text-[10px] font-bold">
                                      <span className="text-sky-500">P:{toFaNum(Math.round(item.protein || 0))}</span>
                                      <span className="text-amber-500">C:{toFaNum(Math.round(item.carbs || 0))}</span>
                                      <span className="text-purple-500">F:{toFaNum(Math.round(item.fat || 0))}</span>
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {/* Inline camera scan button */}
                                {!isConsumed && (
                                  <button
                                    type="button"
                                    onClick={() => onScanFood?.(slotKey, item)}
                                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10.5px] font-black transition-all cursor-pointer shadow-2xs"
                                    title="اسکن این وعده با دوربین"
                                  >
                                    <Icon name="camera" size={12} />
                                    <span className="hidden sm:inline">اسکن غذا</span>
                                  </button>
                                )}

                                <span className={`text-xs font-black px-2 py-1 rounded-xl border font-mono shadow-2xs ${
                                  isConsumed
                                    ? 'text-[var(--label)] bg-[var(--surface)] border-black/5 dark:border-white/5'
                                    : 'text-[var(--label-2)] bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                                }`}>
                                  {toFaNum(item.kcal)} <span className="text-[9.5px] font-normal text-[var(--label-2)]">کالری</span>
                                </span>

                                <button
                                  type="button"
                                  onClick={() => onEditFood(slotKey, item)}
                                  className="p-1.5 rounded-lg text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
                                  title="ویرایش سهم"
                                  aria-label="ویرایش سهم"
                                >
                                  <Icon name="pencil" size={13} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => onDeleteFood(slotKey, item.id)}
                                  className="p-1.5 rounded-lg text-[var(--label-2)] hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                  title="حذف غذا"
                                  aria-label="حذف غذا"
                                >
                                  <Icon name="trash" size={13} />
                                </button>
                              </div>
                            </div>
                          )
                        })}

                        {/* Add more button */}
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => onScanFood?.(slotKey)}
                            className="py-2.5 px-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 hover:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                          >
                            <Icon name="camera" size={13} />
                            <span>اسکن هوشمند غذا</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onAddFood(slotKey)}
                            className="py-2.5 px-3 rounded-2xl border border-dashed border-black/10 dark:border-white/10 hover:border-[var(--label-2)] text-[var(--label-2)] hover:text-[var(--label)] text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer"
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
