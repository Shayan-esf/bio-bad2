import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { beep } from '@app/lib/sound.js'
import { TARGET_MUSCLES, getMusclesSynthesis } from '@domains/companion/lib/onboarding-data.jsx'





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
