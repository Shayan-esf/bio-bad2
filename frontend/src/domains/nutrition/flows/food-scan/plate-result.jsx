import { AnimatePresence, motion } from 'framer-motion'

import { toFaNum, MEAL_SLOTS } from '../../features/calories/calorie-data.js'

import Icon from '@shared/ui/Icon.jsx'

export function PlateResult({
  scanResult,
  plateItems,
  totals,
  quickFoods,
  showAddMenu,
  onToggleAddMenu,
  searchQuery,
  onSearchQuery,
  onAddFood,
  onUpdateGrams,
  onDeleteItem,
  onRescan,
  onConfirm,
  selectedSlot,
}) {
  return (
    <div>
      {/* Dish Title Banner */}
      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              پردازش لوکال روی گوشی
            </span>
            <h3 className="text-base font-black text-[var(--label)] mt-0.5">
              {scanResult.dishNameFa}
            </h3>
          </div>

          <div className="text-left font-mono">
            <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
              دقت {toFaNum(Math.round(scanResult.confidence * 100))}٪
            </span>
          </div>
        </div>

        <div className="mt-2.5 pt-2 border-t border-emerald-500/20 flex items-center justify-between">
          <span className="text-[10.5px] font-black text-emerald-700 dark:text-emerald-300">
            تطبیق با بانک غذای ایرانی
          </span>
          <span className="text-[10px] text-[var(--label-2)] font-medium">
            بدون هزینه سرور
          </span>
        </div>
      </div>

      {/* Total Metrics Banner */}
      <div className="grid grid-cols-4 gap-2 p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-center mb-4">
        <div>
          <div className="text-sm font-black text-[var(--label)] font-mono">
            {toFaNum(totals.kcal)}
          </div>
          <div className="text-[10px] text-[var(--label-2)] font-bold">کالری کل</div>
        </div>
        <div>
          <div className="text-sm font-black text-sky-600 dark:text-sky-400 font-mono">
            {toFaNum(Number(totals.protein.toFixed(1)))}g
          </div>
          <div className="text-[10px] text-[var(--label-2)] font-bold">پروتئین</div>
        </div>
        <div>
          <div className="text-sm font-black text-amber-600 dark:text-amber-400 font-mono">
            {toFaNum(Number(totals.carbs.toFixed(1)))}g
          </div>
          <div className="text-[10px] text-[var(--label-2)] font-bold">کربوهیدرات</div>
        </div>
        <div>
          <div className="text-sm font-black text-purple-600 dark:text-purple-400 font-mono">
            {toFaNum(Number(totals.fat.toFixed(1)))}g
          </div>
          <div className="text-[10px] text-[var(--label-2)] font-bold">چربی</div>
        </div>
      </div>

      {/* Detected Items Breakdown with Portion Adjusters */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-black text-[var(--label)]">
            اجزای تفکیک‌شده ({toFaNum(plateItems.length)} قلم)
          </h4>
          <button
            type="button"
            onClick={onToggleAddMenu}
            className="text-xs font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1 cursor-pointer hover:underline"
          >
            <Icon name="plus" size={12} />
            <span>افزودن جز جدید</span>
          </button>
        </div>

        {/* Inline Quick Add Component Panel */}
        <AnimatePresence>
          {showAddMenu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3 rounded-2xl bg-[var(--surface-3)] border border-black/10 dark:border-white/10 mb-2 overflow-hidden"
            >
              <div className="flex items-center gap-2 mb-2">
                <Icon name="search" size={14} className="text-[var(--label-2)]" />
                <input
                  type="text"
                  placeholder="جستجوی غذا برای افزودن به بشقاب..."
                  value={searchQuery}
                  onChange={e => onSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-none text-xs text-[var(--label)] outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pt-1 border-t border-black/5 dark:border-white/5">
                {quickFoods.map(food => (
                  <button
                    key={food.id}
                    type="button"
                    onClick={() => onAddFood(food)}
                    className="p-1.5 rounded-xl bg-[var(--surface)] hover:bg-emerald-500/10 text-right text-xs flex items-center gap-1.5 border border-black/5 dark:border-white/5 cursor-pointer transition-colors"
                  >
                    <span>{food.icon || '🍲'}</span>
                    <span className="truncate font-bold text-[var(--label)] text-[11px]">
                      {food.nameFa}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {plateItems.map(item => (
          <div
            key={item.id}
            className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 shadow-2xs"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-base">{item.icon}</span>
                <div>
                  <div className="text-xs font-black text-[var(--label)]">
                    {item.nameFa}
                  </div>
                  <div className="text-[10.5px] text-[var(--label-2)] font-medium">
                    {toFaNum(item.kcal)} کالری ({toFaNum(item.protein)}g پروتئین)
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdateGrams(item.id, item.grams - 20)}
                  className="w-6 h-6 rounded-lg bg-[var(--surface)] text-[var(--label)] font-black text-xs flex items-center justify-center cursor-pointer border border-black/5 dark:border-white/5"
                >
                  -
                </button>
                <span className="text-xs font-mono font-black text-[var(--label)] min-w-[50px] text-center">
                  {toFaNum(item.grams)} گرم
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateGrams(item.id, item.grams + 20)}
                  className="w-6 h-6 rounded-lg bg-[var(--surface)] text-[var(--label)] font-black text-xs flex items-center justify-center cursor-pointer border border-black/5 dark:border-white/5"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  className="text-neutral-400 hover:text-rose-500 p-1 cursor-pointer mr-1"
                  title="حذف آیتم"
                >
                  <Icon name="xmark" size={14} />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                min={20}
                max={500}
                step={10}
                value={item.grams}
                onChange={e => onUpdateGrams(item.id, Number(e.target.value))}
                className="flex-1 accent-emerald-600 cursor-pointer"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Confirmation Buttons */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onRescan}
          className="px-4 py-3 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 text-[var(--label)] font-black text-xs transition-colors cursor-pointer"
        >
          اسکن مجدد
        </button>

        <button
          type="button"
          disabled={plateItems.length === 0}
          onClick={onConfirm}
          className="flex-1 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all cursor-pointer active:scale-98 disabled:opacity-50"
        >
          <Icon name="check" size={18} />
          <span>ثبت {toFaNum(plateItems.length)} قلم در {MEAL_SLOTS[selectedSlot]?.labelFa}</span>
        </button>
      </div>
    </div>
  )
}
