import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { t, useLang, baseLang, getLang } from '../../../lib/i18n/i18n.js'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function ReadinessInfoDialog({ isOpen, onClose }) {
  useLang()
  const isFa = baseLang(getLang()) === 'fa'

  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [isOpen])

  if (!isOpen) return null

  const pillars = [
    {
      tone: 'blue',
      icon: 'moon',
      tag: t('40% share'),
      title: t('1. Nocturnal Sleep & Neural Restoration'),
      formula: t('Sleep Score = Duration + Circadian Consistency + Debt Payoff'),
      desc: t('Night sleep accounts for the largest fraction of physiological charge. Deep slow-wave sleep secretes anabolic growth factors and cleanses cortical adenosine.'),
      chips: [t('40% total formula share'), t('Growth hormone release'), t('Neural toxin clearance')],
    },
    {
      tone: 'emerald',
      icon: 'sparkles',
      tag: t('30% share'),
      title: t('2. Mental Stress & Autonomic Mood'),
      formula: t('Parasympathetic tone (Rest & Digest) vs Sympathetic (Fight or Flight)'),
      desc: t('Chronic stress and mental fatigue trigger prolonged adrenal cortisol release, suppressing myofibrillar recovery and delaying CNS reconstitution.'),
      chips: [t('30% total formula share'), t('HRV autonomic balance'), t('Cortisol regulation')],
    },
    {
      tone: 'amber',
      icon: 'dumbbell',
      tag: t('30% share'),
      title: t('3. Acute-to-Chronic Workload Ratio'),
      formula: t('Cumulative muscle fatigue and training load from past 24-72 hours'),
      desc: t('Recent high-tonnage sessions deplete glycogen and strain connective tissues. When acute workload exceeds chronic tolerance, overtraining risks spike.'),
      chips: [t('30% total formula share'), t('ACWR Ratio'), t('Glycogen depletion')],
    },
    {
      tone: 'purple',
      icon: 'bolt',
      tag: t('Biological Prescription'),
      title: t('4. Readiness-Based Autoregulation'),
      formula: t('Score 80+ = Heavy strain day | Under 60 = Active recovery or zone 2'),
      desc: t('Rather than rigid adherence to predefined weights, training volume and RPE auto-adjust to the biological charge available each morning.'),
      chips: [t('Auto-regulation'), t('Connective tissue safety'), t('Maximal power output')],
    },
  ]

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[60] flex items-end justify-center bg-black/65 backdrop-blur-md select-none"
        style={{ direction: isFa ? 'rtl' : 'ltr' }}
        onClick={e => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <motion.div
          initial={{ y: '100%', opacity: 0.6 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          className="w-full max-w-lg bg-[var(--surface)] rounded-t-[32px] p-6 max-h-[90vh] overflow-y-auto border-t border-black/10 dark:border-white/10 shadow-2xl flex flex-col text-start"
        >
          <div
            className="w-12 h-1.5 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-4 flex-shrink-0 cursor-pointer"
            onClick={onClose}
          />

          <div className="flex items-start justify-between pb-4 border-b border-black/5 dark:border-white/5 flex-shrink-0">
            <div className="flex items-center gap-3">
              <CardIcon name="bolt" tone="emerald" size="lg" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10.5px] font-black border border-emerald-500/20">
                    {t('BioPad Health System')}
                  </span>
                  <span className="text-[11px] text-[var(--label-3)] font-mono font-bold">
                    {t('Recovery Biomechanics')}
                  </span>
                </div>
                <h3 className="text-base font-black text-[var(--label)] m-0 mt-1 leading-tight">
                  {t('Physiological Foundations of Readiness & CNS')}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-all cursor-pointer"
              aria-label={t('Close')}
            >
              <Icon name="xmark" size={16} />
            </button>
          </div>

          <div className="my-4 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-sky-500/10 to-teal-500/10 border border-emerald-500/20 flex-shrink-0">
            <div className="flex items-center justify-between text-xs font-black text-[var(--label)] mb-1 flex-wrap gap-1">
              <span>{t('Unified BioPad biological battery formula:')}</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400 text-[11px]">Readiness = 0.4(Sleep) + 0.3(Mood) + 0.3(Strain)</span>
            </div>
            <p className="text-[11px] text-[var(--label-2)] leading-relaxed m-0">
              {t('This advanced model integrates 3 core recovery pillars to calibrate neural, hormonal, and muscular training capacity before your workout.')}
            </p>
          </div>

          <div className="space-y-3.5 pb-4">
            {pillars.map((sec, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 transition-all shadow-2xs"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <CardIcon name={sec.icon} tone={sec.tone} size="sm" />
                    <h4 className="text-[13px] font-black text-[var(--label)] m-0">{sec.title}</h4>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface)] text-[var(--label-2)] border border-black/5 dark:border-white/5">
                    {sec.tag}
                  </span>
                </div>

                <div className="bg-[var(--surface)] px-3 py-1.5 rounded-xl border border-black/5 dark:border-white/5 mb-2.5 flex items-center gap-1.5">
                  <span className="text-emerald-500 font-bold text-xs">✦</span>
                  <span className="text-[11px] font-mono font-bold text-[var(--label)]">{sec.formula}</span>
                </div>

                <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0">{sec.desc}</p>

                <div className="flex items-center gap-1.5 flex-wrap mt-3 pt-2.5 border-t border-black/5 dark:border-white/5">
                  {sec.chips.map((chip, cIdx) => (
                    <span
                      key={cIdx}
                      className="text-[10px] font-bold text-[var(--label-2)] bg-[var(--surface-3)] px-2 py-0.5 rounded-md"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-black/5 dark:border-white/5 flex-shrink-0 mt-auto">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-98 transition-all cursor-pointer"
            >
              <Icon name="check" size={16} />
              <span>{t('Got it • Return to Readiness')}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
