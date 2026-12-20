import { t } from '@shared/lib/i18n/i18n.js'
import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Icon from './Icon.jsx'
import CardIcon from './CardIcon.jsx'

/** Shared structured guide sheet for pages that expose PageHeader's info action. */
export default function PageInfoModal({ isOpen, onClose, title, subtitle, icon = 'info', tone = 'blue', sections = [], isFa = true }) {
  useEffect(() => {
    if (!isOpen) return undefined
    document.body.classList.add('hide-tabbar')
    const onKeyDown = event => {
      if (event.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.classList.remove('hide-tabbar')
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
          dir={isFa ? 'rtl' : 'ltr'}
          onMouseDown={event => { if (event.target === event.currentTarget) onClose?.() }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="page-info-title"
            initial={{ y: 36, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 36, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] border border-[var(--border)] bg-[var(--surface)] shadow-2xl sm:rounded-[28px]"
          >
            <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-[var(--label-3)]/25 sm:hidden" />
            <header className="flex items-center gap-3 border-b border-[var(--border)] px-5 py-4">
              <CardIcon name={icon} tone={tone} size="md" />
              <div className="min-w-0 flex-1">
                <h2 id="page-info-title" className="m-0 text-[15px] font-black leading-snug text-[var(--label)]">{title}</h2>
                {subtitle && <p className="mb-0 mt-1 text-[11.5px] leading-relaxed text-[var(--label-2)]">{subtitle}</p>}
              </div>
              <button type="button" onClick={onClose} className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:bg-[var(--surface-3)]" aria-label={t("Close guide")}>
                <Icon name="xmark" size={15} />
              </button>
            </header>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
              {sections.map((section, index) => (
                <article key={`${section.title}-${index}`} className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-4">
                  <div className="flex items-start gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--primary-action)]/10 text-[var(--primary-action)]">
                      <Icon name={section.icon || 'check'} size={16} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="m-0 text-[13px] font-extrabold text-[var(--label)]">{section.title}</h3>
                      <p className="mb-0 mt-1.5 text-[12px] leading-[1.75] text-[var(--label-2)]">{section.description}</p>
                      {section.points?.length > 0 && (
                        <ul className="mb-0 mt-2.5 space-y-1.5 p-0 text-[11.5px] leading-relaxed text-[var(--label-2)]">
                          {section.points.map(point => <li key={point} className="flex gap-2"><span className="text-[var(--primary-action)]">•</span><span>{point}</span></li>)}
                        </ul>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <footer className="border-t border-[var(--border)] p-4">
              <button type="button" onClick={onClose} className="w-full rounded-2xl bg-[var(--primary-action)] px-4 py-3 text-xs font-extrabold text-[var(--on-primary)] transition-transform active:scale-[0.98]">
                {t("Got it")}
              </button>
            </footer>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  )
}
