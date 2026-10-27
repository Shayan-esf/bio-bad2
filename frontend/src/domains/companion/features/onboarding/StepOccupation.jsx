import { motion } from 'framer-motion'

export const OCCUPATION_OPTIONS = [
  { id: 'student', label: 'دانش‌آموز یا دانشجو' },
  { id: 'desk_job', label: 'کارمند پشت میز' },
  { id: 'physical_job', label: 'کار ایستاده یا فیزیکی' },
  { id: 'business_owner', label: 'صاحب کسب‌وکار' },
  { id: 'homemaker', label: 'خانه‌دار' },
  { id: 'shift_worker', label: 'شیفتی' },
  { id: 'retired', label: 'بازنشسته' },
  { id: 'job_seeker', label: 'دنبال فرصت تازه‌ام' },
  { id: 'life_transition', label: 'مرحلهٔ تازه‌ای از زندگی' },
  { id: 'other', label: 'یه چیز دیگه' },
]

export default function StepOccupation({
  occupation = 'student',
  onSelectOccupation,
  palette,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="w-full flex flex-col items-center text-center space-y-3"
      style={{ direction: 'rtl' }}
    >
      {/* Sub-label tag */}
      <span className="text-[12px] font-bold text-gray-400 dark:text-gray-400 tracking-wide">
        کمی دربارهٔ تو
      </span>

      {/* Main Headline */}
      <h1 className="text-[28px] sm:text-[34px] font-black text-gray-900 dark:text-white tracking-tight m-0">
        کارت چیه؟
      </h1>

      {/* Subtitle */}
      <p className="text-[13px] sm:text-[14px] font-bold text-gray-400 dark:text-gray-400 m-0 pb-1">
        برای اینکه برنامه با وقتت جور باشه.
      </p>

      {/* 2-Column Grid of 10 Options matching Image 16 */}
      <div className="grid grid-cols-2 gap-2.5 pt-2 w-full max-w-sm">
        {OCCUPATION_OPTIONS.map((item) => {
          const isSelected = occupation === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectOccupation(item.id)}
              className={`py-3 px-2 rounded-full font-bold text-[12.5px] sm:text-[13.5px] transition-all cursor-pointer shadow-xs active:scale-95 text-center truncate ${
                isSelected
                  ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 font-black shadow-md'
                  : 'bg-gray-100 hover:bg-gray-200 dark:bg-white/10 dark:hover:bg-white/15 text-gray-800 dark:text-gray-200'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}
