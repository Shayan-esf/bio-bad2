import { t } from '@shared/lib/i18n/i18n.js'
import { useEffect, useId } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

const TONE_SOFT = {
  blue: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
  emerald: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  purple: 'bg-purple-500/10 text-purple-700 dark:text-purple-300',
  pink: 'bg-rose-500/10 text-rose-700 dark:text-rose-300',
  peach: 'bg-orange-500/10 text-orange-700 dark:text-orange-300',
  mint: 'bg-teal-500/10 text-teal-700 dark:text-teal-300',
  cyan: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
  slate: 'bg-slate-500/10 text-slate-700 dark:text-slate-300',
}

/**
 * Reusable bottom-sheet guide dialog with a calm header, optional visual infographic,
 * and a clean connected timeline for key points.
 */
export default function PageInfoDialog({
  isOpen,
  onClose,
  isFa = true,
  icon = 'info',
  tone = 'blue',
  category,
  title,
  bannerTitle,
  bannerTag,
  bannerText,
  visual,
  pillars = [],
}) {
  const titleId = useId()

  useEffect(() => {
    if (!isOpen) return
    const wasHidden = document.body.classList.contains('hide-tabbar')
    document.body.classList.add('hide-tabbar')
    const onKey = e => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      if (!wasHidden) document.body.classList.remove('hide-tabbar')
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, onClose])

  const softCls = TONE_SOFT[tone] || TONE_SOFT.blue

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 backdrop-blur-[6px] select-none"
          style={{ direction: isFa ? 'rtl' : 'ltr' }}
          onClick={e => {
            if (e.target === e.currentTarget) onClose?.()
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 340 }}
            className="w-full max-w-lg bg-[var(--surface)] rounded-t-[28px] max-h-[88dvh] border-t border-black/8 dark:border-white/10 shadow-[0_-12px_40px_rgba(0,0,0,0.16)] flex flex-col overflow-hidden"
          >
            {/* Grabber */}
            <div className="pt-2.5 pb-1 flex justify-center shrink-0">
              <button
                type="button"
                onClick={onClose}
                aria-label={t("Close")}
                className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 cursor-pointer"
              />
            </div>

            {/* Clean Header */}
            <div className="flex items-center justify-between gap-3 px-5 pt-1.5 pb-3.5 border-b border-[var(--sep)] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <CardIcon name={icon} tone={tone} size="md" />
                <div className="min-w-0">
                  <h3 id={titleId} className="m-0 text-[15px] font-black text-[var(--label)] leading-snug truncate">
                    {title}
                  </h3>
                  {category && (
                    <p className="m-0 mt-0.5 text-[11.5px] font-medium text-[var(--label-3)] truncate">
                      {category}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label={t("Close")}
              >
                <Icon name="xmark" size={16} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto overscroll-contain px-5 py-4 space-y-5 flex-1">
              {/* Calm Lead Summary */}
              {(bannerTitle || bannerText) && (
                <div className="space-y-1.5">
                  {(bannerTitle || bannerTag) && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {bannerTitle && (
                        <span className="text-[12.5px] font-extrabold text-[var(--label)]">
                          {bannerTitle}
                        </span>
                      )}
                      {bannerTag && (
                        <span className={`px-2 py-0.5 rounded-lg text-[11px] font-bold tabular-nums ${softCls}`}>
                          {bannerTag}
                        </span>
                      )}
                    </div>
                  )}
                  {bannerText && (
                    <p className="m-0 text-[12.5px] text-[var(--label-2)] leading-[1.75]">
                      {bannerText}
                    </p>
                  )}
                </div>
              )}

              {/* Optional Infographic Visual */}
              {visual}

              {/* Connected Infographic Timeline */}
              {pillars.length > 0 && (
                <ol className="m-0 p-0 list-none">
                  {pillars.map((p, idx) => {
                    const pTone = TONE_SOFT[p.tone || tone] || softCls
                    const isLast = idx === pillars.length - 1
                    const cleanTitle = typeof p.title === 'string'
                      ? p.title.replace(/^[\d۰-۹]+[.،)]\s*/, '')
                      : p.title

                    return (
                      <li key={idx} className="flex gap-3.5">
                        {/* Node + Connecting Rail */}
                        <div className="flex flex-col items-center shrink-0">
                          <span
                            aria-hidden="true"
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${pTone}`}
                          >
                            {p.icon ? (
                              <IllustratedIcon name={p.icon} size={22} />
                            ) : (
                              <span className="text-xs font-black tabular-nums">{idx + 1}</span>
                            )}
                          </span>
                          {!isLast && (
                            <span
                              aria-hidden="true"
                              className="w-[1.5px] flex-1 min-h-4 my-1.5 rounded-full bg-[var(--sep)]"
                            />
                          )}
                        </div>

                        {/* Step Content */}
                        <div className={`min-w-0 flex-1 ${isLast ? 'pb-1' : 'pb-5'}`}>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="m-0 text-[13px] font-extrabold text-[var(--label)] leading-snug">
                              {cleanTitle}
                            </h4>
                            {p.tag && (
                              <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold ${pTone}`}>
                                {p.tag}
                              </span>
                            )}
                          </div>

                          {p.desc && (
                            <p className="m-0 mt-1 text-[12px] text-[var(--label-2)] leading-[1.7]">
                              {p.desc}
                            </p>
                          )}

                          {p.formula && (
                            <div className="mt-2 px-3 py-2 rounded-xl bg-[var(--surface-2)] text-[11.5px] font-semibold text-[var(--label)] leading-relaxed">
                              {p.formula}
                            </div>
                          )}

                          {Array.isArray(p.chips) && p.chips.length > 0 && (
                            <p className="m-0 mt-1.5 text-[11px] font-medium text-[var(--label-3)]">
                              {p.chips.join(' · ')}
                            </p>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ol>
              )}
            </div>

            {/* Sticky Footer */}
            <div className="px-5 pt-3 pb-[max(16px,var(--sab,0px))] border-t border-[var(--sep)] bg-[var(--surface)] shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-11 rounded-2xl text-[13px] font-extrabold bg-[var(--primary-action)] text-[var(--on-primary)] hover:opacity-90 active:scale-[0.99] transition-all cursor-pointer"
              >
                {t("Got it")}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
