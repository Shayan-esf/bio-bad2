import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { beep } from '@app/lib/sound.js'

// The bottom action bar: the age and duration steppers own their +/- buttons, the rest of the
// steps either drive themselves or fall back to a single continue pill.
export default function OnboardingControls({
  step,
  age,
  workoutDuration,
  voiceEnabled,
  palette,
  name,
  onNext,
  onAgeChange,
  onDurationChange,
}) {
  return (
    <div className="w-full max-w-md mx-auto p-4 pb-8 sm:pb-6">
      {step === 3 ? (
        /* Step 3: Age Bottom Bar: [-] [ادامه] [+] */
        <div className="flex items-center justify-between gap-3 w-full" dir="ltr">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              const newAge = Math.max(12, (age || 36) - 1)
              onAgeChange(newAge)
              try { beep(voiceEnabled, 820, 0.04, 0) } catch {}
            }}
            className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/15 text-gray-800 dark:text-white transition-colors cursor-pointer shadow-sm active:scale-95"
            aria-label="کاهش سن"
            title="کاهش سن"
          >
            <Icon name="minus" size={22} />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={onNext}
            className="flex-1 h-14 py-4 px-6 rounded-full font-black text-[16px] text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
            style={{ backgroundColor: palette.primary }}
          >
            <span>ادامه</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              const newAge = Math.min(90, (age || 36) + 1)
              onAgeChange(newAge)
              try { beep(voiceEnabled, 1040, 0.04, 0) } catch {}
            }}
            className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/15 text-gray-800 dark:text-white transition-colors cursor-pointer shadow-sm active:scale-95"
            aria-label="افزایش سن"
            title="افزایش سن"
          >
            <Icon name="plus" size={22} />
          </motion.button>
        </div>
      ) : step === 22 ? (
        /* Step 22: Workout Duration Bottom Bar: [-] [ادامه] [+] (Matching Image 3!) */
        <div className="flex items-center justify-between gap-3 w-full" dir="ltr">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              const newDuration = Math.max(15, (workoutDuration || 60) - 5)
              onDurationChange(newDuration)
              try { beep(voiceEnabled, 780, 0.04, 0) } catch {}
            }}
            className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/15 text-gray-800 dark:text-white transition-colors cursor-pointer shadow-sm active:scale-95"
            aria-label="کاهش زمان"
            title="کاهش زمان"
          >
            <Icon name="minus" size={22} />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={onNext}
            className="flex-1 h-14 py-4 px-6 rounded-full font-black text-[16px] text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
            style={{ backgroundColor: palette.primary }}
          >
            <span>ادامه</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              const newDuration = Math.min(120, (workoutDuration || 60) + 5)
              onDurationChange(newDuration)
              try { beep(voiceEnabled, 1020, 0.04, 0) } catch {}
            }}
            className="w-14 h-14 shrink-0 rounded-full flex items-center justify-center bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/15 text-gray-800 dark:text-white transition-colors cursor-pointer shadow-sm active:scale-95"
            aria-label="افزایش زمان"
            title="افزایش زمان"
          >
            <Icon name="plus" size={22} />
          </motion.button>
        </div>
      ) : step === 16 ||
          step === 18 ||
          step === 23 ||
          step === 27 ||
          step === 29 ||
          step === 30 ||
          step === 31 ||
          step === 32 ||
          step === 33 ||
          step === 34 ||
          step === 35 ||
          step === 36 ||
          step === 37 ||
          step === 38 ||
          step === 39 ||
          step === 40 ||
          step === 41 ||
          step === 42 ||
          step === 43 ||
          step === 44 ||
          step === 45 ||
          step === 46 ||
          step === 47 ||
          step >= 49 ? (
        /* Steps with internal auto-advance or dedicated buttons */
        null
      ) : step === 5 ||
        step === 6 ||
        step === 7 ||
        step === 15 ||
        step === 20 ||
        step === 25 ||
        step === 26 ||
        step === 28 ||
        step === 48 ? (
        /* Selection steps have direct pill buttons, but provide fallback continue button */
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={onNext}
          className="w-full py-4 px-6 rounded-full font-black text-[16px] text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
          style={{ backgroundColor: palette.primary }}
        >
          <span>ادامه</span>
        </motion.button>
      ) : step === 13 ? (
        /* Step 13: "بزن بریم" button matching Image 12 */
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={onNext}
          className="w-full py-4 px-6 rounded-full font-black text-[16px] text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
          style={{ backgroundColor: palette.primary }}
        >
          <span>بزن بریم</span>
        </motion.button>
      ) : (
        /* Default Single Continue Button */
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={onNext}
          className="w-full py-4 px-6 rounded-full font-black text-[16px] text-white shadow-lg shadow-blue-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
          style={{ backgroundColor: palette.primary }}
        >
          <span>
            {step === 52
              ? `شروع همراهی با ${name}`
              : step === 51
              ? 'مرحله بعد'
              : 'ادامه'}
          </span>
        </motion.button>
      )}
    </div>
  )
}
