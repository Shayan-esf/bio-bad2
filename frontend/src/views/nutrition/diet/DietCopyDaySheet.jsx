import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { WEEK_DAYS_FA, getDayRegimen } from '@domains/nutrition/lib/diet/diet-service.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function DietCopyDaySheet({
  isOpen,
  plan,
  sourceDayIdx,
  isFa = true,
  onConfirmCopy,
  onClose,
}) {
  const [selectedDays, setSelectedDays] = useState([])

  useEffect(() => {
    if (!isOpen) return undefined
    setSelectedDays([])
    const onKeyDown = e => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  if (typeof document === 'undefined') return null

  const sourceName = WEEK_DAYS_FA[sourceDayIdx]?.name || ''

  const toggleDay = idx => {
    if (idx === sourceDayIdx) return
    setSelectedDays(prev => (prev.includes(idx) ? prev.filter(d => d !== idx) : [...prev, idx]))
  }

  const selectPreset = kind => {
    const others = WEEK_DAYS_FA.map(d => d.idx).filter(idx => idx !== sourceDayIdx)
    if (kind === 'all') {
      setSelectedDays(others)
      return
    }
    setSelectedDays(
      others.filter(idx => {
        const reg = plan ? getDayRegimen(plan, idx) : null
        return kind === 'rest' ? Boolean(reg?.isRestDay) : !reg?.isRestDay
      })
    )
  }

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={isFa ? 'کپی برنامهٔ روز به روزهای دیگر' : 'Copy day to other days'}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 360 }}
            onClick={e => e.stopPropagation()}
            dir={isFa ? 'rtl' : 'ltr'}
            className="w-full max-w-xl overflow-hidden rounded-t-3xl border-t border-[var(--sep)] bg-[var(--surface-1)] text-[var(--label)] shadow-2xl"
          >
            <div className="flex justify-center pt-2.5 pb-1">
              <span className="h-1 w-10 rounded-full bg-[var(--sep)]" aria-hidden="true" />
            </div>

            <div className="flex items-center justify-between gap-3 border-b border-[var(--sep)] px-4 pt-2 pb-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
                  <Icon name="clipboard" size={18} />
                </span>
                <div className="min-w-0">
                  <h3 className="m-0 text-sm font-black text-[var(--label)]">
                    {isFa ? `کپی برنامهٔ ${sourceName}` : `Copy ${sourceName} plan`}
                  </h3>
                  <p className="m-0 mt-0.5 text-[11.5px] text-[var(--label-2)]">
                    {isFa ? 'روزهای مقصد را انتخاب کنید' : 'Select destination days'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={isFa ? 'بستن' : 'Close'}
                className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)]"
              >
                <Icon name="xmark" size={16} />
              </button>
            </div>

            <div className="space-y-3 px-4 py-4">
              {/* Quick selection chips */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  ['workout', 'روزهای تمرین', 'Training days'],
                  ['rest', 'روزهای استراحت', 'Rest days'],
                  ['all', 'کل هفته', 'All week'],
                ].map(([kind, fa, en]) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => selectPreset(kind)}
                    className="cursor-pointer rounded-xl bg-emerald-500/10 px-3 py-1.5 text-[11px] font-extrabold text-emerald-700 transition-colors hover:bg-emerald-500/18 dark:text-emerald-300"
                  >
                    {isFa ? fa : en}
                  </button>
                ))}
              </div>

              {/* 7-day selector grid */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {WEEK_DAYS_FA.map(day => {
                  const isSource = day.idx === sourceDayIdx
                  const checked = selectedDays.includes(day.idx)
                  const reg = plan ? getDayRegimen(plan, day.idx) : null

                  return (
                    <button
                      key={day.idx}
                      type="button"
                      disabled={isSource}
                      onClick={() => toggleDay(day.idx)}
                      className={`flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-2xl border px-3 text-xs font-extrabold transition-all disabled:cursor-not-allowed disabled:opacity-45 ${
                        checked
                          ? 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                          : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)]'
                      }`}
                    >
                      <div className="text-start">
                        <div>{day.name}</div>
                        <div className="text-[10px] font-semibold text-[var(--label-2)]">
                          {isSource ? (isFa ? 'روز مبدأ' : 'Source') : reg?.isRestDay ? (isFa ? 'استراحت' : 'Rest') : (isFa ? 'تمرین' : 'Workout')}
                        </div>
                      </div>
                      <span
                        className={`flex size-5 shrink-0 items-center justify-center rounded-md border ${
                          checked
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-[var(--sep)] bg-[var(--surface-1)] text-transparent'
                        }`}
                      >
                        <Icon name="check" size={12} />
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center gap-2.5 border-t border-[var(--sep)] px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={onClose}
                className="min-h-12 shrink-0 cursor-pointer rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-xs font-extrabold text-[var(--label-2)]"
              >
                {isFa ? 'انصراف' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={selectedDays.length === 0}
                onClick={() => {
                  onConfirmCopy?.(sourceDayIdx, selectedDays)
                  onClose?.()
                }}
                className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-4 text-xs font-black text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Icon name="check" size={15} />
                <span>
                  {selectedDays.length > 0
                    ? (isFa ? `کپی در ${toPersianDigits(selectedDays.length)} روز` : `Copy to ${selectedDays.length} days`)
                    : (isFa ? 'حداقل یک روز انتخاب کنید' : 'Select at least one day')}
                </span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
