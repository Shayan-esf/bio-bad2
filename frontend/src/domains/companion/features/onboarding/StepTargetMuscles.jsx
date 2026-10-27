import { motion } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import { beep } from '../../../../lib/app/sound.js'

export const TARGET_MUSCLES = [
  {
    id: 'abs',
    label: 'شکم',
    iconPath: (
      <path
        d="M 14 6 C 14 6, 26 6, 26 6 C 28 6, 30 10, 30 20 C 30 30, 28 34, 26 34 L 14 34 C 12 34, 10 30, 10 20 C 10 10, 12 6, 14 6 Z M 20 8 L 20 32 M 13 14 L 27 14 M 13 20 L 27 20 M 13 26 L 27 26"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    ),
  },
  {
    id: 'chest',
    label: 'سینه',
    iconPath: (
      <path
        d="M 6 16 C 10 10, 16 10, 20 15 C 24 10, 30 10, 34 16 C 35 24, 26 30, 20 28 C 14 30, 5 24, 6 16 Z M 20 15 L 20 28 M 10 19 Q 15 23 19 21 M 30 19 Q 25 23 21 21"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    ),
  },
  {
    id: 'legs',
    label: 'پا',
    iconPath: (
      <path
        d="M 12 6 L 14 20 L 12 34 M 28 6 L 26 20 L 28 34 M 14 18 C 18 20, 22 20, 26 18 M 12 26 C 16 28, 16 32, 11 34 M 28 26 C 24 28, 24 32, 29 34"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    ),
  },
  {
    id: 'all',
    label: 'کل بدن',
    iconPath: (
      <g>
        <circle cx="20" cy="9" r="4.5" stroke="currentColor" strokeWidth="2" fill="none" />
        <path
          d="M 11 16 L 20 17 L 29 16 M 20 17 L 20 26 M 20 26 L 14 35 M 20 26 L 26 35"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="20" r="14" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
      </g>
    ),
  },
  {
    id: 'arms',
    label: 'بازو',
    iconPath: (
      <path
        d="M 8 26 C 8 20, 12 14, 18 14 C 24 14, 26 18, 28 20 C 31 16, 33 16, 32 23 C 31 28, 26 31, 20 31 C 13 31, 8 29, 8 26 Z M 16 16 C 19 12, 25 13, 27 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    ),
  },
  {
    id: 'glutes',
    label: 'باسن',
    iconPath: (
      <path
        d="M 10 14 C 10 24, 18 28, 20 27 C 22 28, 30 24, 30 14 C 30 10, 24 8, 20 9 C 16 8, 10 10, 10 14 Z M 20 9 L 20 27 M 13 18 Q 17 22 20 20 M 27 18 Q 23 22 20 20"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    ),
  },
  {
    id: 'shoulders_back',
    label: 'سرشانه و پشت',
    iconPath: (
      <path
        d="M 6 15 C 10 10, 16 12, 20 14 C 24 12, 30 10, 34 15 C 32 22, 26 27, 20 28 C 14 27, 8 22, 6 15 Z M 11 14 L 14 24 M 29 14 L 26 24 M 20 14 L 20 28"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
    ),
  },
]

export function getMusclesSynthesis(selected = ['all']) {
  if (!selected || selected.length === 0 || selected.includes('all')) {
    return {
      title: 'رشد و تعادل یکدست تمام عضلات',
      subtitle: 'ترکیب حرکات چندمفصلی برای فرم‌دهی و قدرت کامل سراسر بدن.',
    }
  }

  const map = {
    abs: 'میان‌تنه و شکم',
    chest: 'عضلات سینه',
    legs: 'پاها و ران',
    arms: 'بازو و ساعد',
    glutes: 'عضلات باسن و پشت پا',
    shoulders_back: 'سرشانه و زیربغل',
  }

  if (selected.length === 1) {
    const name = map[selected[0]] || 'این بخش'
    return {
      title: `تمرکز ویژه روی ${name}`,
      subtitle: `تعداد ست‌ها و تنوع حرکتی اختصاصی برای رسیدن به اوج فرم ${name}.`,
    }
  }

  const name1 = map[selected[0]] || selected[0]
  const name2 = map[selected[1]] || selected[1]
  return {
    title: `اولویت: ${name1} و ${name2}`,
    subtitle: 'تمریناتی متمرکز و هماهنگ در این دو بخش برای تقارن و قدرت بدنی ایده‌آل.',
  }
}

export default function StepTargetMuscles({
  targetMuscles = ['all'],
  onMusclesChange,
  palette,
}) {
  const currentSelected = Array.isArray(targetMuscles)
    ? targetMuscles
    : [targetMuscles]

  const synthesis = getMusclesSynthesis(currentSelected)

  const handleToggle = (id) => {
    let next = []
    if (id === 'all') {
      next = ['all']
    } else {
      const withoutAll = currentSelected.filter((m) => m !== 'all')
      if (withoutAll.includes(id)) {
        next = withoutAll.filter((m) => m !== id)
        if (next.length === 0) next = ['all']
      } else {
        if (withoutAll.length >= 2) {
          next = [withoutAll[1], id]
        } else {
          next = [...withoutAll, id]
        }
      }
    }

    onMusclesChange(next)
    try {
      beep(true, 860, 0.04, 0)
    } catch {}
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-center text-center px-1 select-none"
      style={{ direction: 'rtl' }}
    >
      {/* Title */}
      <h2 className="text-[23px] sm:text-[27px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
        کجای بدنت رو قوی‌تر کنیم؟
      </h2>

      {/* Subtitle */}
      <p className="text-[13px] sm:text-[14px] font-medium text-gray-500 dark:text-gray-400 m-0 mb-4">
        تا دو بخش رو انتخاب کن.
      </p>

      {/* Muscle Cards Grid */}
      <div className="w-full max-w-sm grid grid-cols-3 gap-2.5 sm:gap-3 px-1">
        {TARGET_MUSCLES.map((muscle, idx) => {
          const isSelected = currentSelected.includes(muscle.id)
          const isLastAndOdd = idx === TARGET_MUSCLES.length - 1

          return (
            <motion.button
              key={muscle.id}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => handleToggle(muscle.id)}
              className={`relative flex flex-col items-center justify-center p-3 rounded-2xl border transition-all cursor-pointer ${
                isLastAndOdd ? 'col-span-3 sm:col-span-1 max-w-[130px] mx-auto w-full' : ''
              } ${
                isSelected
                  ? 'border-transparent text-white shadow-md'
                  : 'bg-white dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 hover:border-gray-300 dark:hover:border-white/20'
              }`}
              style={
                isSelected
                  ? {
                      backgroundColor: palette?.primary || '#2563EB',
                      boxShadow: `0 8px 18px -4px ${palette?.glow || '#60A5FA'}55`,
                    }
                  : undefined
              }
            >
              {/* Selected Checkmark Badge */}
              {isSelected && (
                <div className="absolute top-1.5 left-1.5 w-4 h-4 rounded-full bg-white text-blue-600 flex items-center justify-center shadow-xs">
                  <Icon name="check" size={11} strokeWidth={3} />
                </div>
              )}

              {/* Anatomy Icon SVG */}
              <svg
                viewBox="0 0 40 40"
                className={`w-9 h-9 mb-1.5 transition-colors ${
                  isSelected ? 'text-white' : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {muscle.iconPath}
              </svg>

              {/* Label */}
              <span className="text-[13px] sm:text-[14px] font-black leading-tight">
                {muscle.label}
              </span>
            </motion.button>
          )
        })}
      </div>

      {/* Reactive Synthesis Note */}
      <motion.div
        key={currentSelected.join('-')}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mt-4 px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5 max-w-sm text-center"
      >
        <p className="text-[12px] sm:text-[13px] font-black text-gray-800 dark:text-white m-0">
          {synthesis.title}
        </p>
        <p className="text-[11px] sm:text-[12px] font-medium text-gray-500 dark:text-gray-400 m-0 mt-0.5 leading-snug">
          {synthesis.subtitle}
        </p>
      </motion.div>
    </motion.div>
  )
}
