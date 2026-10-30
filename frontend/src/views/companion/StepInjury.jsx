import { motion } from 'framer-motion'
import { beep } from '@app/lib/sound.js'
import {
  INJURY_ZONES,
  toggleInjuryZone,
  isInjuryZoneSelected,
} from '@domains/companion/lib/injury-zones.js'
import InjuryBodyMap from './components/InjuryBodyMap.jsx'

export { INJURY_ZONES } from '@domains/companion/lib/injury-zones.js'

export default function StepInjury({
  injuries = [],
  onInjuriesChange,
  palette,
}) {
  const selected = Array.isArray(injuries) ? injuries : []

  const toggleZone = (id) => {
    try {
      beep(true, 820, 0.04, 0)
    } catch {}

    onInjuriesChange(toggleInjuryZone(selected, id))
  }

  const isSelected = (id) => isInjuryZoneSelected(selected, id)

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
      <p className="text-[13px] font-bold text-gray-400 dark:text-gray-400 m-0 mb-1 tracking-wide">
        سلامت اول
      </p>

      {/* 2. Main Question */}
      <h1 className="text-[30px] sm:text-[36px] font-black text-gray-900 dark:text-white tracking-tight m-0 mb-3 leading-tight">
        اخیراً آسیب‌دیدگی داشتی؟
      </h1>

      <InjuryBodyMap onToggleZone={toggleZone} isZoneSelected={isSelected} />

      {/* 4. Pill Buttons Grid */}
      <div className="w-full max-w-sm flex flex-col items-center gap-2 mt-2 px-1">
        {/* Row 1: هیچ‌کدوم | شانه | آرنج | مچ دست */}
        <div className="flex items-center justify-center gap-2 w-full flex-wrap">
          {['none', 'shoulder', 'elbow', 'wrist'].map((id) => {
            const zone = INJURY_ZONES.find((z) => z.id === id)
            const active = isSelected(id)
            return (
              <motion.button
                key={id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleZone(id)}
                className={`py-2.5 px-4 rounded-full font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs ${
                  active
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-sm'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
                }`}
              >
                {zone.label}
              </motion.button>
            )
          })}
        </div>

        {/* Row 2: زانو | مچ پا | کمر | گردن */}
        <div className="flex items-center justify-center gap-2 w-full flex-wrap">
          {['knee', 'ankle', 'lower_back', 'neck'].map((id) => {
            const zone = INJURY_ZONES.find((z) => z.id === id)
            const active = isSelected(id)
            return (
              <motion.button
                key={id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleZone(id)}
                className={`py-2.5 px-4 rounded-full font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs ${
                  active
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-sm'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
                }`}
              >
                {zone.label}
              </motion.button>
            )
          })}
        </div>

        {/* Row 3: لگن */}
        <div className="flex items-center justify-center gap-2 w-full">
          {['pelvis'].map((id) => {
            const zone = INJURY_ZONES.find((z) => z.id === id)
            const active = isSelected(id)
            return (
              <motion.button
                key={id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => toggleZone(id)}
                className={`py-2.5 px-5 rounded-full font-black text-[13px] sm:text-[14px] transition-all cursor-pointer shadow-xs ${
                  active
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-sm'
                    : 'bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-white/15'
                }`}
              >
                {zone.label}
              </motion.button>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}
