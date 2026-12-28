import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from './Icon.jsx'

/**
 * FeatureUnlockGate
 * Displays a progressive profiling card when a specific feature/component requires
 * an uncompleted profile field to activate. Provides an inline instant setup
 * control to fill the field and unlock the feature immediately without friction.
 */
export default function FeatureUnlockGate({
  featureName = 'قابلیت اختصاصی',
  featureBadge = 'نیاز به فعال‌سازی',
  icon = 'lock',
  title = 'فعال‌سازی این بخش با یک انتخاب',
  description = 'برای شخصی‌سازی و نمایش دقیق داده‌های این صفحه، لطفاً مقدار زیر را مشخص کنید.',
  options = [],
  defaultValue = null,
  unlockText = 'تکمیل و آنلاک فوری',
  onUnlock,
  isUnlocked = false,
  children,
}) {
  const [selectedVal, setSelectedVal] = useState(defaultValue || (options.length ? options[0].value : null))
  const [unlockedState, setUnlockedState] = useState(isUnlocked)

  if (unlockedState) {
    return <>{children}</>
  }

  const handleConfirm = () => {
    if (onUnlock) {
      onUnlock(selectedVal)
    }
    setUnlockedState(true)
  }

  return (
    <div className="w-full mb-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="p-5 rounded-[26px] bg-[var(--surface-card)] bg-gradient-to-br from-amber-500/10 via-transparent to-sky-500/10 border border-amber-500/30 dark:border-amber-400/25 shadow-sm text-start relative overflow-hidden"
      >
        {/* Subtle Ambient Glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center shrink-0">
              <Icon name={icon} style={{ fontSize: 16 }} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  {featureBadge}
                </span>
                <span className="text-[10.5px] font-extrabold text-[var(--label-3)]">
                  {featureName}
                </span>
              </div>
              <h3 className="text-[14.5px] font-black leading-snug text-[var(--label)] m-0 mt-0.5">
                {title}
              </h3>
            </div>
          </div>
        </div>

        <p className="text-[12px] text-[var(--label-2)] leading-relaxed mb-4 font-medium">
          {description}
        </p>

        {/* Options grid / Chips */}
        {options.length > 0 && (
          <div className={`grid gap-2 mb-4 ${options.length === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-3'}`}>
            {options.map(opt => {
              const isSelected = selectedVal === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSelectedVal(opt.value)}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                    isSelected
                      ? 'bg-amber-400/20 border-amber-500 text-amber-600 dark:text-amber-300 ring-1 ring-amber-400 font-black'
                      : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 text-[var(--label-2)] hover:bg-[var(--surface-2)]/80 font-bold'
                  }`}
                >
                  {opt.icon && <Icon name={opt.icon} style={{ fontSize: 16 }} />}
                  <span className="text-[12px]">{opt.label}</span>
                </button>
              )
            })}
          </div>
        )}

        {/* Unlock Action Button */}
        <button
          type="button"
          onClick={handleConfirm}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-stone-950 font-black text-[13px] flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] cursor-pointer"
        >
          <Icon name="bolt" style={{ fontSize: 15 }} />
          <span>{unlockText}</span>
        </button>
      </motion.div>
    </div>
  )
}
