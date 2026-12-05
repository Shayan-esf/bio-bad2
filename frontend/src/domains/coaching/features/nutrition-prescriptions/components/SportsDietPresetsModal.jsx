import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { SPORTS_DIET_PRESETS } from '../../../../nutrition/lib/diet/sports-diet-presets.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function SportsDietPresetsModal({
  isOpen,
  onClose,
  onApplyPreset,
  coachName = 'مربی',
}) {
  const [selectedPresetId, setSelectedPresetId] = useState(SPORTS_DIET_PRESETS[0]?.id)

  if (!isOpen) return null

  const selectedPreset = SPORTS_DIET_PRESETS.find(p => p.id === selectedPresetId) || SPORTS_DIET_PRESETS[0]

  const handleApply = () => {
    if (onApplyPreset && selectedPreset) {
      const generated = selectedPreset.generatePlan(coachName)
      onApplyPreset(generated)
      onClose()
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl bg-[var(--surface-1)] border border-black/10 dark:border-white/10 shadow-2xl overflow-hidden text-[var(--label)]"
          dir="rtl"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-black/5 dark:border-white/5 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-emerald-500/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center text-xl shadow-md shadow-emerald-500/25">
                📋
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-[var(--label)] flex items-center gap-2">
                  <span>کاتالوگ الگوهای آماده رژیم ورزشی ۷ روزه</span>
                </h3>
                <p className="text-xs text-[var(--label-2)] mt-0.5">
                  الگوهای تخصصی بدنسازی و فیتنس مهندسی‌شده با دیتابیس پروتئین بالا
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[var(--label-2)] flex items-center justify-center text-sm cursor-pointer transition-all"
            >
              ✕
            </button>
          </div>

          {/* Content: Preset selector + Preview */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* Presets Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SPORTS_DIET_PRESETS.map((preset) => {
                const isSelected = preset.id === selectedPresetId
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedPresetId(preset.id)}
                    className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'bg-emerald-500/10 border-emerald-500 shadow-sm ring-1 ring-emerald-500/40'
                        : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 hover:border-black/20 dark:hover:border-white/20'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-2xl">{preset.icon}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/5 font-black text-[var(--label-2)]">
                          {preset.badgeFa}
                        </span>
                      </div>
                      <div className="font-black text-sm text-[var(--label)]">
                        {preset.nameFa}
                      </div>
                      <div className="text-[11px] text-[var(--label-2)] mt-1 line-clamp-2">
                        {preset.descriptionFa}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-black/5 dark:border-white/5 font-mono text-[11px]">
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                        {toPersianDigits(preset.proteinAvg)}g P
                      </span>
                      <span>•</span>
                      <span className="text-amber-600 dark:text-amber-400 font-bold">
                        {toPersianDigits(preset.targetKcalAvg)} kcal
                      </span>
                      <span>•</span>
                      <span className="text-blue-600 dark:text-blue-400">
                        {toPersianDigits(preset.carbsAvg)}g C
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Selected Preset Detailed Preview */}
            {selectedPreset && (
              <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-black text-sm text-[var(--label)]">
                    <span>{selectedPreset.icon}</span>
                    <span>پیش‌نمایش برنامه ۷ روزه: {selectedPreset.nameFa}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {selectedPreset.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="text-xs text-[var(--label-2)] leading-relaxed">
                  {selectedPreset.descriptionFa}
                </p>

                {/* Macro breakdown bar */}
                <div className="grid grid-cols-4 gap-2 pt-2 text-center font-mono">
                  <div className="p-2 rounded-xl bg-black/5 dark:bg-white/5">
                    <div className="text-[10px] text-[var(--label-3)]">میانگین کالری</div>
                    <div className="text-xs sm:text-sm font-black text-amber-600 dark:text-amber-400">
                      {toPersianDigits(selectedPreset.targetKcalAvg)}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-black/5 dark:bg-white/5">
                    <div className="text-[10px] text-[var(--label-3)]">پروتئین خالص</div>
                    <div className="text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400">
                      {toPersianDigits(selectedPreset.proteinAvg)}g
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-black/5 dark:bg-white/5">
                    <div className="text-[10px] text-[var(--label-3)]">کربوهیدرات</div>
                    <div className="text-xs sm:text-sm font-black text-blue-600 dark:text-blue-400">
                      {toPersianDigits(selectedPreset.carbsAvg)}g
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-black/5 dark:bg-white/5">
                    <div className="text-[10px] text-[var(--label-3)]">چربی مفید</div>
                    <div className="text-xs sm:text-sm font-black text-purple-600 dark:text-purple-400">
                      {toPersianDigits(selectedPreset.fatAvg)}g
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer action */}
          <div className="p-4 sm:p-5 border-t border-black/5 dark:border-white/5 bg-[var(--surface-2)] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black transition-all cursor-pointer shadow-md shadow-emerald-600/25 active:scale-95 flex items-center gap-2"
            >
              <span>بارگذاری و اعمال به عنوان رژیم شاگرد</span>
              <span>⚡</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
