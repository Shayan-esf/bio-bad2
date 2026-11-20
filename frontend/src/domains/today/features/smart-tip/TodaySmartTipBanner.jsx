import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { getSmartTipsForContext } from './smart-tips-bank.js'

const toneMap = {
  emerald: {
    accent: 'text-emerald-500 dark:text-emerald-400',
    border: 'border-emerald-500/25 dark:border-emerald-400/20',
    hoverBorder: 'hover:border-emerald-500/40 dark:hover:border-emerald-400/35',
    gradient: 'from-emerald-500/12 via-emerald-500/[0.03] to-transparent',
    glow: 'bg-emerald-500',
  },
  blue: {
    accent: 'text-sky-500 dark:text-sky-400',
    border: 'border-sky-500/25 dark:border-sky-400/20',
    hoverBorder: 'hover:border-sky-500/40 dark:hover:border-sky-400/35',
    gradient: 'from-sky-500/12 via-sky-500/[0.03] to-transparent',
    glow: 'bg-sky-500',
  },
  amber: {
    accent: 'text-amber-500 dark:text-amber-400',
    border: 'border-amber-500/25 dark:border-amber-400/20',
    hoverBorder: 'hover:border-amber-500/40 dark:hover:border-amber-400/35',
    gradient: 'from-amber-500/12 via-orange-500/[0.03] to-transparent',
    glow: 'bg-amber-500',
  },
  purple: {
    accent: 'text-purple-500 dark:text-purple-400',
    border: 'border-purple-500/25 dark:border-purple-400/20',
    hoverBorder: 'hover:border-purple-500/40 dark:hover:border-purple-400/35',
    gradient: 'from-purple-500/12 via-purple-500/[0.03] to-transparent',
    glow: 'bg-purple-500',
  },
  teal: {
    accent: 'text-teal-500 dark:text-teal-400',
    border: 'border-teal-500/25 dark:border-teal-400/20',
    hoverBorder: 'hover:border-teal-500/40 dark:hover:border-teal-400/35',
    gradient: 'from-teal-500/12 via-teal-500/[0.03] to-transparent',
    glow: 'bg-teal-500',
  },
}

export default function TodaySmartTipBanner({ isActive, isDoneToday, hasRoutinesToday }) {
  const isFa = baseLang(getLang()) === 'fa'
  const langKey = isFa ? 'fa' : 'en'

  const relevantTips = useMemo(() => {
    return getSmartTipsForContext({ isActive, isDoneToday, hasRoutinesToday })
  }, [isActive, isDoneToday, hasRoutinesToday])

  const [index, setIndex] = useState(0)
  const currentTip = relevantTips[index % relevantTips.length] || relevantTips[0]

  const onNext = () => {
    setIndex(prev => (prev + 1) % relevantTips.length)
  }

  if (!currentTip) return null

  const tone = toneMap[currentTip.tone] || toneMap.blue
  const tagText = currentTip.tag?.[langKey] || currentTip.tag?.fa

  return (
    <section
      className={`relative mb-4 overflow-hidden rounded-2xl border ${tone.border} ${tone.hoverBorder} bg-(--surface-1) bg-linear-to-br ${tone.gradient} p-3.5 sm:p-4 transition-all duration-200 shadow-2xs`}
      aria-label={isFa ? 'یادداشت روز' : 'Daily note'}
    >
      {/* Subtle ambient light in corner matching other Today cards */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-10 -inset-inline-end-10 h-28 w-28 rounded-full blur-2xl opacity-15 dark:opacity-20 ${tone.glow}`}
      />

      <div className="relative z-1">
        {/* Header: Note label, contextual tag, and quiet next button */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Icon
              name={currentTip.icon || 'note'}
              style={{ fontSize: 13 }}
              className={`shrink-0 ${tone.accent}`}
            />
            <span className="text-[11px] font-semibold text-(--label-3) tracking-wide">
              {isFa ? 'یادداشت روز' : 'Daily Note'}
            </span>
            {tagText && (
              <>
                <span className="text-[10px] text-(--label-3) opacity-40">•</span>
                <span className="text-[11px] text-(--label-3) truncate">
                  {tagText}
                </span>
              </>
            )}
          </div>

          {relevantTips.length > 1 && (
            <button
              type="button"
              onClick={onNext}
              className="p-1 -m-1 rounded-lg text-(--label-3) hover:text-(--label) hover:bg-(--surface-2) transition-colors active:scale-95 cursor-pointer shrink-0"
              title={isFa ? 'نوت بعدی' : t('Next tip')}
              aria-label={isFa ? 'نوت بعدی' : t('Next tip')}
            >
              <Icon name="sparkles" style={{ fontSize: 12 }} />
            </button>
          )}
        </div>

        {/* Note Body */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTip.id}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.15 }}
            className="mt-2"
          >
            <h3 className="text-[13.5px] font-bold text-(--label) leading-snug">
              {currentTip.title[langKey] || currentTip.title.fa}
            </h3>
            <p className="mt-1 text-[12px] leading-relaxed text-(--label-2)">
              {currentTip.desc[langKey] || currentTip.desc.fa}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
