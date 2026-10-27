import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { beep } from '../../../../lib/app/sound.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function StepPlanOverview({
  name = 'فندق',
  currentWeight = 139,
  targetWeight = 119,
  weightLossPace = 500,
  workoutDays = 4,
  workoutDuration = 60,
  targetReward = 'gift',
  feelings = ['confidence', 'energy'],
  onNext,
  palette,
}) {
  const cWeight = Number(currentWeight) || 139
  const tWeight = Number(targetWeight) || 119
  const weightDiff = Math.max(5, cWeight - tWeight)
  const pace = Math.max(100, Number(weightLossPace) || 500)
  const totalWeeks = Math.max(4, Math.round((weightDiff * 1000) / pace))

  // Estimate Persian target month e.g. "۱۰ شهریور"
  const targetDate = new Date()
  targetDate.setDate(targetDate.getDate() + totalWeeks * 7)
  const persianMonths = [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
  ]
  const targetMonthName = persianMonths[(targetDate.getMonth() + 2) % 12]
  const targetDay = ((targetDate.getDate() % 28) + 1)

  // Intermediate points
  const mid1 = (cWeight - (weightDiff * 0.45)).toFixed(1)
  const mid2 = (cWeight - (weightDiff * 0.65)).toFixed(1)

  const rewardTitles = {
    trip: 'سفر یا تفریح خاص',
    gift: 'هدیه‌ای که مدتیه می‌خوام بخرم',
    clothes: 'لباس جدید با سایز دلخواهم',
    party: 'یک جشن یا شام عالی با دوستان',
  }

  const handleNext = () => {
    try {
      beep(true, 880, 0.05, 0)
    } catch {}
    if (onNext) onNext()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center select-none px-4 pb-24 text-right"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Header Section */}
      <div className="w-full flex flex-col items-center text-center mt-1 mb-4">
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
          بر اساس جواب‌های تو
        </p>
        <h1 className="text-[32px] sm:text-[38px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight">
          برنامهٔ {name} آماده‌ست.
        </h1>
      </div>

      {/* 2. Trajectory Card (Matching Image 33 & 34) */}
      <div className="w-full max-w-sm bg-white dark:bg-gray-800/90 rounded-3xl p-5 border border-gray-100 dark:border-white/10 shadow-sm mb-4">
        <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1">
          به احتمال زیاد
        </p>
        <h2 className="text-[20px] sm:text-[22px] font-black text-gray-900 dark:text-white m-0 leading-snug">
          تا{' '}
          <span className="text-blue-600 dark:text-blue-400">
            {toPersianDigits(targetDay)} {targetMonthName}
          </span>{' '}
          به{' '}
          <span className="text-blue-600 dark:text-blue-400">
            {toPersianDigits(tWeight.toFixed(1))} کیلو
          </span>{' '}
          می‌رسی!
        </h2>

        {/* Trajectory Curve SVG */}
        <div className="w-full h-44 my-3 relative flex items-center justify-center">
          <svg viewBox="0 0 320 160" className="w-full h-full overflow-visible" fill="none">
            <defs>
              <linearGradient id="chartFillGrad" x1="160" y1="20" x2="160" y2="150" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Dotted target guide line at bottom */}
            <line x1="30" y1="130" x2="290" y2="130" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 4" />

            {/* Shaded Area under Curve */}
            <path
              d="M 290 35 C 220 40, 160 90, 80 130 L 80 150 L 290 150 Z"
              fill="url(#chartFillGrad)"
            />

            {/* Main Smooth Trajectory Curve */}
            <path
              d="M 290 35 C 220 40, 160 90, 80 130"
              stroke="#3B82F6"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Milestone Point 1 (Start - Right): Red Dot */}
            <circle cx="290" cy="35" r="7" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2.5" className="drop-shadow-sm" />
            <text x="290" y="16" textAnchor="middle" fill="#64748B" fontSize="10" fontWeight="bold">
              امروز
            </text>
            <text x="290" y="27" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="900">
              {toPersianDigits(cWeight.toFixed(1))} کیلو
            </text>

            {/* Milestone Point 2: Purple Dot */}
            <circle cx="205" cy="62" r="5" fill="#8B5CF6" stroke="#FFFFFF" strokeWidth="2" className="drop-shadow-sm" />
            <text x="205" y="52" textAnchor="middle" fill="#0F172A" fontSize="9.5" fontWeight="800">
              {toPersianDigits(mid1)} کیلو
            </text>

            {/* Milestone Point 3: Cyan/Blue Dot */}
            <circle cx="140" cy="98" r="5" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="2" className="drop-shadow-sm" />
            <text x="140" y="88" textAnchor="middle" fill="#0F172A" fontSize="9.5" fontWeight="800">
              {toPersianDigits(mid2)} کیلو
            </text>

            {/* Milestone Point 4 (Goal - Far Left): Target Badge Pill */}
            <g transform="translate(40, 102)">
              <rect x="-10" y="0" width="80" height="42" rx="12" fill="#2563EB" className="drop-shadow-md" />
              <text x="30" y="17" textAnchor="middle" fill="#93C5FD" fontSize="9" fontWeight="bold">
                {targetMonthName} {toPersianDigits(targetDay)}
              </text>
              <text x="30" y="32" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900">
                هدف {toPersianDigits(tWeight.toFixed(1))} کیلو
              </text>
            </g>
          </svg>
        </div>

        <p className="text-[12px] font-bold text-gray-400 dark:text-gray-400 text-center m-0 mt-2">
          این مسیر یه تخمینه؛ هرچی وزنت رو بیشتر ثبت کنی، دقیق‌تر می‌شه.
        </p>
      </div>

      {/* 3. Stat Cards Grid (Matching Images 33 & 34) */}
      <div className="w-full max-w-sm grid grid-cols-3 gap-2.5 mb-3">
        {/* Card 1: Calories (Solid Blue Card) */}
        <div className="bg-blue-600 rounded-2xl p-3 flex flex-col justify-between text-white shadow-sm min-h-[96px]">
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-[13px]">
            🔥
          </div>
          <div>
            <p className="text-[17px] font-black leading-none m-0 mb-1">
              {toPersianDigits('۴,۱۰۰')}
            </p>
            <p className="text-[10.5px] font-bold text-blue-100 leading-tight m-0">
              کیلوکالری در روز
            </p>
          </div>
        </div>

        {/* Card 2: Workouts (White Card) */}
        <div className="bg-white dark:bg-gray-800/90 border border-gray-100 dark:border-white/10 rounded-2xl p-3 flex flex-col justify-between text-gray-900 dark:text-white shadow-sm min-h-[96px]">
          <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center text-[13px]">
            🗓️
          </div>
          <div>
            <p className="text-[17px] font-black leading-none m-0 mb-1">
              {toPersianDigits(workoutDays)} جلسه
            </p>
            <p className="text-[10.5px] font-bold text-gray-400 dark:text-gray-400 leading-tight m-0">
              هر هفته، {toPersianDigits(workoutDuration)} دقیقه‌ای
            </p>
          </div>
        </div>

        {/* Card 3: Protein (White Card) */}
        <div className="bg-white dark:bg-gray-800/90 border border-gray-100 dark:border-white/10 rounded-2xl p-3 flex flex-col justify-between text-gray-900 dark:text-white shadow-sm min-h-[96px]">
          <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center text-[13px]">
            ⚡
          </div>
          <div>
            <p className="text-[17px] font-black leading-none m-0 mb-1">
              {toPersianDigits('۲۸۰')}
            </p>
            <p className="text-[10.5px] font-bold text-gray-400 dark:text-gray-400 leading-tight m-0">
              گرم پروتئین در روز
            </p>
          </div>
        </div>
      </div>

      {/* 4. Second Row Cards (Focus & Macro Donut) */}
      <div className="w-full max-w-sm grid grid-cols-2 gap-2.5 mb-3">
        {/* Card 4: Workout Focus */}
        <div className="bg-white dark:bg-gray-800/90 border border-gray-100 dark:border-white/10 rounded-3xl p-4 flex flex-col justify-between shadow-sm">
          <div>
            <p className="text-[11px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-0.5">
              تمرکز
            </p>
            <h3 className="text-[16px] font-black text-gray-900 dark:text-white m-0">
              کل بدن
            </h3>
          </div>

          {/* Coach Gordol Muscle Pose Avatar */}
          <div className="w-full flex items-center justify-center my-2">
            <svg viewBox="0 0 100 90" className="w-20 h-20 overflow-visible" fill="none">
              <path
                d="M 50 20 C 65 20, 72 35, 68 55 C 64 68, 56 75, 50 75 C 44 75, 36 68, 32 55 C 28 35, 35 20, 50 20 Z"
                fill="#3B82F6"
              />
              <path d="M 32 40 C 20 40, 18 55, 26 62" stroke="#2563EB" strokeWidth="8" strokeLinecap="round" />
              <path d="M 68 40 C 80 40, 82 55, 74 62" stroke="#2563EB" strokeWidth="8" strokeLinecap="round" />
              <circle cx="45" cy="40" r="3" fill="#0F172A" />
              <circle cx="55" cy="40" r="3" fill="#0F172A" />
              <path d="M 46 48 Q 50 51 54 48" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>

          {/* Intensity Tag */}
          <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-white/5 rounded-xl px-2.5 py-1.5 self-start">
            <span className="text-[11px] font-black text-gray-800 dark:text-gray-200">
              شدت چالشی
            </span>
            <div className="flex items-center gap-0.5" dir="ltr">
              <div className="w-1 h-3 rounded-full bg-blue-600" />
              <div className="w-1 h-3 rounded-full bg-blue-600" />
              <div className="w-1 h-3 rounded-full bg-blue-600" />
            </div>
          </div>
        </div>

        {/* Card 5: Nutrition & Macro Donut */}
        <div className="bg-white dark:bg-gray-800/90 border border-gray-100 dark:border-white/10 rounded-3xl p-4 flex flex-col justify-between shadow-sm">
          <div>
            <p className="text-[11px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-0.5">
              تغذیه
            </p>
            <h3 className="text-[16px] font-black text-gray-900 dark:text-white m-0">
              سهم کالری
            </h3>
          </div>

          {/* SVG Donut Ring */}
          <div className="w-full flex items-center justify-center my-1">
            <svg viewBox="0 0 100 100" className="w-20 h-20 -rotate-90">
              {/* Segment 1: Protein (27%) - Black */}
              <circle
                cx="50"
                cy="50"
                r="36"
                fill="none"
                stroke="#0F172A"
                strokeWidth="14"
                strokeDasharray="61 226"
                strokeDashoffset="0"
              />
              {/* Segment 2: Carbs (48%) - Blue */}
              <circle
                cx="50"
                cy="50"
                r="36"
                fill="none"
                stroke="#3B82F6"
                strokeWidth="14"
                strokeDasharray="108 226"
                strokeDashoffset="-61"
              />
              {/* Segment 3: Fat (25%) - Light Blue */}
              <circle
                cx="50"
                cy="50"
                r="36"
                fill="none"
                stroke="#93C5FD"
                strokeWidth="14"
                strokeDasharray="57 226"
                strokeDashoffset="-169"
              />
            </svg>
          </div>

          {/* Legend */}
          <div className="flex flex-col gap-1 text-[10.5px] font-black text-gray-600 dark:text-gray-300">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#0F172A]" />
              <span>{toPersianDigits('۲۷٪')} پروتئین</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
              <span>{toPersianDigits('۴۸٪')} کربو</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#93C5FD]" />
              <span>{toPersianDigits('۲۵٪')} چربی</span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Bottom Card: User Motivation & Target Reward */}
      <div className="w-full max-w-sm bg-white dark:bg-gray-800/90 border border-gray-100 dark:border-white/10 rounded-3xl p-5 shadow-sm mb-4">
        <p className="text-[12px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-2">
          دلیل تو
        </p>

        {/* Motivation tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-[12px] font-black">
            اعتماد به نفس
          </span>
          <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-[12px] font-black">
            انرژی بالا
          </span>
          <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-[12px] font-black">
            سلامتی پایدار
          </span>
        </div>

        {/* Target Reward Box */}
        <div className="w-full bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-500/20 rounded-2xl p-3 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-amber-700 dark:text-amber-400 m-0 mb-0.5">
              وقتی رسیدی
            </p>
            <p className="text-[13px] font-black text-gray-900 dark:text-white m-0">
              {rewardTitles[targetReward] || 'هدیه‌ای که می‌خواستی بخری'}
            </p>
          </div>
          <div className="text-[22px]">
            🎁
          </div>
        </div>
      </div>

      {/* 6. Sticky Bottom Continue Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white via-white/95 to-transparent dark:from-gray-900 dark:via-gray-900/95 z-20 flex justify-center">
        <div className="w-full max-w-sm">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleNext}
            className="w-full h-14 rounded-2xl font-black text-[16px] text-white shadow-lg transition-all cursor-pointer flex items-center justify-center"
            style={{ backgroundColor: palette?.primary || '#2563EB' }}
          >
            ادامه
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}
