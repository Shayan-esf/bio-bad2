import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'

export function getAgeInsight(age = 24) {
  const num = Number(age) || 24
  if (num <= 20) {
    return {
      title: `${toPersianDigits(num)} سال زندگی.`,
      subtitle: 'اوج شادابی و پتانسیل طلایی.',
    }
  }
  if (num <= 29) {
    return {
      title: `${toPersianDigits(num)} سال زندگی.`,
      subtitle: 'یک شروع تازه.',
    }
  }
  if (num <= 39) {
    return {
      title: `${toPersianDigits(num)} سال زندگی.`,
      subtitle: 'زمان اوج ثبات و ساختن بدن ایده‌آل.',
    }
  }
  if (num <= 49) {
    return {
      title: `${toPersianDigits(num)} سال زندگی.`,
      subtitle: 'فصل درخشش قدرت و نظم پایدار.',
    }
  }
  return {
    title: `${toPersianDigits(num)} سال زندگی.`,
    subtitle: 'اراده پولادین و سرزندگی ماندگار.',
  }
}

export default function StepAgeInsight({
  age = 24,
  name = 'فندق',
  palette,
}) {
  const [loading, setLoading] = useState(true)
  const insight = getAgeInsight(age)

  useEffect(() => {
    // 1.1s gentle loading analysis
    const timer = setTimeout(() => {
      setLoading(false)
    }, 1100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="w-full flex flex-col items-center justify-center text-center select-none" style={{ direction: 'rtl' }}>
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center justify-center py-6 space-y-3"
          >
            <div className="relative flex items-center justify-center">
              <span className="w-8 h-8 rounded-full border-3 border-blue-500/20 border-t-blue-600 animate-spin" />
            </div>
            <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0">
              در حال تحلیل رده سنی و تطبیق با {name}...
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="insight"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="space-y-3 py-4"
          >
            {/* Headline: "۲۴ سال زندگی." */}
            <h1 className="text-[32px] sm:text-[38px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight">
              {insight.title}
            </h1>

            {/* Subtitle: "یک شروع تازه." */}
            <p className="text-[20px] sm:text-[24px] font-black text-gray-400 dark:text-gray-400 m-0 leading-snug">
              {insight.subtitle}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
