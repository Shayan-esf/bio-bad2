import { AnimatePresence, motion } from 'framer-motion'

import { toFaNum, MEAL_SLOTS } from '../../features/calories/calorie-data.js'

import Icon from '@shared/ui/Icon.jsx'
import { HealthCompatibilityBanner } from './HealthCompatibilityBanner.jsx'

export function PlateResult({
  scanResult,
  capturedImage,
  plateItems,
  totals,
  compatibility,
  quickFoods,
  showAddMenu,
  onToggleAddMenu,
  searchQuery,
  onSearchQuery,
  onAddFood,
  onUpdateGrams,
  onDeleteItem,
  onPickAlternative,
  onRescan,
  onConfirm,
  selectedSlot,
}) {
  const alternatives = scanResult.alternatives || []

  return (
    <div>
      {compatibility && compatibility.hasProfileData && (
        <HealthCompatibilityBanner compatibility={compatibility} compact />
      )}

      {/* What the camera thinks this plate is */}
      <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 mb-4">
        <div className="flex items-center gap-3">
          {capturedImage ? (
            <img
              src={capturedImage}
              alt={scanResult.dishNameFa}
              className="w-12 h-12 rounded-xl object-cover shrink-0 border border-black/10 dark:border-white/10"
            />
          ) : (
            <span className="text-2xl leading-none">{scanResult.icon || '🍲'}</span>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="text-[15px] font-black text-[var(--label)] truncate">
              {scanResult.dishNameFa}
            </h3>
            <p className="text-[10.5px] text-[var(--label-2)] font-medium mt-0.5">
              تخمین روی گوشی، با اسلایدر قابل تغییر است
            </p>
          </div>
          <div className="text-left shrink-0">
            <div className="text-xl font-black font-mono text-[var(--label)] leading-none">
              {toFaNum(totals.kcal)}
            </div>
            <div className="text-[10px] text-[var(--label-2)] font-bold mt-1">کالری</div>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
          <span className="text-[10.5px] font-bold text-[var(--label-2)]">
            اطمینان رنگی {toFaNum(Math.round(scanResult.confidence * 100))}٪
          </span>
          {alternatives.length > 0 && (
            <span className="text-[10.5px] text-[var(--label-3)] font-bold">· شاید این باشد:</span>
          )}
          {alternatives.map(alt => (
            <button
              key={alt.id}
              type="button"
              onClick={() => onPickAlternative(alt)}
              className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface)] border border-black/5 dark:border-white/5 text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer"
            >
              {alt.nameFa}
            </button>
          ))}
        </div>
      </div>

      {/* Detected items, each with its own portion slider */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-black text-[var(--label)]">
            {toFaNum(plateItems.length)} قلم در بشقاب
          </h4>
          <button
            type="button"
            onClick={onToggleAddMenu}
            className="text-xs font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1 cursor-pointer hover:underline"
          >
            <Icon name="plus" size={12} />
            <span>افزودن جز</span>
          </button>
        </div>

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

        {plateItems.length === 0 && (
          <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-dashed border-black/10 dark:border-white/10 text-center text-xs text-[var(--label-2)] font-bold">
            همه اقلام حذف شدند. از «افزودن جز» غذا اضافه کنید یا اسکن مجدد بزنید.
          </div>
        )}

        {plateItems.map(item => (
          <div
            key={item.id}
            className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-base">{item.icon}</span>
                <span className="text-xs font-black text-[var(--label)] truncate">{item.nameFa}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-mono font-black text-[var(--label)]">
                  {toFaNum(item.grams)} گرم · {toFaNum(item.kcal)} کالری
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteItem(item.id)}
                  className="text-[var(--label-3)] hover:text-[var(--label)] p-1 cursor-pointer"
                  title="حذف آیتم"
                >
                  <Icon name="xmark" size={13} />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => onUpdateGrams(item.id, (item.grams || 100) - 25)}
                className="w-7 h-7 rounded-lg bg-[var(--surface)] border border-black/5 dark:border-white/5 text-[11px] font-black text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                title="۲۵ گرم کمتر"
              >
                -
              </button>
              <input
                type="range"
                min={20}
                max={500}
                step={10}
                value={item.grams}
                onChange={e => onUpdateGrams(item.id, Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <button
                type="button"
                onClick={() => onUpdateGrams(item.id, (item.grams || 100) + 25)}
                className="w-7 h-7 rounded-lg bg-[var(--surface)] border border-black/5 dark:border-white/5 text-[11px] font-black text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                title="۲۵ گرم بیشتر"
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Macros, one quiet line */}
      <p className="text-[11px] text-[var(--label-2)] font-bold text-center mb-4">
        {toFaNum(totals.protein)}g پروتئین · {toFaNum(totals.carbs)}g کربوهیدرات ·{' '}
        {toFaNum(totals.fat)}g چربی
      </p>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onRescan}
          className="px-3 py-3 rounded-2xl text-[var(--label-2)] hover:text-[var(--label)] font-bold text-xs cursor-pointer"
        >
          اسکن مجدد
        </button>

        <button
          type="button"
          disabled={plateItems.length === 0}
          onClick={onConfirm}
          className="flex-1 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98 disabled:opacity-50"
        >
          <Icon name="check" size={18} />
          <span>
            ثبت در {MEAL_SLOTS[selectedSlot]?.labelFa}
          </span>
        </button>
      </div>
    </div>
  )
}
