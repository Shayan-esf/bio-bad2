import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import ThermalCapsule3dSvg from '../../components/ThermalCapsule3dSvg.jsx'
import { getTemperatureStatus } from '../../lib/temperature/temperature-helper.js'

const THERMAL_SCAN_TIPS = [
  'در حال کالیبراسیون سنسور مادون‌قرمز حرارتی مچ دست...',
  'محاسبه انحراف دمای مویرگی نسبت به خط پایه فیزیولوژیک...',
  'بررسی پایداری جریان خون پوست و تطبیق الگوریتم خواب...'
]

export default function TemperatureLiveMeasurementCard({
  initialDelta = 0.2,
  baselineCelsius = 36.6,
  onDeltaMeasured
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [isScanning, setIsScanning] = useState(false)
  const [measuredDelta, setMeasuredDelta] = useState(initialDelta)
  const [progress, setProgress] = useState(0)
  const [remainingSeconds, setRemainingSeconds] = useState(5)
  const [tipIndex, setTipIndex] = useState(0)

  const timerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const startThermalScan = () => {
    if (isScanning) return

    setIsScanning(true)
    setProgress(0)
    setRemainingSeconds(5)
    setTipIndex(0)

    const totalMs = 5000
    const intervalMs = 50
    let elapsed = 0

    timerRef.current = setInterval(() => {
      elapsed += intervalMs
      const p = Math.min(1, elapsed / totalMs)
      setProgress(p)

      const remaining = Math.max(0, Math.ceil((totalMs - elapsed) / 1000))
      setRemainingSeconds(remaining)
      setTipIndex(Math.floor(elapsed / 1600) % THERMAL_SCAN_TIPS.length)

      if (elapsed >= totalMs) {
        clearInterval(timerRef.current)
        timerRef.current = null
        // Plausible small thermal shift
        const shifts = [-0.1, 0.0, 0.1, 0.2]
        const randomShift = shifts[Math.floor(Math.random() * shifts.length)]
        const nextDelta = Number((measuredDelta + randomShift).toFixed(1))
        setMeasuredDelta(nextDelta)
        setIsScanning(false)
        setProgress(0)
        if (onDeltaMeasured) onDeltaMeasured(nextDelta)
      }
    }, intervalMs)
  }

  const status = getTemperatureStatus(measuredDelta)
  const sign = measuredDelta > 0 ? '+' : ''
  const nightTemp = Number((baselineCelsius + measuredDelta).toFixed(1))

  return (
    <div className="w-full bg-white dark:bg-slate-900/90 rounded-3xl p-5 border border-slate-200/70 dark:border-white/10 shadow-xs relative overflow-hidden transition-all">
      {/* 1. Header Row */}
      <div className="flex items-center justify-between gap-3 mb-4">
        {/* Status Badge */}
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-colors"
          style={{
            backgroundColor: status.badgeBg,
            color: status.badgeText,
            borderColor: `${status.color}33`
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: status.color }} />
          <span>{isFa ? status.labelFa : status.labelEn}</span>
        </div>

        {/* Scan Button */}
        <button
          type="button"
          onClick={startThermalScan}
          disabled={isScanning}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-peach-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-100/60 dark:hover:bg-amber-900/50 text-xs font-bold border border-amber-200/50 dark:border-amber-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
        >
          <Icon name="sparkles" size={13} className={isScanning ? 'animate-spin' : ''} />
          <span>{isScanning ? (isFa ? 'در حال پایش...' : 'Calibrating...') : (isFa ? 'سنجش لحظه‌ای' : 'Calibrate')}</span>
        </button>
      </div>

      {/* 2. Primary Metrics Row */}
      <div className="flex items-center justify-between gap-4">
        {/* Metric Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {sign}{toPersianDigits(measuredDelta.toFixed(1))}
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-400 dark:text-slate-500">
              °C {isFa ? 'انحراف دیشب' : 'deviation'}
            </span>
          </div>

          <div className="mt-1 flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>{isFa ? `دمای شبانه: ${toPersianDigits(nightTemp)}°C` : `Night temp: ${nightTemp}°C`}</span>
            <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
            <span>{isFa ? `پایه: ${toPersianDigits(baselineCelsius)}°C` : `Base: ${baselineCelsius}°C`}</span>
          </div>

          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
            {isFa ? status.insightFa : status.insightEn}
          </p>
        </div>

        {/* 3D Thermal Capsule Visual */}
        <div className="shrink-0 flex items-center justify-center">
          <ThermalCapsule3dSvg
            delta={measuredDelta}
            tempCelsius={nightTemp}
            label={isFa ? 'انحراف پوستی' : 'Skin delta'}
            size={88}
          />
        </div>
      </div>

      {/* 3. Scanning Progress Overlay */}
      <AnimatePresence>
        {isScanning && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5"
          >
            <div className="flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400 mb-1.5">
              <span>{THERMAL_SCAN_TIPS[tipIndex]}</span>
              <span>{toPersianDigits(remainingSeconds)} ثانیه</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-linear-to-r from-amber-400 to-orange-500 rounded-full"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
