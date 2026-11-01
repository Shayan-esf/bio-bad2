import { motion, AnimatePresence } from 'framer-motion'
import { checkFoodConflicts } from '../constants/dietary-restrictions.js'

export default function CoachCustomFoodModal({
  isOpen,
  onClose,
  dietaryRestrictions,
  customFoodIcon,
  setCustomFoodIcon,
  customFoodName,
  setCustomFoodName,
  customFoodAmount,
  setCustomFoodAmount,
  customFoodKcal,
  setCustomFoodKcal,
  customFoodProtein,
  setCustomFoodProtein,
  customFoodCarbs,
  setCustomFoodCarbs,
  customFoodFat,
  setCustomFoodFat,
  customFoodPrepNote,
  setCustomFoodPrepNote,
  saveToCoachLibrary,
  setSaveToCoachLibrary,
  onAddCustomFood,
}) {
  return (
    <AnimatePresence>
      {isOpen && (() => {
        const customConflicts = checkFoodConflicts(
          { name: customFoodName, carbs: customFoodCarbs },
          dietaryRestrictions
        )
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-text">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-3xl p-5 w-full max-w-md space-y-3.5 text-start font-sans"
            >
              <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-base">{customFoodIcon}</span>
                  <h3 className="text-sm font-black text-[var(--label)] m-0">
                    افزودن غذای دست‌نویس / سفارشی
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-2.5 text-xs">
                {/* Icon Picker */}
                <div>
                  <label className="text-[10.5px] font-bold text-[var(--label-3)] block mb-1">
                    آیکون غذا:
                  </label>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {['🍲', '🥗', '🥩', '🍗', '🐟', '🍳', '🥣', '🥪', '🥑', '🥛', '🥞', '🍚'].map(emoji => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setCustomFoodIcon(emoji)}
                        className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center border cursor-pointer transition-all ${
                          customFoodIcon === emoji
                            ? 'bg-emerald-500/20 border-emerald-500 scale-110'
                            : 'bg-[var(--surface-2)] border-[var(--sep)] hover:border-emerald-500/30'
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">نام غذا:</label>
                  <input
                    type="text"
                    value={customFoodName}
                    onChange={e => setCustomFoodName(e.target.value)}
                    placeholder="مثلاً: اوتمیل سفارشی با کره بادام‌زمینی"
                    className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Conflict alert preview */}
                {customConflicts.length > 0 && (
                  <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[10.5px] text-amber-800 dark:text-amber-300 space-y-0.5">
                    <span className="font-bold block">⚠️ هشدار تداخل با حساسیت‌های شاگرد:</span>
                    {customConflicts.map((c, i) => (
                      <div key={i}>• {c.message}</div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">مقدار و واحد:</label>
                    <input
                      type="text"
                      value={customFoodAmount}
                      onChange={e => setCustomFoodAmount(e.target.value)}
                      placeholder="۱ کاسه (۱۵۰ گرم)"
                      className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">کالری (kcal):</label>
                    <input
                      type="number"
                      value={customFoodKcal}
                      onChange={e => setCustomFoodKcal(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-mono font-bold focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-rose-500 block mb-1">پروتئین (گرم):</label>
                    <input
                      type="number"
                      value={customFoodProtein}
                      onChange={e => setCustomFoodProtein(e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-mono text-center font-bold focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-amber-500 block mb-1">کربوهیدرات (گرم):</label>
                    <input
                      type="number"
                      value={customFoodCarbs}
                      onChange={e => setCustomFoodCarbs(e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-mono text-center font-bold focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-blue-500 block mb-1">چربی (گرم):</label>
                    <input
                      type="number"
                      value={customFoodFat}
                      onChange={e => setCustomFoodFat(e.target.value)}
                      className="w-full px-2 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-mono text-center font-bold focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Preparation Note */}
                <div>
                  <label className="text-[11px] font-bold text-[var(--label-2)] block mb-1">دستور پخت یا توضیح مربی:</label>
                  <input
                    type="text"
                    value={customFoodPrepNote}
                    onChange={e => setCustomFoodPrepNote(e.target.value)}
                    placeholder="مثلاً: بدون روغن، گریل شود، همراه لیموترش تازه"
                    className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Save to Coach Library Checkbox */}
                <label className="flex items-center gap-2 p-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] cursor-pointer text-[11px]">
                  <input
                    type="checkbox"
                    checked={saveToCoachLibrary}
                    onChange={e => setSaveToCoachLibrary(e.target.checked)}
                    className="accent-emerald-600 rounded cursor-pointer"
                  />
                  <span className="font-bold text-[var(--label)]">
                    ذخیره در کتابخانه غذاهای من (⭐ غذاهای شخصی برای مراجعات بعدی)
                  </span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--sep)]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] text-[var(--label-2)] text-xs font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="button"
                  onClick={onAddCustomFood}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-xs cursor-pointer"
                >
                  افزودن غذا به وعده
                </button>
              </div>
            </motion.div>
          </div>
        )
      })()}
    </AnimatePresence>
  )
}
