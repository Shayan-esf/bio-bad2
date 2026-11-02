import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { HEART_MEASUREMENT_FACTS } from '../../lib/heart/heart-helper.js'

export default function HeartLiveMeasurementCard({
  initialBpm = 72,
  onRateMeasured
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [measuredRate, setMeasuredRate] = useState(initialBpm)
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
    setFactIndex(Math.floor(Math.random() * HEART_MEASUREMENT_FACTS.length))

    const totalMs = 5000
    const intervalMs = 100
    let elapsed = 0

    timerRef.current = setInterval(() => {
      elapsed += intervalMs
      const p = Math.min(1, elapsed / totalMs)
      setProgress(p)

      const remaining = Math.ceil((totalMs - elapsed) / 1000)
      setRemainingSeconds(remaining)

      if (elapsed >= totalMs) {
        clearInterval(timerRef.current)
        timerRef.current = null
        const wobble = Math.floor(Math.random() * 5) - 2
        const nextBpm = Math.max(50, Math.min(160, measuredRate + wobble))
        setMeasuredRate(nextBpm)
        setIsAnalyzing(false)
        setProgress(0)
        setLastMeasuredMinutesAgo(0)
        if (onRateMeasured) onRateMeasured(nextBpm)
      }
    }, intervalMs)
  }

  return (
    <motion.div
      layout
      className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs relative overflow-hidden text-start"
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      <AnimatePresence mode="wait">
        {!isAnalyzing ? (
          <motion.div
            key="measured"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="flex items-center justify-between gap-3"
          >
            {/* Right/Start details */}
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0 shadow-inner">
                <Icon name="heart" size={22} className="animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[14px] font-black text-[var(--label)]">
                    {isFa ? 'ضربان قلب لحظه‌ای' : 'Live Heart Rate'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    {isFa ? 'نرمال' : 'Normal'}
                  </span>
                </div>
                <div className="text-[11px] text-[var(--label-2)] mt-0.5">
                  {isFa
                    ? (lastMeasuredMinutesAgo === 0
                        ? 'همین الان سنجیده شد'
                        : `${toPersianDigits(lastMeasuredMinutesAgo)} دقیقه پیش`)
                    : `${lastMeasuredMinutesAgo}m ago`}
                </div>
              </div>
            </div>

            {/* Left/End: BPM & Measure Button */}
            <div className="flex items-center gap-3" dir="ltr">
              <div className="text-right">
                <span className="text-2xl font-black text-[var(--label)] font-mono">
                  {toPersianDigits(measuredRate)}
                </span>
                <span className="text-[11px] font-bold text-[var(--label-2)] ms-1">
                  bpm
                </span>
              </div>

              <button
                type="button"
                onClick={startAnalysis}
                className="w-9 h-9 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/20 flex items-center justify-center transition-transform active:scale-90 cursor-pointer shadow-xs"
                title={isFa ? 'اندازه‌گیری لحظه‌ای نبض' : 'Measure live BPM'}
                aria-label={isFa ? 'اندازه‌گیری لحظه‌ای نبض' : 'Measure live BPM'}
              >
                <Icon name="refresh" size={16} />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="measuring"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-3"
          >
            {/* Top row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-rose-500/20 text-rose-500 flex items-center justify-center animate-spin">
                  <Icon name="refresh" size={17} />
                </div>
                <div>
                  <div className="text-[13px] font-black text-[var(--label)]">
                    {isFa ? 'در حال اندازه‌گیری نبض...' : 'Measuring heart rate...'}
                  </div>
                  <div className="text-[11px] text-[var(--label-2)]">
                    {isFa ? 'لطفاً دست خود را ثابت نگه دارید' : 'Please keep your wrist steady'}
                  </div>
                </div>
              </div>

              <div className="text-[13px] font-mono font-bold text-rose-600 dark:text-rose-400 bg-rose-500/10 px-2.5 py-1 rounded-xl border border-rose-500/20" dir="ltr">
                ۰۰:۰{toPersianDigits(remainingSeconds)}
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative" dir="ltr">
              <motion.div
                className="h-full bg-gradient-to-r from-rose-400 to-rose-600 rounded-full"
                style={{ width: `${Math.round(progress * 100)}%` }}
                transition={{ ease: 'linear' }}
              />
            </div>

            {/* Fact callout */}
            <div className="p-2.5 rounded-2xl bg-rose-500/8 border border-rose-500/15 text-[11px] text-[var(--label)] flex items-start gap-2">
              <Icon name="lightbulb" size={15} className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-bold text-rose-600 dark:text-rose-400 ms-1">
                  {isFa ? 'میدونستی؟' : 'Did you know?'}
                </span>
                <span>{HEART_MEASUREMENT_FACTS[factIndex]}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
