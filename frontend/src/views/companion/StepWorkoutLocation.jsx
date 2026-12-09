import { motion } from 'framer-motion'
import { beep } from '@app/lib/sound.js'
import { WorkoutLocationPicker } from '@domains/exercises/index.js'

export default function StepWorkoutLocation({
  workoutLocation = 'commercial_gym',
  availableEquipment = null,
  onLocationChange,
  onEquipmentChange,
  onNext,
  palette,
}) {
  const handleConfirm = () => {
    try {
      beep(true, 880, 0.05, 0)
    } catch {}
    onNext?.()
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-between text-center px-3 select-none space-y-4"
      style={{ direction: 'rtl' }}
    >
      <div className="space-y-1">
        <p className="text-[12px] font-bold text-[#0284C7] m-0">
          فیلتر هوشمند تجهیزات
        </p>
        <h2 className="text-[24px] sm:text-[28px] font-black text-gray-900 dark:text-white tracking-tight m-0 leading-tight">
          کجا تمرین می‌کنی؟
        </h2>
        <p className="text-[12.5px] font-medium text-gray-500 dark:text-gray-400 m-0">
          محل تمرین و وسایلت رو انتخاب کن تا کاتالوگ حرکات بر اساس اون فیلتر بشه.
        </p>
      </div>

      <WorkoutLocationPicker
        location={workoutLocation}
        equipment={availableEquipment}
        onLocationChange={onLocationChange}
        onEquipmentChange={onEquipmentChange}
        accentColor={palette?.primary || '#2563EB'}
      />

      <div className="w-full max-w-sm pt-1 pb-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={handleConfirm}
          className="w-full h-13 rounded-full font-black text-[15px] text-white shadow-lg transition-all cursor-pointer flex items-center justify-center"
          style={{ backgroundColor: palette?.primary || '#2563EB' }}
        >
          تایید و ادامه
        </motion.button>
      </div>
    </motion.div>
  )
}
