import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'

export function getDurationInsight(duration = 60) {
  if (duration <= 30) {
    return {
      tag: 'وقت فشرده و متمرکز',
      title: 'کوتاه، سریع و پربازده.',
      subtitle: 'تمرینات پرشدت متناوب؛ بدون اتلاف وقت حتی برای یک ثانیه.',
    }
  }
  if (duration <= 45) {
    return {
      tag: 'تعادل هوشمند',
      title: '۴۵ دقیقه طلایی و دقیق.',
      subtitle: 'فرصت عالی برای گرم‌کردن استاندارد و ست‌های اصلی پرفشار.',
    }
  }
  if (duration <= 75) {
    return {
      tag: 'وقت زیاده',
      title: 'یه ساعت کامل، جدی می‌گیریم.',
      subtitle: 'گرم‌کردن، تمرین اصلی و ریکاوری. هر سه جا می‌شن.',
    }
  }
  return {
    tag: 'تعهد حرفه‌ای',
    title: 'جلسه تمرینی کامل و همه‌جانبه.',
    subtitle: 'تمرین سنگین، تکنیک‌های پیشرفته و کشش‌های عمیق پایان تمرین.',
  }
}

export default function StepWorkoutDurationInsight({
  workoutDuration = 60,
  onNext,
  palette,
}) {
  const insight = getDurationInsight(workoutDuration)
  const timerRef = useRef(null)

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      if (onNext) onNext()
    }, 3200)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [onNext])

  // Progress percentage (15 to 90 min mapped to 0 to 1)
  const ratio = Math.min(1, Math.max(0.15, workoutDuration / 90))
  const radius = 95
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - ratio * circumference

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-center text-center select-none px-2 min-h-[460px]"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Tag */}
      <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
        {insight.tag}
      </p>

      {/* 2. Title */}
      <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
        {insight.title}
      </h1>

      {/* 3. Subtitle */}
      <p className="text-[13px] sm:text-[14px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-5 max-w-xs leading-relaxed">
        {insight.subtitle}
      </p>

      {/* 4. Circular Progress Dial (Matching Image 4 Exactly) */}
      <div className="relative w-full max-w-[260px] h-[240px] flex items-center justify-center my-3">
        <svg
          viewBox="0 0 240 240"
          className="w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle Outer Dial Hour Ticks */}
          {[...Array(12)].map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180
            const x1 = 120 + 110 * Math.cos(angle)
            const y1 = 120 + 110 * Math.sin(angle)
            const x2 = 120 + 117 * Math.cos(angle)
            const y2 = 120 + 117 * Math.sin(angle)
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#CBD5E1"
                strokeWidth="2"
                strokeLinecap="round"
                className="dark:stroke-gray-700"
              />
            )
          })}

          {/* Background Inactive Circle */}
          <circle
            cx="120"
            cy="120"
            r={radius}
            stroke="#F1F5F9"
            strokeWidth="12"
            className="dark:stroke-white/10"
          />

          {/* Active Animated Progress Arc */}
          <motion.circle
            cx="120"
            cy="120"
            r={radius}
            stroke={palette?.primary || '#2563EB'}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            transform="rotate(-90 120 120)"
          />

          {/* End-point Ring Handle */}
          <circle
            cx={120 + radius * Math.cos(((ratio * 360 - 90) * Math.PI) / 180)}
            cy={120 + radius * Math.sin(((ratio * 360 - 90) * Math.PI) / 180)}
            r="6"
            fill="#FFFFFF"
            stroke={palette?.primary || '#2563EB'}
            strokeWidth="3"
            className="drop-shadow-sm"
          />
        </svg>

        {/* Center Number & Unit */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <motion.span
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className="text-[52px] sm:text-[58px] font-black text-gray-900 dark:text-white leading-none tracking-tight"
          >
            {toPersianDigits(workoutDuration)}
          </motion.span>
          <span className="text-[14px] font-bold text-gray-400 dark:text-gray-500 mt-1">
            دقیقه
          </span>
        </div>
      </div>
    </motion.div>
  )
}
