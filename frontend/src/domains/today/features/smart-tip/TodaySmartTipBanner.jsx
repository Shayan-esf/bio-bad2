import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { getSmartTipsForContext } from './smart-tips-bank.js'

const toneMap = {
  emerald: {
    accent: 'text-emerald-700 dark:text-emerald-300',
    button: 'bg-emerald-500/10 text-emerald-900 hover:bg-emerald-500/20 focus-visible:outline-emerald-500 dark:text-emerald-200',
    border: 'border-emerald-500/25 dark:border-emerald-400/20',
    hoverBorder: 'hover:border-emerald-500/40 dark:hover:border-emerald-400/35',
    gradient: 'from-emerald-500/12 via-emerald-500/[0.03] to-transparent',
    glow: 'bg-emerald-500',
  },
  blue: {
    accent: 'text-sky-700 dark:text-sky-300',
    button: 'bg-sky-500/10 text-sky-900 hover:bg-sky-500/20 focus-visible:outline-sky-500 dark:text-sky-200',
    border: 'border-sky-500/25 dark:border-sky-400/20',
    hoverBorder: 'hover:border-sky-500/40 dark:hover:border-sky-400/35',
    gradient: 'from-sky-500/12 via-sky-500/[0.03] to-transparent',
    glow: 'bg-sky-500',
  },
  amber: {
    accent: 'text-amber-700 dark:text-amber-300',
    button: 'bg-amber-500/10 text-amber-900 hover:bg-amber-500/20 focus-visible:outline-amber-500 dark:text-amber-200',
    border: 'border-amber-500/25 dark:border-amber-400/20',
    hoverBorder: 'hover:border-amber-500/40 dark:hover:border-amber-400/35',
    gradient: 'from-amber-500/12 via-orange-500/[0.03] to-transparent',
    glow: 'bg-amber-500',
  },
  purple: {
    accent: 'text-purple-700 dark:text-purple-300',
    button: 'bg-purple-500/10 text-purple-900 hover:bg-purple-500/20 focus-visible:outline-purple-500 dark:text-purple-200',
    border: 'border-purple-500/25 dark:border-purple-400/20',
    hoverBorder: 'hover:border-purple-500/40 dark:hover:border-purple-400/35',
    gradient: 'from-purple-500/12 via-purple-500/[0.03] to-transparent',
    glow: 'bg-purple-500',
  },
  teal: {
    accent: 'text-teal-700 dark:text-teal-300',
    button: 'bg-teal-500/10 text-teal-900 hover:bg-teal-500/20 focus-visible:outline-teal-500 dark:text-teal-200',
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

  return (
    <section
      className={`relative mb-4 overflow-hidden rounded-2xl border ${tone.border} ${tone.hoverBorder} bg-[var(--surface)] bg-linear-to-br ${tone.gradient} p-3.5 shadow-2xs transition-colors sm:p-4`}
      aria-label={isFa ? 'یادداشت روز' : 'Daily note'}
    >
      {/* Subtle ambient light in corner matching other Today cards */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-10 -end-10 h-28 w-28 rounded-full blur-2xl opacity-15 dark:opacity-20 ${tone.glow}`}
      />

      <div className="relative flex flex-col gap-3" dir={isFa ? 'rtl' : 'ltr'}>
        <header className="flex items-center gap-2.5">
          <CardIcon name={currentTip.icon || 'note'} tone={currentTip.tone || 'blue'} aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="m-0 text-sm font-extrabold text-[var(--label)]">
              {isFa ? 'یادداشت روز' : 'Daily note'}
            </h2>
            <p className="m-0 mt-0.5 text-xs leading-relaxed text-[var(--label-2)]">
              {isFa ? 'پیشنهاد متناسب با برنامهٔ امروز' : 'A tip for today’s schedule'}
            </p>
          </div>
        </header>

        <div className="w-full min-w-0" aria-live="polite" aria-atomic="true">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentTip.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
            >
              <h3 className="m-0 text-[15px] font-extrabold leading-snug text-[var(--label)]">
                {currentTip.title[langKey] || currentTip.title.fa}
              </h3>
              <p className="mb-0 mt-1 text-[13px] leading-relaxed text-[var(--label-2)]">
                {currentTip.desc[langKey] || currentTip.desc.fa}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {relevantTips.length > 1 && (
          <button
            type="button"
            onClick={onNext}
            className={`mt-3 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-xs font-extrabold shadow-2xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${tone.button}`}
          >
            {isFa ? 'پیشنهاد بعدی' : 'Next tip'}
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={13} />
          </button>
        )}
      </div>
    </section>
  )
}
