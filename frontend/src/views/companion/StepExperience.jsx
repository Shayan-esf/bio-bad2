import { motion, AnimatePresence } from 'framer-motion'
import { beep } from '@app/lib/sound.js'
import { getCharacterMorph } from '@domains/companion/lib/character-morphs.js'
import { FITNESS_LEVELS, resolveFitnessLevel } from '@domains/companion/lib/fitness-levels.js'
import LevelSlider from './components/LevelSlider.jsx'
import ExperienceDuoIllustration from './components/ExperienceDuoIllustration.jsx'

export { FITNESS_LEVELS } from '@domains/companion/lib/fitness-levels.js'

export default function StepExperience({
  fitnessLevel = 'advanced',
  onSelectLevel,
  name = 'گردولک',
  gender = null,
  palette,
}) {
  const morph = getCharacterMorph(name)
  const isFemale = gender === 'female'

  const activeLevel = resolveFitnessLevel(fitnessLevel)

  const handleSelectIndex = (index) => {
    const selected = FITNESS_LEVELS[index]
    if (selected) {
      onSelectLevel(selected.id)
      try {
        beep(true, 750 + index * 180, 0.05, 0)
      } catch {}
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-center text-center select-none px-2"
      style={{ direction: 'rtl' }}
    >
      {/* 1. Sub-label Tag */}
      <motion.p
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide"
      >
        نقطهٔ شروع
      </motion.p>

      {/* 2. Main Question */}
      <h1 className="text-[30px] sm:text-[36px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-1 leading-tight">
        چقدر تجربه داری؟
      </h1>

      {/* 3. Subtitle */}
      <p className="text-[13px] sm:text-[14px] font-medium text-gray-500 dark:text-gray-400 m-0 mb-2 max-w-xs leading-snug">
        دستگیره رو بکش. از همین‌جایی که هستی شروع می‌کنیم.
      </p>

      {/* 4. Interactive Duo Visual: Coach Gordol + Companion */}
      <ExperienceDuoIllustration activeLevel={activeLevel} morph={morph} isFemale={isFemale} />

      {/* 5. Dynamic State Card (Title & Subtitle) */}
      <div className="w-full max-w-sm flex flex-col items-center justify-center min-h-[64px] mb-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLevel.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-center"
          >
            <h2 className="text-[24px] sm:text-[28px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight">
              {activeLevel.title}
            </h2>
            <p className="text-[13px] sm:text-[14px] font-medium text-gray-500 dark:text-gray-400 m-0 mt-0.5">
              {activeLevel.desc}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <LevelSlider activeLevel={activeLevel} palette={palette} onSelectIndex={handleSelectIndex} />
    </motion.div>
  )
}
