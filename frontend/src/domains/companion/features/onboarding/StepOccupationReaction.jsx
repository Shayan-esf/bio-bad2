import { useEffect } from 'react'
import { motion } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'

export const OCCUPATION_REACTIONS = {
  student: {
    tag: 'سرت با درس گرمه',
    title: 'هم درس،',
    subtitle: 'هم تمرین.',
    desc: 'جلسه‌های کوتاه و بدون وسیله؛ توی هر فاصله‌ای جا می‌شن.',
    pose: 'wearing_glasses',
  },
  desk_job: {
    tag: 'نشستن طولانی',
    title: 'رفع خستگی،',
    subtitle: 'رهایی گردن و کمر.',
    desc: 'حرکات اصلاحی و کششی ضدقوز برای بازگرداندن طراوت به ستون فقراتت.',
    pose: 'standing',
  },
  physical_job: {
    tag: 'فشار مداوم روی پاها',
    title: 'ریکاوری عضلات،',
    subtitle: 'انرژی پایدار.',
    desc: 'کاهش خستگی مفاصل با تمرینات بدون فشار سنگین برای راحتی کار روزانه‌ات.',
    pose: 'standing',
  },
  business_owner: {
    tag: 'ذهن پرمشغله',
    title: 'بیشترین بازدهی،',
    subtitle: 'در کمترین زمان.',
    desc: 'تمرین‌های فوق‌سریع و باکیفیت هماهنگ با مشغله‌های مهم مدیریتت.',
    pose: 'shy_thinking',
  },
  homemaker: {
    tag: 'تلاش بی‌وقفه در خانه',
    title: 'وقت طلایی،',
    subtitle: 'فقط برای خودت.',
    desc: 'جلسات دلنشین و شاداب خانگی بدون نیاز به وسایل باشگاهی.',
    pose: 'holding_heart',
  },
  shift_worker: {
    tag: 'ساعات خواب متغیر',
    title: 'برنامه شناور،',
    subtitle: 'سازگار با ریتمت.',
    desc: 'هر موقع از ۲۴ ساعت که فرصت داشتی، مربی با برنامه حاضر منتظرته.',
    pose: 'standing',
  },
  retired: {
    tag: 'روزگار تجربه و آرامش',
    title: 'سلامت مفاصل،',
    subtitle: 'سرزندگی مداوم.',
    desc: 'تمرینات سبک، اصولی و کنترل‌شده برای حفظ تعادل و شادابی کامل بدن.',
    pose: 'standing',
  },
  job_seeker: {
    tag: 'شروع یک تحول نو',
    title: 'انرژی مثبت،',
    subtitle: 'نظم ذهن و بدن.',
    desc: 'ورزش روزانه بهترین محرک برای ساخت اعتمادبه‌نفس و آمادگی کامل فرصت‌هاست.',
    pose: 'standing',
  },
  life_transition: {
    tag: 'فصل نوین زندگی',
    title: 'قدم‌های آرام،',
    subtitle: 'پیشرفت مطمئن.',
    desc: 'برنامه‌ای صبورانه و انعطاف‌پذیر که دقیقاً در چارچوب روزهای جدیدت می‌نشیند.',
    pose: 'holding_heart',
  },
  other: {
    tag: 'ریتم شخصی تو',
    title: 'طراحی اختصاصی،',
    subtitle: 'برای روزهای تو.',
    desc: 'برنامه‌ای منعطف که خودش را مو‌به‌مو با شیوه و سبک کار تو تطبیق می‌دهد.',
    pose: 'standing',
  },
}

export default function StepOccupationReaction({
  occupation = 'student',
  onNext,
}) {
  const data = OCCUPATION_REACTIONS[occupation] || OCCUPATION_REACTIONS.student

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
      className="w-full flex-1 flex flex-col items-center justify-center text-center cursor-pointer select-none py-3"
      style={{ direction: 'rtl' }}
    >
      <div className="space-y-3 max-w-sm px-2">
        {/* Sub-label tag matching Image 17 */}
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-[12px] sm:text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0"
        >
          {data.tag}
        </motion.p>

        {/* Main Headline: "هم درس،" */}
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-[34px] sm:text-[42px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight"
        >
          {data.title}
        </motion.h1>

        {/* Subtitle: "هم تمرین." */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-[26px] sm:text-[32px] font-black text-gray-400 dark:text-gray-400 m-0 leading-snug"
        >
          {data.subtitle}
        </motion.p>

        {/* Tailored description: "جلسه‌های کوتاه و بدون وسیله؛ توی هر فاصله‌ای جا می‌شن." */}
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-[14px] sm:text-[15px] font-bold text-gray-500 dark:text-gray-400 m-0 pt-2 leading-relaxed"
        >
          {data.desc}
        </motion.p>

        {/* Bottom hint matching Image 17 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="pt-4 flex flex-col items-center gap-1 text-blue-600 dark:text-blue-400"
        >
          <div className="flex items-center gap-1 text-[14px] font-bold">
            <span>ادامه</span>
            <Icon name="chevron-left" size={16} />
          </div>
          <span className="text-[11px] font-medium text-gray-400 dark:text-gray-400">
            هر جای صفحه بزن
          </span>
        </motion.div>
      </div>
    </motion.div>
  )
}
