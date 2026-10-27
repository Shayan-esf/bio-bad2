import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'

export function getAgeInsight(age = 24) {
  const num = Number(age) || 24
  const digits = toPersianDigits(num)

  // 12 - 17: نوجوانی و رشد
  if (num <= 17) {
    return {
      title: `${digits} سال زندگی.`,
      subtitle: 'فصل رشد، انرژی بی‌پایان و ساختن پایه قدرت.',
      tag: 'رشد و پتانسیل بالا',
    }
  }
  // 18 - 24: شروع جوانی (مطابق تصویر رفرنس گردول ۲۴ سال)
  if (num <= 24) {
    return {
      title: `${digits} سال زندگی.`,
      subtitle: 'یک شروع تازه.',
      tag: 'شروع تازه و پرانرژی',
    }
  }
  // 25 - 32: اوج جوانی و آمادگی بدنی
  if (num <= 32) {
    return {
      title: `${digits} سال زندگی.`,
      subtitle: 'بهترین دوران برای اوج آمادگی بدنی و عضله‌سازی.',
      tag: 'اوج آمادگی بدنی',
    }
  }
  // 33 - 42: ثبات، انضباط و ریتم زندگی
  if (num <= 42) {
    return {
      title: `${digits} سال زندگی.`,
      subtitle: 'زمان اوج ثبات، تعادل و ساختن سبک زندگی پایدار.',
      tag: 'تمرکز و ثبات بالا',
    }
  }
  // 43 - 54: پختگی و حفظ جوانی متابولیسم
  if (num <= 54) {
    return {
      title: `${digits} سال زندگی.`,
      subtitle: 'فصل درخشش قدرت، استمرار و شادابی بافت‌های بدن.',
      tag: 'استمرار و قدرت پخته',
    }
  }
  // 55 - 69: سرزندگی، سلامت مفاصل و قلب
  if (num <= 69) {
    return {
      title: `${digits} سال زندگی.`,
      subtitle: 'اراده پولادین، مراقبت هوشمندانه و سرزندگی ماندگار.',
      tag: 'سلامت هوشمند و ماندگار',
    }
  }
  // 70 - 90: پیشکسوت، انگیزه خالص
  return {
    title: `${digits} سال زندگی.`,
    subtitle: 'الهام‌بخش واقعی؛ سن فقط یه عدده، درود به این انگیزه.',
    tag: 'الگوی انگیزه و سلامت',
  }
}

export default function StepAgeInsight({
  age = 24,
  name = 'فندق',
  palette,
  onNext,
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

  useEffect(() => {
    if (!loading && onNext) {
      const timer = setTimeout(() => {
        onNext()
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [loading, onNext])

  return (
    <div
      onClick={!loading && onNext ? onNext : undefined}
      className={`w-full flex flex-col items-center justify-center text-center select-none ${!loading && onNext ? 'cursor-pointer' : ''}`}
      style={{ direction: 'rtl' }}
    >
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
