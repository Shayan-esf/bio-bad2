import { t } from '@shared/lib/i18n/i18n.js'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'

export default function DietConfirmSheet({
  isOpen,
  title,
  message,
  confirmLabel,
  cancelLabel,
  tone = 'emerald', // 'emerald' | 'danger'
  isFa = true,
  onConfirm,
  onClose,
}) {
  useEffect(() => {
    if (!isOpen) return undefined
    const onKeyDown = e => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  if (typeof document === 'undefined') return null

  const isDanger = tone === 'danger'

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-end justify-center bg-black/55 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 380 }}
            onClick={e => e.stopPropagation()}
            dir={isFa ? 'rtl' : 'ltr'}
            className="w-full max-w-xl overflow-hidden rounded-t-3xl border-t border-[var(--sep)] bg-[var(--surface-1)] text-[var(--label)] shadow-2xl"
          >
            <div className="flex justify-center pt-2.5 pb-1">
              <span className="h-1 w-10 rounded-full bg-[var(--sep)]" aria-hidden="true" />
            </div>

            <div className="px-5 pt-2 pb-4">
              <div className="flex items-start gap-3">
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-2xl ring-1 ${
                    isDanger
                      ? 'bg-rose-500/12 text-rose-600 ring-rose-500/20 dark:text-rose-400'
                      : 'bg-emerald-500/12 text-emerald-600 ring-emerald-500/20 dark:text-emerald-400'
                  }`}
                >
                  {isDanger ? <Icon name="trash" size={19} /> : <IllustratedIcon name="dietPlan" size={32} />}
                </span>
                <div className="min-w-0">
                  <h3 className="m-0 text-sm font-black text-[var(--label)] sm:text-base">{title}</h3>
                  {message && (
                    <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--label-2)]">{message}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 border-t border-[var(--sep)] px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={onClose}
                className="min-h-12 flex-1 cursor-pointer rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-xs font-extrabold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
              >
                {cancelLabel || (t("Cancel"))}
              </button>
              <button
                type="button"
                onClick={() => {
                  onConfirm?.()
                  onClose?.()
                }}
                className={`min-h-12 flex-1 cursor-pointer rounded-2xl px-4 text-xs font-black text-white shadow-sm transition-colors ${
                  isDanger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {confirmLabel || (t("Confirm"))}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  )
}
