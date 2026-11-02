import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { OXYGEN_FACTS } from '../../lib/oxygen/oxygen-helper.js'

/**
 * Replicates Flutter's _OxygenCurrentCard with exact LTR/RTL layout,
 * status badge, 108px measured height, and animated sensor countdown.
 */
export default function OxygenLiveMeasurementCard({
  initialSpo2 = 93,
  onRateMeasured
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [measuredSpo2, setMeasuredSpo2] = useState(initialSpo2)
  const [progress, setProgress] = useState(0)
  const [remainingSeconds, setRemainingSeconds] = useState(5)
  const [factIndex, setFactIndex] = useState(0)
  const [lastMeasuredMinutesAgo, setLastMeasuredMinutesAgo] = useState(2)

  const timerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const startAnalysis = () => {
    if (isAnalyzing) return

    setIsAnalyzing(true)
    setProgress(0)
    setRemainingSeconds(5)
    setFactIndex(Math.floor(Math.random() * OXYGEN_FACTS.length))

    const totalMs = 5000
    const intervalMs = 50
    let elapsed = 0

    timerRef.current = setInterval(() => {
      elapsed += intervalMs
      const p = Math.min(1, elapsed / totalMs)
      setProgress(p)

      const remaining = Math.max(0, Math.ceil((totalMs - elapsed) / 1000))
      setRemainingSeconds(remaining)
      setFactIndex(Math.floor(elapsed / 1600) % OXYGEN_FACTS.length)

      if (elapsed >= totalMs) {
        clearInterval(timerRef.current)
        timerRef.current = null
        // Mock next reading within natural plausible variation
        const wobble = Math.floor(Math.random() * 3) - 1
        const nextSpo2 = Math.max(90, Math.min(99, measuredSpo2 + wobble))
        setMeasuredSpo2(nextSpo2)
        setIsAnalyzing(false)
        setProgress(0)
        setLastMeasuredMinutesAgo(0)
        if (onRateMeasured) onRateMeasured(nextSpo2)
      }
    }, intervalMs)
  }

  // Status tag copy and styling
  const getStatusBadge = (spo2) => {
    if (spo2 < 95) {
      return {
        label: isFa ? 'کمتر از محدوده همیشگی شما' : 'Below your usual baseline',
        bg: 'bg-[#FFF7E1] dark:bg-amber-950/40 text-[#D79700] dark:text-amber-300 border-amber-200/50'
      }
    }
    if (spo2 >= 97) {
      return {
        label: isFa ? 'اشباع بهینه و نرمال' : 'Optimal saturation',
        bg: 'bg-[#EDF8FF] dark:bg-sky-950/40 text-[#1976B5] dark:text-sky-300 border-sky-200/50'
      }
    }
    return {
      label: isFa ? 'محدوده نرمال و پایدار' : 'Normal & stable',
      bg: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-300 border-emerald-200/50'
    }
  }

  const badge = getStatusBadge(measuredSpo2)

  return (
    <motion.div
      layout
      className="rounded-[16px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start relative overflow-hidden"
      transition={{ duration: 0.22, ease: 'easeOut' }}
    >
      <AnimatePresence mode="wait">
        {!isAnalyzing ? (
          /* Measured state (matches Flutter _buildMeasuredCard) */
          <motion.div
            key="measured"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-[76px] flex items-stretch justify-between gap-3"
          >
            {/* Left side: Tag on top, Refresh + Big Value on bottom */}
            <div className="flex flex-col justify-between items-start">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.bg}`}>
                {badge.label}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={startAnalysis}
                  className="w-8 h-8 rounded-full bg-[#F7F7F7] hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-[#0A090A] dark:text-white flex items-center justify-center transition-all active:scale-90 cursor-pointer shadow-xs"
                  title={isFa ? 'سنجش مجدد' : 'Measure Again'}
                >
                  <Icon name="refresh" size={14} />
                </button>
                <div className="flex items-baseline font-mono">
                  <span className="text-[24px] font-black text-[#0A090A] dark:text-white leading-none">
                    {toPersianDigits(measuredSpo2)}
                  </span>
                  <span className="text-[12px] font-bold text-[#BFBFBF] ms-1">
                    ٪
                  </span>
                </div>
              </div>
            </div>

            {/* Right side: Icon on top, Label in middle, Freshness on bottom */}
            <div className="w-[150px] flex flex-col justify-between items-end text-end">
              <div className="w-6 h-6 rounded-full bg-[#F7F7F7] dark:bg-slate-800 flex items-center justify-center text-cyan-500">
                <Icon name="drop" size={13} />
              </div>

              <div>
                <div className="text-[12px] font-semibold text-[#0A090A] dark:text-white leading-tight">
                  {isFa ? 'اکسیژن خون لحظه‌ای' : 'Live Blood Oxygen'}
                </div>
                <div className="text-[10px] text-[#777677] dark:text-slate-400 mt-1">
                  {isFa
                    ? (lastMeasuredMinutesAgo === 0
                        ? 'همین الان'
                        : `${toPersianDigits(lastMeasuredMinutesAgo)} دقیقه پیش`)
                    : `${lastMeasuredMinutesAgo} min ago`}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Analyzing state (matches Flutter _buildAnalysisCard) */
          <motion.div
            key="analyzing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              {/* Left refresh button pulsing */}
              <div className="pt-2">
                <button
                  type="button"
                  disabled
                  className="w-8 h-8 rounded-full bg-[#F7F7F7] dark:bg-slate-800 text-cyan-500 flex items-center justify-center animate-spin"
                >
                  <Icon name="refresh" size={14} />
                </button>
              </div>

              {/* Right titles and icon */}
              <div className="flex flex-col items-end text-end">
                <div className="w-8 h-8 rounded-full bg-[#F7F7F7] dark:bg-slate-800 flex items-center justify-center text-cyan-500 mb-1.5">
                  <Icon name="drop" size={16} />
                </div>
                <div className="text-[12px] font-semibold text-[#0A090A] dark:text-white">
                  {isFa ? 'میانگین اکسیژن خون' : 'Average Blood Oxygen'}
                </div>
                <div className="text-[10px] text-[#777677] dark:text-slate-400 mt-0.5">
                  {isFa ? 'در حال اندازه‌گیری...' : 'Measuring sensor...'}
                </div>
              </div>
            </div>

            {/* Progress bar and countdown */}
            <div className="space-y-1.5">
              <div className="w-full h-2 rounded-full bg-[#F4F4F4] dark:bg-slate-800 overflow-hidden relative">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#AEDBF5] to-[#41B0F1]"
                  style={{ width: `${progress * 100}%` }}
                  transition={{ duration: 0.1, ease: 'linear' }}
                />
              </div>
              <div className="text-start text-[10px] font-mono text-[#777677] dark:text-slate-400">
                ۰۰:{toPersianDigits(remainingSeconds).padStart(2, '۰')}
              </div>
            </div>

            {/* Did you know tip */}
            <div className="pt-1 border-t border-slate-100 dark:border-white/5 text-end">
              <div className="flex items-center justify-end gap-1.5 text-[12px] font-bold text-[#0A090A] dark:text-white mb-0.5">
                <span>{isFa ? 'می‌دونستی؟' : 'Did you know?'}</span>
                <Icon name="lightbulb" size={13} className="text-amber-500" />
              </div>
              <p className="text-[10px] text-[#777677] dark:text-slate-400 leading-[1.4] m-0">
                {OXYGEN_FACTS[factIndex]}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
