import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import Icon from '../../../../components/ui/Icon.jsx'
import { getSmartTipsForContext } from './smart-tips-bank.js'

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

  // Tone styling maps
  const toneMap = {
    emerald: {
      border: 'border-emerald-500/20 dark:border-emerald-400/20',
      glow: 'from-emerald-500/10 via-transparent to-transparent',
      pill: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      icon: 'text-emerald-500'
    },
    blue: {
      border: 'border-blue-500/20 dark:border-blue-400/20',
      glow: 'from-blue-500/10 via-transparent to-transparent',
      pill: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
      icon: 'text-blue-500'
    },
    amber: {
      border: 'border-amber-500/20 dark:border-amber-400/20',
      glow: 'from-amber-500/10 via-transparent to-transparent',
      pill: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
      icon: 'text-amber-500'
    },
    purple: {
      border: 'border-purple-500/20 dark:border-purple-400/20',
      glow: 'from-purple-500/10 via-transparent to-transparent',
      pill: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
      icon: 'text-purple-500'
    },
    teal: {
      border: 'border-teal-500/20 dark:border-teal-400/20',
      glow: 'from-teal-500/10 via-transparent to-transparent',
      pill: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
      icon: 'text-teal-500'
    }
  }

  const tone = toneMap[currentTip.tone] || toneMap.blue

  return (
    <section className={`card card-stress mb-4 p-4 rounded-2xl bg-[var(--surface-1)] border shadow-xs relative overflow-hidden transition-all ${tone.border}`}>
      {/* Ambient gradient glow */}
      <div className={`absolute inset-0 bg-gradient-to-br ${tone.glow} pointer-events-none opacity-40`} />

      <div className="relative">
        {/* Header Row: Category Badge & Cycle Next Tip Button */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${tone.pill}`}>
              <Icon name={currentTip.icon} style={{ fontSize: 13 }} className={tone.icon} />
              <span>{currentTip.tag[langKey] || currentTip.tag.fa}</span>
            </span>
        
          </div>

          <button
            type="button"
            onClick={onNext}
            className="w-7 h-7 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-all active:scale-95 cursor-pointer flex-none"
            title={isFa ? 'نکته بعدی' : t('Next tip')}
            aria-label={isFa ? 'نکته بعدی' : t('Next tip')}
          >
            <Icon name="sparkles" style={{ fontSize: 13 }} />
          </button>
        </div>

        {/* Dynamic Tip Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTip.id}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.18 }}
          >
            <h3 className="text-[14.5px] font-extrabold leading-snug text-[var(--label)] tracking-tight">
              {currentTip.title[langKey] || currentTip.title.fa}
            </h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--label-2)]">
              {currentTip.desc[langKey] || currentTip.desc.fa}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
