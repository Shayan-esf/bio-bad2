import { useEffect } from 'react'
import { motion } from 'framer-motion'

export const FEELING_INSIGHTS = {
  'اعتماد به نفس': {
    action: 'دوباره با تمام وجود به خودت و بدنت باور پیدا کنی',
  },
  'انرژی بیشتر': {
    action: 'صبح‌ها سبک و باانرژی بیدار شی و طول روز خستگی حس نکنی',
  },
  'خواب بهتر': {
    action: 'شب‌ها خوابی عمیق و رها تجربه کنی تا بدنت کاملاً ریکاوری بشه',
  },
  'حال بهتر': {
    action: 'طراوت، شادابی و سبکی درونی رو تو تک‌تک لحظه‌هات حس کنی',
  },
  'تمرکز': {
    action: 'ذهنت شفاف و آروم بشه و بدون حواس‌پرتی روی کارهات متمرکز بمونی',
  },
  'قدرت': {
    action: 'حس توانمندی، صلابت و استقامت رو توی عضلاتت بسازی',
  },
  'سلامتی بلندمدت': {
    action: 'سرمایه‌گذاری مطمئنی روی تندرستی و سلامت سال‌های آینده‌ات بکنی',
  },
  'راضی از فرم بدنم': {
    action: 'وقتی جلوی آینه میری از تماشای فرم بدنت لذت ببری',
  },
  'احساس غرور': {
    action: 'به اراده پولادینت و قولی که به خودت دادی افتخار کنی',
  },
  'نگرانی کمتر راجع به سلامتی': {
    action: 'خیالت از چکاپ‌ها، مفاصل و سلامت عمومی بدنت کاملاً راحت باشه',
  },
}

export function synthesizeFeelings(feelings = []) {
  if (!feelings || feelings.length === 0) {
    return {
      sentence: 'می‌خوای با ساختن یه ریتم منظم، به بهترین حس و فرم بدنت برسی.',
      followUp: 'این، دلیل توئه. یادمون می‌مونه و قدم‌به‌قدم می‌سازیمش.',
    }
  }

  const items = feelings.slice(0, 3).map((f) => FEELING_INSIGHTS[f]?.action || f)
  let sentence = ''
  if (items.length === 1) {
    sentence = `می‌فهمم؛ تمام تمرکزمون رو می‌ذاریم تا ${items[0]}.`
  } else if (items.length === 2) {
    sentence = `کاملاً درکت می‌کنم؛ می‌خوای هم ${items[0]} و هم ${items[1]}.`
  } else {
    sentence = `می‌فهمم؛ هدفمون اینه که ${items[0]}، ${items[1]} و در نهایت ${items[2]}.`
  }

  return {
    sentence,
    followUp: 'این، دلیل توئه. یادمون می‌مونه و قدم‌به‌قدم با هم می‌سازیمش.',
  }
}

export default function StepFeelingsReaction({
  feelings = [],
  onNext,
}) {
  const { sentence, followUp } = synthesizeFeelings(feelings)

  // Auto-advance after 3 seconds (as requested: "بعد سه ثانیه نمایش خودکار سوال بعد نشون بده")
  useEffect(() => {
    const timer = setTimeout(() => {
      onNext()
    }, 3000)
    return () => clearTimeout(timer)
  }, [onNext])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35 }}
      onClick={onNext}
      className="w-full flex-1 flex flex-col items-center justify-center text-center cursor-pointer select-none py-6"
      style={{ direction: 'rtl' }}
    >
      <div className="space-y-3.5 max-w-sm px-2">
        {/* Selected feelings tags chips */}
        {feelings && feelings.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="flex flex-wrap items-center justify-center gap-1.5"
          >
            {feelings.slice(0, 3).map((item) => (
              <span
                key={item}
                className="px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-blue-600 dark:text-blue-400 text-[12px] font-extrabold"
              >
                {item}
              </span>
            ))}
          </motion.div>
        )}

        {/* Title: "این، دلیل توئه." */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="text-[32px] sm:text-[38px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight"
        >
          این، دلیل توئه.
        </motion.h1>

        {/* Personalized empathetic sentence demonstrating genuine understanding */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28 }}
          className="text-[15px] sm:text-[16px] font-bold text-gray-700 dark:text-gray-300 m-0 leading-relaxed pt-1"
        >
          {sentence}
        </motion.p>

        {/* Follow-up promise */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.38 }}
          className="text-[17px] sm:text-[20px] font-black text-blue-600 dark:text-blue-400 m-0 pt-1"
        >
          {followUp}
        </motion.p>

        {/* 3-Second Auto-advance progress indicator */}
        <div className="pt-4 flex flex-col items-center gap-1.5">
          <div className="w-24 h-1 rounded-full bg-gray-100 dark:bg-white/10 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 3.0, ease: 'linear' }}
              className="h-full bg-blue-600 dark:bg-blue-400"
            />
          </div>
          <span className="text-[11px] font-medium text-gray-400 dark:text-gray-400">
            در حال انتقال خودکار... یا روی صفحه بزن
          </span>
        </div>
      </div>
    </motion.div>
  )
}
