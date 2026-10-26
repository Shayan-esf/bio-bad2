import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { WEEK_DAYS_FA } from '../../../../../lib/diet/diet-service.js'
import Icon from '../../../../../components/ui/Icon.jsx'

export default function CopyMealModal({
  isOpen,
  onClose,
  sourceMealKey,
  sourceMealLabel = 'این وعده',
  sourceDayIdx = 0,
  onCopyMeal,
}) {
  const [copyMode, setCopyMode] = useState('all_days') // 'all_days' | 'selected_days' | 'other_slot'
  const [targetDays, setTargetDays] = useState(
    WEEK_DAYS_FA.filter(d => d.idx !== sourceDayIdx).map(d => d.idx)
  )
  const [targetSlot, setTargetSlot] = useState(
    sourceMealKey === 'breakfast' ? 'lunch' : sourceMealKey === 'lunch' ? 'dinner' : 'snack'
  )

  if (!isOpen) return null

  const handleExecute = () => {
    onCopyMeal?.({
      mode: copyMode,
      targetDays: copyMode === 'all_days' ? WEEK_DAYS_FA.map(d => d.idx) : targetDays,
      targetSlot,
      sourceMealKey,
      sourceDayIdx,
    })
    onClose()
  }

  const mealSlots = [
    { key: 'breakfast', label: 'صبحانه' },
    { key: 'lunch', label: 'ناهار' },
    { key: 'dinner', label: 'شام' },
    { key: 'snack', label: 'میان‌وعده' },
  ]

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-text">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-3xl p-5 w-full max-w-md space-y-4 text-start font-sans"
        >
          <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5">
            <div className="flex items-center gap-2">
              <span className="text-base">📋</span>
              <h3 className="text-sm font-black text-[var(--label)] m-0">
                کپی هوشمند وعده «{sourceMealLabel}»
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

          <div className="space-y-3 text-xs">
            {/* Mode Selector */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
              <button
                type="button"
                onClick={() => setCopyMode('all_days')}
                className={`py-1.5 px-2 rounded-lg font-bold transition-all text-center cursor-pointer ${
                  copyMode === 'all_days'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                تمام روزهای هفته
              </button>
              <button
                type="button"
                onClick={() => setCopyMode('selected_days')}
                className={`py-1.5 px-2 rounded-lg font-bold transition-all text-center cursor-pointer ${
                  copyMode === 'selected_days'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                روزهای انتخابی
              </button>
              <button
                type="button"
                onClick={() => setCopyMode('other_slot')}
                className={`py-1.5 px-2 rounded-lg font-bold transition-all text-center cursor-pointer ${
                  copyMode === 'other_slot'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                وعده دیگر همین روز
              </button>
            </div>

            {/* Selected Days Checkboxes */}
            {copyMode === 'selected_days' && (
              <div className="space-y-2 pt-1 animate-[fadeIn_0.15s_ease-out]">
                <span className="text-[11px] font-bold text-[var(--label-2)] block">
                  روزهای هدف برای کپی این وعده:
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {WEEK_DAYS_FA.map(day => {
                    const isChecked = targetDays.includes(day.idx)
                    return (
                      <button
                        key={day.idx}
                        type="button"
                        onClick={() => {
                          if (isChecked) {
                            setTargetDays(targetDays.filter(i => i !== day.idx))
                          } else {
                            setTargetDays([...targetDays, day.idx])
                          }
                        }}
                        className={`p-2 rounded-xl border text-start cursor-pointer transition-all flex items-center justify-between text-xs ${
                          isChecked
                            ? 'bg-emerald-500/15 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold'
                            : 'bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-2)]'
                        }`}
                      >
                        <span>روز {day.name} {day.idx === sourceDayIdx ? '(مبدا)' : ''}</span>
                        <span>{isChecked ? '✓' : '+'}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Other Slot Selector */}
            {copyMode === 'other_slot' && (
              <div className="space-y-2 pt-1 animate-[fadeIn_0.15s_ease-out]">
                <span className="text-[11px] font-bold text-[var(--label-2)] block">
                  کپی آیتم‌ها و توضیحات به کدام وعده از روز {WEEK_DAYS_FA[sourceDayIdx]?.name}؟
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {mealSlots.filter(s => s.key !== sourceMealKey).map(slot => (
                    <button
                      key={slot.key}
                      type="button"
                      onClick={() => setTargetSlot(slot.key)}
                      className={`p-2.5 rounded-xl border text-center cursor-pointer font-bold transition-all ${
                        targetSlot === slot.key
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                          : 'bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-2)] hover:border-emerald-500/40'
                      }`}
                    >
                      وعده {slot.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-[10.5px] text-blue-800 dark:text-blue-300">
              💡 با این عملیات، تمام غذاها، مقادیر، ماکروها و توضیحات دستورالعمل این وعده مستقیماً منتقل و بازنویسی می‌شود.
            </div>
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
              onClick={handleExecute}
              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-xs cursor-pointer inline-flex items-center gap-1.5"
            >
              <Icon name="check" size={12} />
              <span>اجرای کپی وعده</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
