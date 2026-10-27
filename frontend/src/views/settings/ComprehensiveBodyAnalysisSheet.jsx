import React, { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../components/ui/Icon.jsx'
import { toPersianDigits, PERSIAN_MONTHS } from '../../lib/i18n/persian-date.js'
import {
  profileOf,
  withProfileUpdated,
  calculateBMI,
  calculateBMR,
  FITNESS_GOALS,
  OCCUPATION_OPTIONS,
  GYM_MACHINES_OPTIONS,
  CHALLENGE_OPTIONS,
  EXPERIENCE_YEARS_OPTIONS,
  DAILY_ACTIVITY_INTENSITY_OPTIONS,
  DIETARY_STYLE_OPTIONS,
  WORKOUT_LOCATION_OPTIONS,
  ACCESSIBLE_EQUIPMENT_OPTIONS,
  MUSCLE_ZONES_FRONT,
  MUSCLE_ZONES_BACK,
  INJURY_BODY_CARDS,
  SUPPLEMENT_OPTIONS,
  BLOOD_TYPES,
  getFirstIncompleteStep,
  TOTAL_QUESTIONNAIRE_QUESTIONS,
  getQuestionnaireStats,
  PROGRESSIVE_TIERS,
} from '../../lib/profile/profile-model.js'
import HeightStadiometerRuler from '../../components/pickers/HeightStadiometerRuler.jsx'
import TactileWeightScaleDial from '../../components/pickers/TactileWeightScaleDial.jsx'
import CircadianSkyDial from '../../components/pickers/CircadianSkyDial.jsx'
import WorkoutDurationStopwatchDial from '../../components/pickers/WorkoutDurationStopwatchDial.jsx'
import { CharacterAvatar, AVATAR_CHARACTERS } from '../../lib/profile/avatar-bank.jsx'
import CompanionVisual from '../../domains/companion/components/CompanionVisual.jsx'
import { useCompanionStore } from '../../domains/companion/store/companion-store.js'
import { useStore } from '../../store/core/useStore.js'
import { buildTailoredTrialPlan, applyTrialPlanToStore } from '../../lib/workout/trial-plan.js'
import { grantProfileBonus } from '../../lib/subscription/subscription.js'
import BodyMeasurementMap from '../progress/components/BodyMeasurementMap.jsx'
import BodyMap from '../../components/charts/BodyMap.jsx'
import { readHealthProfile, readWorkoutHistory, requestHealthPermissions } from '../../lib/app/health-provider.js'
import { getPersianDate } from '../../lib/i18n/persian-date.js'
import { inferDeviceEnvironment } from '../../lib/app/device-environment.js'

// Mapping between BodyMap SVG slugs and questionnaire focus muscle IDs
const BODYMAP_SLUG_TO_FOCUS = {
  deltoids: 'shoulders',
  chest: 'chest',
  biceps: 'biceps',
  forearm: 'biceps',
  abs: 'abs',
  obliques: 'abs',
  serratus: 'abs',
  quadriceps: 'quads',
  adductors: 'quads',
  'hip-flexors': 'quads',
  calves: 'calves',
  tibialis: 'calves',
  trapezius: 'traps',
  'upper-back': 'traps',
  lats: 'lats',
  triceps: 'triceps',
  'lower-back': 'lower_back',
  gluteal: 'glutes',
  hamstring: 'hamstrings',
}

const FOCUS_TO_BODYMAP_SLUGS = {
  shoulders: ['deltoids'],
  chest: ['chest'],
  biceps: ['biceps', 'forearm'],
  abs: ['abs', 'obliques', 'serratus'],
  quads: ['quadriceps', 'adductors', 'hip-flexors'],
  calves: ['calves', 'tibialis'],
  calves_back: ['calves', 'tibialis'],
  traps: ['trapezius', 'upper-back'],
  lats: ['lats'],
  triceps: ['triceps'],
  lower_back: ['lower-back'],
  glutes: ['gluteal'],
  hamstrings: ['hamstring'],
}

/**
 * Expandable Circadian Time Picker with Presets and Steppers
 */
function TimePickerField({ label, icon, iconTint, value, onChange, presets, isOpen, onToggle }) {
  const [val, setVal] = useState(value || '07:00')
  useEffect(() => {
    if (value) setVal(value)
  }, [value])

  const [hStr, mStr] = (val || '07:00').split(':')
  const hNum = parseInt(hStr, 10) || 0
  const mNum = parseInt(mStr, 10) || 0

  const adjustHour = delta => {
    const nextH = (hNum + delta + 24) % 24
    const newTime = `${String(nextH).padStart(2, '0')}:${String(mNum).padStart(2, '0')}`
    setVal(newTime)
    onChange(newTime)
  }

  const adjustMinute = delta => {
    const nextM = (mNum + delta + 60) % 60
    const newTime = `${String(hNum).padStart(2, '0')}:${String(nextM).padStart(2, '0')}`
    setVal(newTime)
    onChange(newTime)
  }

  const pickPreset = p => {
    setVal(p)
    onChange(p)
  }

  return (
    <div className="p-3.5 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-2 text-start transition-all">
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        className="flex items-center justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-2.5">
          <span
            className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0"
            style={{ background: `${iconTint}20`, color: iconTint }}
          >
            <Icon name={icon} style={{ fontSize: 16 }} />
          </span>
          <div>
            <div className="text-[11px] font-bold text-[var(--label-3)]">{label}</div>
            <div className="text-[18px] font-black font-mono text-[var(--label)] tabular-nums">
              {toPersianDigits(val)}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[11.5px] font-black text-[#0284C7] dark:text-sky-400 bg-[#0284C7]/10 px-2.5 py-1 rounded-xl">
          <span>{isOpen ? 'بستن' : 'تغییر'}</span>
          <Icon name={isOpen ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 11 }} />
        </div>
      </div>

      {isOpen && (
        <div className="pt-2.5 border-t border-black/5 dark:border-white/10 space-y-3">
          {/* Quick Presets */}
          <div>
            <div className="text-[10px] text-[var(--label-3)] font-bold mb-1.5">میان‌برهای پیشنهادی:</div>
            <div className="flex flex-wrap gap-1.5">
              {presets.map(p => {
                const sel = val === p
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => pickPreset(p)}
                    className={`px-2.5 py-1 rounded-xl text-[11.5px] font-mono font-black cursor-pointer transition-all ${
                      sel
                        ? 'bg-[#0284C7] text-white shadow-xs'
                        : 'bg-[var(--surface-3)] text-[var(--label-2)] hover:bg-[var(--surface-card)]'
                    }`}
                  >
                    {toPersianDigits(p)}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Stepper Controls for Hour & Minute */}
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="p-2 rounded-2xl bg-[var(--surface-card)] space-y-1">
              <span className="text-[10px] text-[var(--label-3)] font-bold">تنظیم ساعت</span>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustHour(-1)}
                  className="w-7 h-7 rounded-lg bg-[var(--surface-3)] hover:bg-[var(--surface-2)] font-bold text-xs cursor-pointer flex items-center justify-center"
                >
                  -
                </button>
                <span className="font-mono font-black text-sm tabular-nums">
                  {toPersianDigits(String(hNum).padStart(2, '0'))}
                </span>
                <button
                  type="button"
                  onClick={() => adjustHour(+1)}
                  className="w-7 h-7 rounded-lg bg-[var(--surface-3)] hover:bg-[var(--surface-2)] font-bold text-xs cursor-pointer flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>

            <div className="p-2 rounded-2xl bg-[var(--surface-card)] space-y-1">
              <span className="text-[10px] text-[var(--label-3)] font-bold">تنظیم دقیقه</span>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => adjustMinute(-15)}
                  className="w-7 h-7 rounded-lg bg-[var(--surface-3)] hover:bg-[var(--surface-2)] font-bold text-xs cursor-pointer flex items-center justify-center"
                >
                  -
                </button>
                <span className="font-mono font-black text-sm tabular-nums">
                  {toPersianDigits(String(mNum).padStart(2, '0'))}
                </span>
                <button
                  type="button"
                  onClick={() => adjustMinute(+15)}
                  className="w-7 h-7 rounded-lg bg-[var(--surface-3)] hover:bg-[var(--surface-2)] font-bold text-xs cursor-pointer flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Direct Input & Close Button */}
          <div className="flex items-center justify-between pt-1">
            <input
              type="time"
              value={val}
              onChange={e => {
                if (e.target.value) {
                  setVal(e.target.value)
                  onChange(e.target.value)
                }
              }}
              className="text-[12px] font-mono px-2.5 py-1 rounded-xl bg-[var(--surface-3)] text-[var(--label)] border border-black/5 dark:border-white/5 cursor-pointer"
            />
            <button
              type="button"
              onClick={onToggle}
              className="px-3.5 py-1 rounded-xl bg-[#0284C7] text-white text-[11px] font-black cursor-pointer shadow-xs"
            >
              ثبت زمان
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// Re-export for external consumers
export { getFirstIncompleteStep }

export const MASCOT_OPTIONS = [
  { id: 'فندق', nameFa: 'فندق', desc: 'متوازن و باهوش', defaultColor: 'blue' },
  { id: 'گردولک', nameFa: 'گردولک', desc: 'تپل، بامزه و گرد', defaultColor: 'pink' },
  { id: 'لوبیا', nameFa: 'لوبیا', desc: 'کشیده، لاغر و قدی', defaultColor: 'mint' },
  { id: 'نخودی', nameFa: 'نخودی', desc: 'فسقلی و لپ‌گلی', defaultColor: 'cyan' },
  { id: 'تپلچه', nameFa: 'تپلچه', desc: 'تپل و پرانرژی', defaultColor: 'amber' },
  { id: 'بادوم', nameFa: 'بادوم', desc: 'نوک‌تیز و چابک', defaultColor: 'violet' },
]

export const MASCOT_COLORS = [
  { id: 'blue', labelFa: 'آبی', hex: '#2563EB' },
  { id: 'cyan', labelFa: 'فیروزه‌ای', hex: '#0891B2' },
  { id: 'violet', labelFa: 'بنفش', hex: '#7C3AED' },
  { id: 'pink', labelFa: 'صورتی', hex: '#DB2777' },
  { id: 'mint', labelFa: 'سبز نعنایی', hex: '#059669' },
  { id: 'amber', labelFa: 'انبه‌ای', hex: '#D97706' },
]

/**
 * Solar Hijri (شمسی) Birth Date Picker with year/month/day selectors and Persian age display
 */
export function PersianBirthDatePicker({ value, onChange }) {
  const parts = String(value || '1375/01/01').split('/')
  const initialYear = parseInt(parts[0], 10) || 1375
  const initialMonth = parseInt(parts[1], 10) || 1
  const initialDay = parseInt(parts[2], 10) || 1

  const [year, setYear] = useState(initialYear)
  const [month, setMonth] = useState(initialMonth)
  const [day, setDay] = useState(initialDay)
  const [showPicker, setShowPicker] = useState(false)

  useEffect(() => {
    const p = String(value || '').split('/')
    if (p.length === 3) {
      const y = parseInt(p[0], 10)
      const m = parseInt(p[1], 10)
      const d = parseInt(p[2], 10)
      if (y && m && d) {
        setYear(y)
        setMonth(m)
        setDay(d)
      }
    }
  }, [value])

  const handleAutofillBday = (raw) => {
    if (!raw) return
    try {
      const pd = getPersianDate(raw)
      if (pd?.year && pd?.month && pd?.day) {
        updateDate(pd.year, pd.month, pd.day)
      }
    } catch {}
  }

  const updateDate = (y, m, d) => {
    const formatted = `${y}/${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}`
    onChange(formatted)
  }

  const handleYearChange = y => {
    setYear(y)
    updateDate(y, month, day)
  }
  const handleMonthChange = m => {
    setMonth(m)
    updateDate(year, m, day)
  }
  const handleDayChange = d => {
    setDay(d)
    updateDate(year, month, d)
  }

  const approxAge = Math.max(10, Math.min(100, 1403 - year))
  const monthName = PERSIAN_MONTHS[month - 1] || 'فروردین'

  return (
    <div className="space-y-1.5 text-start">
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-bold text-[var(--label-3)]">تاریخ تولد (تقویم شمسی)</label>
        <span className="text-[11px] font-black text-[#0284C7] dark:text-sky-400 font-mono">
          سن تقریبی: {toPersianDigits(approxAge)} سال
        </span>
      </div>

      {/* Hidden input allowing browser/OS autofill for birth date */}
      <input
        type="date"
        name="bday"
        autoComplete="bday"
        tabIndex={-1}
        className="sr-only opacity-0 absolute pointer-events-none w-0 h-0"
        onChange={e => handleAutofillBday(e.target.value)}
        aria-hidden="true"
      />

      <div
        role="button"
        tabIndex={0}
        onClick={() => setShowPicker(prev => !prev)}
        className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 flex items-center justify-between cursor-pointer hover:bg-[var(--surface-3)] transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon name="calendar" style={{ fontSize: 16 }} className="text-[#0284C7]" />
          <span className="text-[14px] font-black font-mono text-[var(--label)]">
            {toPersianDigits(`${day} ${monthName} ${year}`)}
          </span>
        </div>
        <span className="text-[11px] font-bold bg-[#0284C7]/10 text-[#0284C7] dark:text-sky-300 px-2.5 py-1 rounded-xl">
          {showPicker ? 'بستن تقویم' : 'انتخاب تاریخ'}
        </span>
      </div>

      {showPicker && (
        <div className="p-3 rounded-2xl bg-[var(--surface-card)] border border-[#0284C7]/30 shadow-sm grid grid-cols-3 gap-2 text-center animate-fadeIn">
          <div>
            <label className="text-[10px] font-bold text-[var(--label-3)] block mb-1">روز</label>
            <select
              value={day}
              onChange={e => handleDayChange(Number(e.target.value))}
              className="w-full p-2 rounded-xl bg-[var(--surface-2)] text-[12px] font-black text-[var(--label)] border border-black/5 text-center font-mono cursor-pointer"
            >
              {Array.from({ length: 31 }, (_, i) => i + 1).map(d => (
                <option key={d} value={d}>{toPersianDigits(d)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold text-[var(--label-3)] block mb-1">ماه</label>
            <select
              value={month}
              onChange={e => handleMonthChange(Number(e.target.value))}
              className="w-full p-2 rounded-xl bg-[var(--surface-2)] text-[12px] font-black text-[var(--label)] border border-black/5 text-center cursor-pointer"
            >
              {PERSIAN_MONTHS.map((m, idx) => (
                <option key={idx + 1} value={idx + 1}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] font-bold text-[var(--label-3)] block mb-1">سال</label>
            <select
              value={year}
              onChange={e => handleYearChange(Number(e.target.value))}
              className="w-full p-2 rounded-xl bg-[var(--surface-2)] text-[12px] font-black text-[var(--label)] border border-black/5 text-center font-mono cursor-pointer"
            >
              {Array.from({ length: 65 }, (_, i) => 1403 - 10 - i).map(y => (
                <option key={y} value={y}>{toPersianDigits(y)}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  )
}

// Steps that can be deferred with just-in-time unlocking in their dedicated views
export const DEFERRED_STEPS = {
  8: { name: 'اندازه‌گیری ابعاد بدن', path: '/measurements' },
  9: { name: 'پایشگر خواب و ریکاوری', path: '/sleep' },
  10: { name: 'برنامه رژیم غذایی', path: '/diet-plan' },
  15: { name: 'نقشه عضلات و تقارن', path: '/muscles' },
  16: { name: 'پرونده سلامت و پیشگیری از آسیب', path: '/health' },
  17: { name: 'مکمل‌ها و تغذیه ورزشی', path: '/nutrition' },
}

export const QUICK_STEP_INDICES = [0, 1, 2, 5, 6, 7, 12]

/**
 * Comprehensive 18-step Body & Fitness Analysis Flow (آنالیز جامع ۱۸ مرحله‌ای فیتنس و فیزیولوژی)
 * Accessible on-demand for deep physical modeling and AI routine prescription.
 * Supports progressive profiling ('quick' mode = 7 day-1 core steps, 'full' mode = 18 comprehensive steps).
 */
export default function ComprehensiveBodyAnalysisSheet({
  S,
  update,
  toast,
  close,
  isFa = true,
  startAtStep = null,
  mode = 'full',
}) {
  const user = useStore(s => s.user)
  const currentProfile = useMemo(() => profileOf(S, user), [S, user])

  const [profilingMode, setProfilingMode] = useState(mode || 'full') // 'quick' | 'full'
  const isQuickMode = profilingMode === 'quick'

  const activeStepsList = useMemo(() => {
    return isQuickMode ? QUICK_STEP_INDICES : Array.from({ length: 18 }, (_, i) => i)
  }, [isQuickMode])

  // Current Step: 0 to 17 (display 1 to 18) - Auto resume to first unfilled step if startAtStep is null/undefined
  const initialStep = useMemo(() => {
    if (typeof startAtStep === 'number' && startAtStep >= 0 && startAtStep < 18) {
      return startAtStep
    }
    const firstIncomplete = getFirstIncompleteStep(currentProfile)
    if (isQuickMode && !QUICK_STEP_INDICES.includes(firstIncomplete)) {
      return QUICK_STEP_INDICES.find(idx => idx >= firstIncomplete) ?? 0
    }
    return firstIncomplete
  }, [startAtStep, currentProfile, isQuickMode])

  const [step, setStep] = useState(initialStep)

  // 1. Occupation & Lifestyle (کارت چیه؟)
  const [occupation, setOccupation] = useState(currentProfile.occupation || currentProfile.specialty || 'student')

  // 2. Identity, 3D Character Mascot & Solar Birth Date
  const [fullName, setFullName] = useState(currentProfile.fullName || '')
  const [gender, setGender] = useState(currentProfile.gender || 'male')
  const [mascotName, setMascotName] = useState(currentProfile.mascotName || 'فندق')
  const [mascotColor, setMascotColor] = useState(currentProfile.mascotColor || 'blue')
  const [avatarId, setAvatarId] = useState(currentProfile.avatarId || 'gym_titan')
  const [birthDate, setBirthDate] = useState(currentProfile.birthDate || '1375/01/01')
  const [bloodType, setBloodType] = useState(currentProfile.bloodType || '')

  // 3. Biggest Challenge
  const [biggestChallenge, setBiggestChallenge] = useState(currentProfile.biggestChallenge || 'consistency')

  // 4. Training Experience
  const [trainingExperience, setTrainingExperience] = useState(currentProfile.trainingExperienceRange || '1_to_2y')

  // 5. Daily Activity Intensity
  const [dailyActivity, setDailyActivity] = useState(currentProfile.dailyActivityIntensity || 'moderate')

  // 6. Fitness Goal
  const [goal, setGoal] = useState(currentProfile.goal || 'hypertrophy')

  // 7. Height & Body Frame
  const [heightUnit, setHeightUnit] = useState('metric') // 'metric' | 'imperial'
  const [heightCm, setHeightCm] = useState(currentProfile.heightCm || 178)

  // 8. Weight, Target Weight, Blood Type & BMI
  const [weightKg, setWeightKg] = useState(currentProfile.weightKg || 76)
  const [targetWeightKg, setTargetWeightKg] = useState(currentProfile.targetWeightKg || currentProfile.weightKg || 78)

  // 9. Body Measurements (Optional)
  const [measurements, setMeasurements] = useState(currentProfile.bodyMeasurements || {})
  const [activeMeasurementKey, setActiveMeasurementKey] = useState('chest')

  // 10. Circadian Rhythm & Sleep
  const [wakeTime, setWakeTime] = useState(currentProfile.wakeTime || '07:00')
  const [sleepTime, setSleepTime] = useState(currentProfile.sleepTime || '23:00')
  const [openTimePicker, setOpenTimePicker] = useState(null) // 'wake' | 'sleep' | null

  // 11. Dietary Style
  const [dietaryStyle, setDietaryStyle] = useState(currentProfile.dietaryStyle || 'none')

  // 12. Workout Location
  const [workoutLocation, setWorkoutLocation] = useState(currentProfile.workoutLocation || 'commercial_gym')

  // 13. Preferred Gym Machines & Accessible Equipment
  const [preferredMachines, setPreferredMachines] = useState(
    Array.isArray(currentProfile.preferredMachines) && currentProfile.preferredMachines.length
      ? currentProfile.preferredMachines
      : ['barbell_racks', 'dumbbells', 'cables']
  )
  const [equipment, setEquipment] = useState(
    Array.isArray(currentProfile.accessibleEquipment) && currentProfile.accessibleEquipment.length
      ? currentProfile.accessibleEquipment
      : ['barbell', 'dumbbell', 'machines']
  )

  // 14. Weekly Workout Days (1 to 7)
  const [workoutDays, setWorkoutDays] = useState(currentProfile.workoutDaysPerWeek || 4)

  // 15. Workout Duration per Session
  const [sessionDuration, setSessionDuration] = useState(currentProfile.sessionDurationMinutes || currentProfile.sessionDuration || 60)

  // 16. Target Muscle Focus (Front & Back View + Interactive SVG BodyMap)
  const [muscleTab, setMuscleTab] = useState('map') // 'map' | 'list'
  const [muscleView, setMuscleView] = useState('front') // 'front' | 'back'
  const [focusMuscles, setFocusMuscles] = useState(
    Array.isArray(currentProfile.focusMuscles) && currentProfile.focusMuscles.length
      ? currentProfile.focusMuscles
      : ['chest', 'shoulders']
  )

  // Dynamic Heatmap load mapping for BodyMap SVG
  const bodyMapLoad = useMemo(() => {
    const load = {}
    focusMuscles.forEach(id => {
      const slugs = FOCUS_TO_BODYMAP_SLUGS[id] || [id]
      slugs.forEach(s => {
        load[s] = 12
      })
    })
    return load
  }, [focusMuscles])

  // 17. Injuries & Limitations (Yes/No + Image Cards)
  const [hasInjuries, setHasInjuries] = useState(currentProfile.hasInjuries || false)
  const [injuryZones, setInjuryZones] = useState(
    Array.isArray(currentProfile.injuryZones) ? currentProfile.injuryZones : []
  )

  // 18. Supplements & Recovery
  const [supplements, setSupplements] = useState(
    Array.isArray(currentProfile.supplements) && currentProfile.supplements.length
      ? currentProfile.supplements
      : ['whey', 'creatine']
  )

  // Calculations
  const bmiInfo = useMemo(() => calculateBMI(Number(heightCm), Number(weightKg)), [heightCm, weightKg])
  const bmrValue = useMemo(() => calculateBMR(Number(heightCm), Number(weightKg), gender, birthDate), [heightCm, weightKg, gender, birthDate])

  const TOTAL_STEPS = activeStepsList.length
  const currentStepPos = activeStepsList.includes(step) ? activeStepsList.indexOf(step) : 0
  const currentStepNum = currentStepPos + 1
  const progressPercent = Math.round((currentStepNum / TOTAL_STEPS) * 100)
  const isFirstStep = currentStepPos <= 0
  const isLastStep = currentStepPos >= activeStepsList.length - 1

  const toggleMultiItem = (list, setList, id) => {
    setList(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  const toggleMachine = (machineId) => {
    const isSelected = preferredMachines.includes(machineId)
    const nextMachines = isSelected
      ? preferredMachines.filter(x => x !== machineId)
      : [...preferredMachines, machineId]
    setPreferredMachines(nextMachines)

    const opt = (GYM_MACHINES_OPTIONS || []).find(m => m.id === machineId)
    if (!isSelected && opt?.equipment?.length) {
      setEquipment(prev => {
        const nextSet = new Set(prev)
        opt.equipment.forEach(eq => nextSet.add(eq))
        return Array.from(nextSet)
      })
    }
  }

  // Synchronize filled data to store immediately so settings and biometrics reflect changes in real-time
  const [healthImporting, setHealthImporting] = useState(false)
  const handleImportAppleHealth = async () => {
    setHealthImporting(true)
    try {
      await requestHealthPermissions()
      const data = await readHealthProfile()
      if (!data) {
        toast?.(isFa ? 'اطلاعاتی از Apple Health دریافت نشد یا دسترسی غیرفعال است.' : 'No data received from Apple Health or permission not granted.')
        return
      }
      const importedFields = []
      if (data.biologicalSex === 'male' || data.biologicalSex === 'female') {
        setGender(data.biologicalSex)
        importedFields.push(isFa ? 'جنسیت' : 'gender')
      }
      if (data.birthDate) {
        try {
          const pd = getPersianDate(data.birthDate)
          if (pd?.year && pd?.month && pd?.day) {
            setBirthDate(`${pd.year}/${String(pd.month).padStart(2, '0')}/${String(pd.day).padStart(2, '0')}`)
            importedFields.push(isFa ? 'تاریخ تولد' : 'birth date')
          }
        } catch {}
      }
      if (data.heightCm && Number(data.heightCm) > 0) {
        setHeightCm(Math.round(Number(data.heightCm)))
        importedFields.push(isFa ? 'قد' : 'height')
      }
      if (data.weightKg && Number(data.weightKg) > 0) {
        setWeightKg(Math.round(Number(data.weightKg) * 10) / 10)
        importedFields.push(isFa ? 'وزن' : 'weight')
      }

      // Read past workout history to infer experience years & weekly frequency
      const history = await readWorkoutHistory().catch(() => null)
      if (history) {
        if (history.experienceYearsRange) {
          setTrainingExperience(history.experienceYearsRange)
          importedFields.push(isFa ? 'سابقه ورزشی' : 'workout experience')
        }
        if (history.inferredWorkoutDaysPerWeek) {
          setWorkoutDays(history.inferredWorkoutDaysPerWeek)
          importedFields.push(isFa ? 'روزهای تمرین هفتگی' : 'weekly workout days')
        }
      }

      if (importedFields.length) {
        toast?.(isFa ? `اطلاعات (${importedFields.join('، ')}) با موفقیت از Apple Health فراخوانی شد.` : `Successfully imported (${importedFields.join(', ')}) from Apple Health.`)
      } else {
        toast?.(isFa ? 'داده‌ای در Apple Health ثبت نشده بود.' : 'No profile metrics found in Apple Health.')
      }
    } catch (e) {
      toast?.((isFa ? 'خطا در ارتباط با Apple Health: ' : 'Apple Health error: ') + (e?.message || ''))
    } finally {
      setHealthImporting(false)
    }
  }

  const syncCurrentDataToStore = (overrides = {}) => {
    if (!update) return
    const fName = String(fullName || '').trim() || currentProfile.fullName || ''
    const updates = {
      occupation,
      specialty: occupation,
      specialtyOther: currentProfile.specialtyOther || '',
      preferredMachines,
      sports: currentProfile.sports || ['بدنسازی'],
      fullName: fName,
      gender,
      mascotName,
      mascotColor,
      avatarId,
      birthDate: String(birthDate || '').trim(),
      bloodType: bloodType || currentProfile.bloodType || '',
      biggestChallenge,
      trainingExperienceRange: trainingExperience,
      dailyActivityIntensity: dailyActivity,
      goal,
      heightCm: Number(heightCm) > 0 ? Number(heightCm) : null,
      weightKg: Number(weightKg) > 0 ? Number(weightKg) : null,
      targetWeightKg: Number(targetWeightKg) > 0 ? Number(targetWeightKg) : null,
      bodyMeasurements: measurements,
      wakeTime,
      sleepTime,
      dietaryStyle,
      workoutLocation,
      accessibleEquipment: equipment,
      workoutDaysPerWeek: Number(workoutDays) || 3,
      sessionDurationMinutes: Number(sessionDuration) || 60,
      sessionDuration: Number(sessionDuration) || 60,
      focusMuscles,
      hasInjuries,
      injuryZones: hasInjuries ? injuryZones : [],
      supplements,
      ...overrides,
    }

    try {
      const cStore = useCompanionStore.getState()
      if (cStore.setName) cStore.setName(mascotName)
      if (cStore.setColorKey) cStore.setColorKey(mascotColor)
      if (cStore.setGender) cStore.setGender(gender)
      if (cStore.setOccupation) cStore.setOccupation(occupation)
    } catch {}

    update(s => {
      const next = withProfileUpdated(s, updates)
      Object.assign(s, next)
    })
  }

  // Auto-sync whenever user leaves or component unmounts
  useEffect(() => {
    return () => {
      syncCurrentDataToStore()
    }
  }, [
    specialty, sports, fullName, gender, avatarId, birthDate, bloodType, biggestChallenge,
    trainingExperience, dailyActivity, goal, heightCm, weightKg, targetWeightKg,
    measurements, wakeTime, sleepTime, dietaryStyle, workoutLocation, equipment,
    workoutDays, sessionDuration, focusMuscles, hasInjuries, injuryZones, supplements
  ])

  const handleClose = () => {
    syncCurrentDataToStore()
    if (close) close()
  }

  const handleResetToStart = () => {
    syncCurrentDataToStore()
    setStep(activeStepsList[0] || 0)
  }

  const handlePrev = () => {
    syncCurrentDataToStore()
    if (isQuickMode) {
      const prevPos = Math.max(0, currentStepPos - 1)
      setStep(activeStepsList[prevPos])
    } else {
      setStep(s => Math.max(0, s - 1))
    }
  }

  const handleNext = () => {
    syncCurrentDataToStore()
    if (isQuickMode) {
      if (currentStepPos >= activeStepsList.length - 1) {
        handleComplete()
        return
      }
      const nextPos = Math.min(activeStepsList.length - 1, currentStepPos + 1)
      setStep(activeStepsList[nextPos])
    } else {
      setStep(s => Math.min(TOTAL_STEPS - 1, s + 1))
    }
  }

  // Handle Final Submit
  const handleComplete = () => {
    const finalUpdates = {
      fullAnalysisDone: true,
      deepProfileDone: true,
    }
    syncCurrentDataToStore(finalUpdates)

    let bonusResult = null

    update(s => {
      // Grant +20 days bonus if not claimed yet (total 30 days)
      if (!s.subscription) s.subscription = {}
      bonusResult = grantProfileBonus(s.subscription)
      if (bonusResult?.granted && bonusResult.sub) {
        s.subscription = bonusResult.sub
      }

      // Auto load fitting trial plan if user has no routines
      if (!Array.isArray(s.routines) || s.routines.length === 0) {
        const trialPlan = buildTailoredTrialPlan({
          occupation,
          specialty: occupation,
          preferredMachines,
          sports: currentProfile.sports || ['بدنسازی'],
          fullName: String(fullName || '').trim() || currentProfile.fullName,
          gender,
          mascotName,
          mascotColor,
          avatarId,
          birthDate: String(birthDate || '').trim(),
          bloodType: bloodType || currentProfile.bloodType,
          biggestChallenge,
          trainingExperienceRange: trainingExperience,
          dailyActivityIntensity: dailyActivity,
          goal,
          heightCm: Number(heightCm) || null,
          weightKg: Number(weightKg) || null,
          targetWeightKg: Number(targetWeightKg) || null,
          bodyMeasurements: measurements,
          wakeTime,
          sleepTime,
          dietaryStyle,
          workoutLocation,
          accessibleEquipment: equipment,
          workoutDaysPerWeek: Number(workoutDays) || 3,
          sessionDurationMinutes: Number(sessionDuration) || 60,
          sessionDuration: Number(sessionDuration) || 60,
          focusMuscles,
          hasInjuries,
          injuryZones: hasInjuries ? injuryZones : [],
          supplements,
        }, s)
        if (trialPlan) {
          applyTrialPlanToStore(
            fn => { fn(s) },
            trialPlan,
            null,
            isFa
          )
        }
      }
    })

    if (toast) {
      if (bonusResult?.granted) {
        toast(isFa ? '🎉 تبریک! آنالیز بدن تکمیل شد و ۲۰ روز اشتراک هدیه (مجموعاً ۳۰ روز اشتراک رایگان) فعال گردید!' : 'Profile completed! 20 bonus trial days added (total 30 days).')
      } else {
        toast(isFa ? 'آنالیز ۱۸ مرحله‌ای با موفقیت ذخیره شد و پرونده بیومتریک تکمیل گردید!' : '18-step fitness analysis completed successfully!')
      }
    }
    if (close) close()
  }

  return (
    <div
      dir="rtl"
      className="comprehensive-analysis-sheet w-full max-w-xl mx-auto text-start select-none flex flex-col pt-1 pb-2"
    >
      {/* 1. Header Bar with Step Badge, Nav Chevrons & Close */}
      <header className="pb-3 border-b border-black/5 dark:border-white/10 mb-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          {/* Chevron Nav on Right (Start in RTL) - Explicit LTR with clean directional arrows */}
          <div className="flex items-center gap-1.5" dir="ltr">
            {/* Left Button (<): always PREVIOUS / مرحله قبل */}
            <button
              type="button"
              disabled={isFirstStep}
              onClick={handlePrev}
              aria-label="مرحله قبل"
              title="مرحله قبل"
              className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:bg-[var(--surface-3)] disabled:opacity-30 cursor-pointer transition-colors"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            {/* Right Button (>): always NEXT / مرحله بعد */}
            <button
              type="button"
              disabled={isLastStep}
              onClick={handleNext}
              aria-label="مرحله بعد"
              title="مرحله بعد"
              className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:bg-[var(--surface-3)] disabled:opacity-30 cursor-pointer transition-colors"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>

          {/* Mode Switcher Pill: سریع (۷ مرحله) vs جامع (۱۸ مرحله) */}
          <div className="flex bg-[var(--surface-2)] p-0.5 rounded-xl border border-black/5 dark:border-white/5 text-[10.5px] font-bold">
            <button
              type="button"
              onClick={() => {
                vibrate(8)
                setProfilingMode('quick')
                if (!QUICK_STEP_INDICES.includes(step)) {
                  setStep(0)
                }
              }}
              className={`px-2 py-0.5 rounded-lg cursor-pointer transition-all flex items-center gap-1 ${
                isQuickMode
                  ? 'bg-[#0284C7] text-white shadow-xs font-black'
                  : 'text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              <span>⚡</span>
              <span>سریع</span>
            </button>
            <button
              type="button"
              onClick={() => {
                vibrate(8)
                setProfilingMode('full')
              }}
              className={`px-2 py-0.5 rounded-lg cursor-pointer transition-all flex items-center gap-1 ${
                !isQuickMode
                  ? 'bg-[var(--surface-card)] text-[#0284C7] dark:text-sky-400 shadow-xs font-black'
                  : 'text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              <span>📋</span>
              <span>جامع</span>
            </button>
          </div>

          {/* Brand Blue Step Badge (e.g. 1 / 18 or 1 / 7) - Clickable to jump to Step 1 / start editing from beginning */}
          <button
            type="button"
            onClick={handleResetToStart}
            title="ویرایش از ابتدا (شروع از مرحله ۱)"
            className="px-3 py-1 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] active:scale-95 text-white font-black text-[12.5px] shadow-sm tabular-nums tracking-wide flex items-center justify-center gap-1.5 cursor-pointer transition-all"
          >
            <span dir="ltr">
              {currentStepNum} / {TOTAL_STEPS}
            </span>
            {currentStepNum > 1 && (
              <span className="text-[10px] font-bold opacity-90 border-r border-white/30 pr-1.5 mr-0.5 flex items-center gap-0.5">
                <span>از ابتدا</span>
                <Icon name="refresh" style={{ fontSize: 10 }} />
              </span>
            )}
          </button>

          {/* Close Button on Left (End in RTL) */}
          <button
            type="button"
            onClick={handleClose}
            aria-label="بستن"
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)] flex items-center justify-center cursor-pointer text-sm font-bold transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Dynamic Progress Bar */}
        <div className="w-full bg-black/5 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#0284C7] transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* 2. Scrollable Body Content */}
      <main className="flex-1 overflow-y-auto pr-1 pb-3">
        {/* Deferred step helper alert */}
        {DEFERRED_STEPS[step] && (
          <div className="mb-3 p-2.5 rounded-2xl bg-[#0284C7]/10 border border-[#0284C7]/25 flex items-center justify-between text-start text-[11px] font-bold text-[#0284C7] dark:text-sky-300">
            <div className="flex items-center gap-1.5 min-w-0">
              <Icon name="info" style={{ fontSize: 13 }} className="shrink-0" />
              <span className="truncate">
                این فیلد برای بخش «{DEFERRED_STEPS[step].name}» است؛ می‌توانید اکنون آن را رد کنید.
              </span>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="shrink-0 px-2.5 py-1 rounded-xl bg-[#0284C7]/15 hover:bg-[#0284C7]/25 text-[#0284C7] dark:text-sky-200 text-[10.5px] font-black cursor-pointer transition-all"
            >
              رد کردن این مرحله ➔
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* STEP 1 / 18: شغل و سبک زندگی شما (کارت چیه؟) */}
          {step === 0 && (
            <motion.div key="s0" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3.5">
              {/* Upfront Value Proposition & Incentive Gift Card */}
              <div className="p-4 rounded-3xl bg-gradient-to-br from-sky-500/15 via-[#0284C7]/10 to-blue-500/15 border border-[#0284C7]/30 shadow-xs text-start">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[18px]">🎁</span>
                  <span className="text-[13px] font-black text-[#0284C7] dark:text-sky-400">
                    {isFa ? 'هدیه ویژه تکمیل پرونده: آنالیز ۱۰۰٪ رایگان بدن' : 'Free Comprehensive Body Analysis Gift'}
                  </span>
                </div>
                <p className="text-[11.5px] text-[var(--label)] leading-relaxed font-bold">
                  {isFa
                    ? 'با پاسخ به این ۱۸ پرسش کوتاه، کارنامه جامع فیزیولوژی، ترکیب بدنی (LBM و چربی)، کالری متابولیک (BMR & TDEE) و برنامه ماکروها را رایگان دریافت کنید.'
                    : 'Complete these 18 quick steps to unlock your free full body composition, BFP, metabolic burn and personalized macros report.'}
                </p>
                <div className="mt-2.5 pt-2 border-t border-black/5 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[var(--label-2)]">
                  <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                    <Icon name="refresh" style={{ fontSize: 11 }} />
                    {isFa ? 'به‌روزرسانی دوره‌ای رایگان هر ۳ هفته یک‌بار' : 'Free renewal every 3 weeks'}
                  </span>
                  <span className="text-[#0284C7] font-bold">
                    {isFa ? '⚡ نسخه تخصصی هوش مصنوعی به زودی' : '⚡ Advanced AI analysis coming soon'}
                  </span>
                </div>
              </div>

              <div className="text-center space-y-1">
                <span className="text-[12px] font-bold text-[var(--label-3)]">کمی دربارهٔ تو</span>
                <h2 className="text-[20px] font-black text-[var(--label)]">کارت چیه؟</h2>
                <p className="text-[11.5px] text-[var(--label-2)] font-bold">
                  برای اینکه برنامه با وقتت جور باشه
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {OCCUPATION_OPTIONS.map(opt => {
                  const sel = occupation === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setOccupation(opt.id)}
                      className={`p-3.5 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                        sel
                          ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                          : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                          <Icon name={opt.icon || 'person'} style={{ fontSize: 15 }} />
                        </div>
                        <div className="truncate">
                          <div className="text-[13px] font-black truncate">{opt.labelFa}</div>
                          {opt.descFa && <div className="text-[10px] text-[var(--label-3)] truncate mt-0.5">{opt.descFa}</div>}
                        </div>
                      </div>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mr-1 ${sel ? 'bg-[#0284C7] border-[#0284C7]' : 'border-black/20 dark:border-white/20'}`}>
                        {sel && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 2 / 18: هویت، همراه سه‌بعدی و مشخصات فردی */}
          {step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4 text-center">
              <div className="space-y-1">
                <h2 className="text-[19px] font-black text-[var(--label)]">هویت و همراه سه‌بعدی ورزشی</h2>
                <p className="text-[11.5px] text-[var(--label-3)]">
                  همراه تمرینی‌ات را شخصی‌سازی کن؛ در تمام مسیر فیتنس با توست
                </p>
              </div>

              {/* 3D Mascot Visual Canvas */}
              <div className="relative flex justify-center items-center py-1">
                <div className="w-[180px] h-[180px] relative rounded-3xl bg-gradient-to-b from-[#0284C7]/10 via-[var(--surface-2)] to-transparent border border-black/5 dark:border-white/5 flex items-center justify-center overflow-hidden shadow-inner">
                  <CompanionVisual
                    name={mascotName}
                    colorKey={mascotColor}
                    gender={gender}
                    size={170}
                    interactive={true}
                    mood="happy"
                    pose="holding_card"
                  />
                  <div className="absolute bottom-2 px-3 py-0.5 rounded-full bg-black/40 backdrop-blur-xs text-white text-[10px] font-black">
                    {mascotName}
                  </div>
                </div>
              </div>

              {/* Mascot Morph Selector */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[var(--label-3)] block text-start">انتخاب فرم کاراکتر</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {MASCOT_OPTIONS.map(m => {
                    const sel = mascotName === m.id
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setMascotName(m.id)
                          if (m.defaultColor && !mascotColor) setMascotColor(m.defaultColor)
                        }}
                        className={`py-2 px-1 rounded-2xl border text-center cursor-pointer transition-all ${
                          sel
                            ? 'bg-[#0284C7] text-white border-[#0284C7] shadow-xs'
                            : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                        }`}
                      >
                        <span className="text-[12px] font-black block">{m.nameFa}</span>
                        <span className="text-[9px] block opacity-75 mt-0.5 truncate">{m.desc.split(' ')[0]}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Color Theme Selector */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[var(--label-3)] block text-start">رنگ انرژی کاراکتر</label>
                <div className="flex items-center justify-center gap-3 py-1">
                  {MASCOT_COLORS.map(c => {
                    const sel = mascotColor === c.id
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setMascotColor(c.id)}
                        title={c.labelFa}
                        className={`w-7 h-7 rounded-full cursor-pointer transition-all flex items-center justify-center ${
                          sel ? 'ring-2 ring-[#0284C7] ring-offset-2 scale-110' : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      >
                        {sel && <span className="w-2 h-2 rounded-full bg-white shadow-xs" />}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Apple Health Quick Sync Button */}
              <div className="max-w-sm mx-auto pt-2">
                <button
                  type="button"
                  onClick={handleImportAppleHealth}
                  disabled={healthImporting}
                  className="w-full py-2.5 px-3 rounded-2xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 border border-black/10 dark:border-white/10 flex items-center justify-center gap-2 text-[12px] font-black text-[var(--label)] transition-all cursor-pointer shadow-xs active:scale-[0.99]"
                >
                  <Icon name="heart" style={{ fontSize: 15 }} className="text-rose-500" />
                  <span>{healthImporting ? 'در حال دریافت اطلاعات...' : 'تکمیل خودکار از Apple Health (سن، جنسیت، قد، وزن)'}</span>
                </button>
              </div>

              {/* Personal Details Form */}
              <div className="space-y-3 text-start max-w-sm mx-auto pt-1">
                <div>
                  <label className="text-[11px] font-bold text-[var(--label-3)]">نام و نام خانوادگی</label>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="نام کامل"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 text-[13px] font-bold text-[var(--label)] mt-1 focus:border-[#0284C7] outline-none transition-colors"
                  />
                </div>

                {/* Gender */}
                <div>
                  <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">جنسیت</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setGender('male')}
                      className={`py-2.5 rounded-2xl text-[12.5px] font-black cursor-pointer transition-all flex items-center justify-center gap-2 ${
                        gender === 'male' ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                      }`}
                    >
                      <Icon name="person" style={{ fontSize: 14 }} />
                      <span>آقا</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGender('female')}
                      className={`py-2.5 rounded-2xl text-[12.5px] font-black cursor-pointer transition-all flex items-center justify-center gap-2 ${
                        gender === 'female' ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                      }`}
                    >
                      <Icon name="person" style={{ fontSize: 14 }} />
                      <span>خانم</span>
                    </button>
                  </div>
                </div>

                {/* Persian Solar Birth Date Picker */}
                <PersianBirthDatePicker value={birthDate} onChange={setBirthDate} />
              </div>
            </motion.div>
          )}

          {/* STEP 3 / 18: بزرگترین چالش برای رسیدن به هدفتان */}
          {step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                بزرگترین چالش شما برای رسیدن به هدفتان چیست؟
              </h2>
              <div className="space-y-2 pt-2">
                {CHALLENGE_OPTIONS.map(opt => {
                  const sel = biggestChallenge === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBiggestChallenge(opt.id)}
                      className={`w-full p-3.5 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                        sel ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7] font-black' : 'bg-[var(--surface-2)] border-transparent text-[var(--label)]'
                      }`}
                    >
                      <span className="text-[13px] font-black">{opt.labelFa}</span>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${sel ? 'bg-[#0284C7] border-[#0284C7]' : 'border-black/20 dark:border-white/20'}`}>
                        {sel && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 4 / 18: چقدر تجربه تمرین دارید؟ */}
          {step === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                چقدر تجربه تمرین دارید؟
              </h2>
              <div className="space-y-2.5 pt-3">
                {EXPERIENCE_YEARS_OPTIONS.map(opt => {
                  const sel = trainingExperience === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTrainingExperience(opt.id)}
                      className={`w-full p-4 rounded-2xl border text-center cursor-pointer transition-all ${
                        sel ? 'bg-[#0284C7]/15 border-[#0284C7] ring-2 ring-[#0284C7] font-black text-[#0284C7]' : 'bg-[var(--surface-2)] border-transparent text-[var(--label)]'
                      }`}
                    >
                      <span className="text-[14px] font-black">{opt.labelFa}</span>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 5 / 18: شدت فعالیت روزانه شما چقدر است؟ */}
          {step === 4 && (
            <motion.div key="s4" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                شدت فعالیت روزانه شما چقدر است؟
              </h2>
              <div className="space-y-2 pt-2">
                {DAILY_ACTIVITY_INTENSITY_OPTIONS.map(opt => {
                  const sel = dailyActivity === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDailyActivity(opt.id)}
                      className={`w-full p-3.5 rounded-2xl border text-start flex items-center justify-between cursor-pointer ${
                        sel ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7] font-black' : 'bg-[var(--surface-2)] border-transparent text-[var(--label)]'
                      }`}
                    >
                      <span className="text-[12.5px] font-black">{opt.labelFa}</span>
                      <span className="text-[10px] font-mono opacity-60">x{opt.mult}</span>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 6 / 18: هدف اصلی تمرین */}
          {step === 5 && (
            <motion.div key="s5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                هدف اصلی شما از تمرین چیست؟
              </h2>
              <div className="space-y-2 pt-2">
                {FITNESS_GOALS.map(g => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setGoal(g.id)}
                    className={`w-full p-3.5 rounded-2xl border text-start flex items-center gap-3 cursor-pointer ${
                      goal === g.id ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7]' : 'bg-[var(--surface-2)] border-transparent'
                    }`}
                  >
                    <Icon name={g.icon} style={{ fontSize: 16 }} className={goal === g.id ? 'text-[#0284C7]' : 'text-[var(--label-2)]'} />
                    <div>
                      <div className="text-[13px] font-black">{g.labelFa}</div>
                      <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">{g.desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 7 / 18: قد و استایل بدنی */}
          {step === 6 && (
            <motion.div key="s6" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4 text-center">
              <div className="space-y-1">
                <h2 className="text-[19px] font-black text-[var(--label)]">قد و ساختار بدنی</h2>
                <p className="text-[11.5px] text-[var(--label-3)]">
                  استادیومتر هوشمند با سیلئوت تطبیق‌پذیر بدنی بر اساس جنسیت
                </p>
              </div>

              <HeightStadiometerRuler
                value={heightCm}
                onChange={setHeightCm}
                gender={gender}
                unit={heightUnit}
                onUnitChange={setHeightUnit}
              />
            </motion.div>
          )}

          {/* STEP 8 / 18: وزن، وزن هدف، گروه خونی و شاخص BMI */}
          {step === 7 && (
            <motion.div key="s7" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
              <div className="text-center space-y-1">
                <h2 className="text-[19px] font-black text-[var(--label)]">وزن، وزن هدف و گروه خونی</h2>
                <p className="text-[11.5px] text-[var(--label-3)]">
                  ترازوی عقربه‌ای هپتیک با تحلیل دلتای هدف و محدوده ایده‌آل
                </p>
              </div>

              <TactileWeightScaleDial
                weight={weightKg}
                targetWeight={targetWeightKg}
                onWeightChange={setWeightKg}
                onTargetWeightChange={setTargetWeightKg}
                heightCm={heightCm}
                gender={gender}
              />

              {/* Blood Type Selector */}
              <div className="p-3.5 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2 max-w-sm mx-auto">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-bold text-[var(--label)]">گروه خونی (اختیاری)</span>
                  {bloodType && (
                    <span className="text-[11px] font-black text-rose-500 font-mono">
                      {bloodType}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(BLOOD_TYPES || ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).map(bt => (
                    <button
                      key={bt}
                      type="button"
                      onClick={() => setBloodType(b => (b === bt ? '' : bt))}
                      className={`py-1.5 rounded-xl text-[12px] font-black font-mono transition-all cursor-pointer ${
                        bloodType === bt
                          ? 'bg-rose-500 text-white shadow-xs'
                          : 'bg-[var(--surface-3)] text-[var(--label-2)] hover:bg-[var(--surface-card)]'
                      }`}
                    >
                      {bt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live BMI Preview Card */}
              <div className="p-4 rounded-3xl bg-emerald-500/10 border border-emerald-500/25 space-y-2 text-center max-w-sm mx-auto">
                <div className="text-[12px] font-black text-emerald-600 dark:text-emerald-400">
                  پیش‌نمایش شاخص توده بدنی (BMI)
                </div>
                <div className="inline-flex items-center gap-3 bg-[var(--surface-card)] px-5 py-2.5 rounded-2xl shadow-sm border border-emerald-500/30">
                  <div className="text-start">
                    <div className="text-[13px] font-black text-emerald-600 dark:text-emerald-400">{bmiInfo.labelFa}</div>
                    <div className="text-[10px] text-[var(--label-3)]">وضعیت سلامت وزنی</div>
                  </div>
                  <div className="text-[24px] font-black font-mono text-emerald-500 tabular-nums">
                    {bmiInfo.bmi}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 9 / 18: اندازه‌گیری اعضای بدن (اختیاری) با کامپوننت جامع BodyMeasurementMap */}
          {step === 8 && (
            <motion.div key="s8" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <div className="text-center space-y-1">
                <h2 className="text-[18px] font-black text-[var(--label)]">اندازه‌گیری اعضای بدن (اختیاری)</h2>
                <p className="text-[11px] text-[var(--label-3)]">
                  روی هر بخش از نقشه آناتومیک بدن کلیک کنید و ابعاد را ثبت کنید (یا اکنون رد کنید).
                </p>
              </div>

              <div className="rounded-3xl overflow-hidden border border-black/5 dark:border-white/10 bg-[var(--surface-1)] p-2">
                <BodyMeasurementMap
                  selected={activeMeasurementKey}
                  onSelectMetric={setActiveMeasurementKey}
                  measurements={measurements}
                  onMeasurementChange={(key, val) => {
                    setMeasurements(prev => ({ ...prev, [key]: val }))
                  }}
                />
              </div>
            </motion.div>
          )}

          {/* STEP 10 / 18: ریتم خواب و بیداری با فیلدهای بازشونده و استپر زمان */}
          {step === 9 && (
            <motion.div key="s9" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
              <div className="text-center space-y-1">
                <h2 className="text-[18px] font-black text-[var(--label)]">زمان خواب و بیداری روزانه</h2>
                <p className="text-[11px] text-[var(--label-3)]">
                  دایره ۲۴ ساعته شبانه‌روزی با تحلیل ریکاوری و زمان بهینه کافئین و ورزش
                </p>
              </div>

              <CircadianSkyDial
                wakeTime={wakeTime}
                sleepTime={sleepTime}
                onWakeChange={setWakeTime}
                onSleepChange={setSleepTime}
              />
            </motion.div>
          )}

          {/* STEP 11 / 18: آیا رژیم غذایی خاصی دارید؟ */}
          {step === 10 && (
            <motion.div key="s10" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                آیا رژیم غذایی خاصی دارید؟
              </h2>
              <div className="grid grid-cols-2 gap-2 pt-2">
                {DIETARY_STYLE_OPTIONS.map(opt => {
                  const sel = dietaryStyle === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDietaryStyle(opt.id)}
                      className={`p-3.5 rounded-2xl border text-center cursor-pointer transition-all ${
                        sel ? 'bg-[#0284C7]/20 border-[#0284C7] ring-2 ring-[#0284C7] font-black text-[#0284C7]' : 'bg-[var(--surface-2)] border-transparent text-[var(--label)]'
                      }`}
                    >
                      <span className="text-[13px] font-black">{opt.labelFa}</span>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 12 / 18: کجا می‌توانید تمرین کنید؟ */}
          {step === 11 && (
            <motion.div key="s11" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                کجا می‌توانید تمرین کنید؟
              </h2>
              <div className="space-y-2 pt-2">
                {WORKOUT_LOCATION_OPTIONS.map(opt => {
                  const sel = workoutLocation === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setWorkoutLocation(opt.id)}
                      className={`w-full p-3.5 rounded-2xl border text-start flex items-center justify-between cursor-pointer ${
                        sel ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7] font-black' : 'bg-[var(--surface-2)] border-transparent text-[var(--label)]'
                      }`}
                    >
                      <span className="text-[13px] font-black">{opt.labelFa}</span>
                      <Icon name="location" style={{ fontSize: 13 }} />
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 13 / 18: کدوم دستگاه‌ها کار می‌کنی؟ (با فعال‌سازی خودکار تجهیزات) */}
          {step === 12 && (
            <motion.div key="s12" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
              <div className="text-center space-y-1">
                <h2 className="text-[19px] font-black text-[var(--label)] leading-snug">
                  کدوم دستگاه‌ها کار می‌کنی؟
                </h2>
                <p className="text-[11.5px] text-[var(--label-3)]">
                  دستگاه‌های موردعلاقه‌ات را انتخاب کن؛ تجهیزات متناسب خودکار برایت فیلتر و فعال می‌شوند
                </p>
              </div>

              {/* Gym Machine Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 max-h-[46vh] overflow-y-auto px-0.5">
                {GYM_MACHINES_OPTIONS.map(opt => {
                  const sel = preferredMachines.includes(opt.id)
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleMachine(opt.id)}
                      className={`p-3 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                        sel
                          ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                          : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                          <Icon name={opt.icon || 'figureStrength'} style={{ fontSize: 15 }} />
                        </div>
                        <span className="text-[12.5px] font-black truncate">{opt.labelFa}</span>
                      </div>
                      <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mr-1.5 ${sel ? 'bg-[#0284C7] border-[#0284C7] text-white' : 'border-black/20 dark:border-white/20'}`}>
                        {sel && <Icon name="check" style={{ fontSize: 10 }} />}
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Auto-synced Accessible Equipment Badges */}
              <div className="p-3.5 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-[var(--label)] flex items-center gap-1.5">
                    <span className="text-emerald-500">⚡</span>
                    <span>تجهیزات فعال‌شده (خودکار + دستی):</span>
                  </span>
                  <span className="text-[10px] text-[var(--label-3)] font-mono">
                    {toPersianDigits(equipment.length)} مورد
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-[18vh] overflow-y-auto">
                  {ACCESSIBLE_EQUIPMENT_OPTIONS.map(eq => {
                    const active = equipment.includes(eq.id)
                    return (
                      <button
                        key={eq.id}
                        type="button"
                        onClick={() => toggleMultiItem(equipment, setEquipment, eq.id)}
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-black cursor-pointer transition-all flex items-center gap-1.5 ${
                          active
                            ? 'bg-[#0284C7] text-white shadow-xs'
                            : 'bg-[var(--surface-3)] text-[var(--label-3)] hover:text-[var(--label)]'
                        }`}
                      >
                        {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        <span>{eq.labelFa}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 14 / 18: چند روز در هفته می‌توانید تمرین کنید؟ (۱ تا ۷ روز) */}
          {step === 13 && (
            <motion.div key="s13" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                چند روز در هفته می‌توانید تمرین کنید؟
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-3">
                {[1, 2, 3, 4, 5, 6, 7].map(d => {
                  const sel = workoutDays === d
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setWorkoutDays(d)}
                      className={`p-4 rounded-2xl border flex flex-col items-center justify-center cursor-pointer transition-all ${
                        sel ? 'bg-[#0284C7] text-white font-black shadow-md ring-2 ring-[#0284C7]' : 'bg-[var(--surface-2)] border-transparent text-[var(--label)]'
                      }`}
                    >
                      <span className="text-[20px] font-mono font-black">{d}</span>
                      <span className="text-[11px] font-bold mt-0.5">روز در هفته</span>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 15 / 18: مدت زمان هر جلسه تمرین با کرونومتر گردان */}
          {step === 14 && (
            <motion.div key="s14" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
              <div className="text-center space-y-1">
                <h2 className="text-[18px] font-black text-[var(--label)] leading-snug">
                  مدت زمان هر جلسه تمرین شما چقدر باشد؟
                </h2>
                <p className="text-[11px] text-[var(--label-3)]">
                  کرونومتر هوشمند با تفکیک فیزیولوژیک هایپرتروفی و جلسات سنگین
                </p>
              </div>

              <WorkoutDurationStopwatchDial
                value={sessionDuration}
                onChange={setSessionDuration}
              />
            </motion.div>
          )}

          {/* STEP 16 / 18: کدام عضلات تمرکز اصلی شماست؟ (تب‌بندی نقشه تصویری بدن / فهرست عضلات) */}
          {step === 15 && (
            <motion.div key="s15" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3 text-center">
              <h2 className="text-[18px] font-black text-[var(--label)]">کدام عضلات تمرکز اصلی شماست؟</h2>

              {/* Tab Selector: نقشه تصویری بدن / فهرست کارت‌ها */}
              <div className="flex justify-center">
                <div className="flex bg-[var(--surface-2)] p-1 rounded-2xl text-[12px] font-black border border-black/5 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => setMuscleTab('map')}
                    className={`px-4 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer transition-all ${
                      muscleTab === 'map' ? 'bg-[#0284C7] text-white shadow-xs' : 'text-[var(--label-3)]'
                    }`}
                  >
                    <Icon name="sparkles" style={{ fontSize: 13 }} />
                    <span>نقشه تصویری بدن</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMuscleTab('list')}
                    className={`px-4 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer transition-all ${
                      muscleTab === 'list' ? 'bg-[#0284C7] text-white shadow-xs' : 'text-[var(--label-3)]'
                    }`}
                  >
                    <Icon name="bars" style={{ fontSize: 13 }} />
                    <span>فهرست عضلات</span>
                  </button>
                </div>
              </div>

              {muscleTab === 'map' ? (
                <div className="space-y-3">
                  <p className="text-[11px] text-[var(--label-3)]">
                    برای انتخاب یا حذف هر عضله، مستقیماً روی نقشه بدن ضربه بزنید:
                  </p>
                  <div className="p-3 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                    <BodyMap
                      body={gender || 'male'}
                      load={bodyMapLoad}
                      onMuscle={slug => {
                        const targetId = BODYMAP_SLUG_TO_FOCUS[slug] || slug
                        toggleMultiItem(focusMuscles, setFocusMuscles, targetId)
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {/* View Toggle: نمای جلو / نمای پشت */}
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => setMuscleView(v => (v === 'front' ? 'back' : 'front'))}
                      className="px-4 py-1.5 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-[var(--label)] font-black text-[12px] flex items-center gap-2 cursor-pointer transition-all"
                    >
                      <Icon name="refresh" style={{ fontSize: 12 }} />
                      <span>{muscleView === 'front' ? 'نمای پشت' : 'نمای جلو'}</span>
                    </button>
                  </div>

                  {/* Muscle Selection Cards Grid */}
                  <div className="grid grid-cols-2 gap-2 pt-1 text-start">
                    {(muscleView === 'front' ? MUSCLE_ZONES_FRONT : MUSCLE_ZONES_BACK).map(m => {
                      const sel = focusMuscles.includes(m.id)
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleMultiItem(focusMuscles, setFocusMuscles, m.id)}
                          className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                            sel ? 'bg-[#0284C7] text-white font-black border-[#0284C7] shadow-xs' : 'bg-[var(--surface-2)] border-transparent text-[var(--label)]'
                          }`}
                        >
                          <span className="text-[12.5px] font-black">{m.labelFa}</span>
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${sel ? 'bg-white text-[#0284C7]' : 'border-black/20 dark:border-white/20'}`}>
                            {sel && <Icon name="check" style={{ fontSize: 9 }} />}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Selected Muscle Pills */}
              <div className="pt-2 space-y-1.5">
                <div className="text-[11px] text-[var(--label-3)] font-bold">
                  {focusMuscles.length > 0
                    ? `${toPersianDigits(focusMuscles.length)} عضله در کانون تمرکز شما:`
                    : 'هیچ عضله‌ای انتخاب نشده (حداقل یک عضله انتخاب کنید)'}
                </div>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {focusMuscles.map(mId => {
                    const allZones = [...MUSCLE_ZONES_FRONT, ...MUSCLE_ZONES_BACK]
                    const found = allZones.find(z => z.id === mId)
                    const label = found?.labelFa || mId
                    return (
                      <span
                        key={mId}
                        onClick={() => toggleMultiItem(focusMuscles, setFocusMuscles, mId)}
                        className="px-2.5 py-1 rounded-xl bg-[#0284C7]/15 text-[#0284C7] text-[11px] font-black flex items-center gap-1 cursor-pointer hover:bg-rose-500 hover:text-white transition-all"
                        title="کلیک برای حذف"
                      >
                        <span>{label}</span>
                        <span className="text-[9px]">✕</span>
                      </span>
                    )
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 17 / 18: آیا آسیب دیدگی خاصی دارید؟ (بله/خیر با کارت‌های تصویری، مطابق عکس ۴) */}
          {step === 16 && (
            <motion.div key="s16" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                آیا آسیب دیدگی خاصی دارید؟
              </h2>

              {/* Yes / No Toggle (مطابق عکس ۴) */}
              <div className="flex justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setHasInjuries(false)}
                  className={`px-6 py-2 rounded-xl text-[13px] font-black cursor-pointer border ${!hasInjuries ? 'bg-[var(--surface-card)] border-black/15 dark:border-white/15 shadow-sm' : 'bg-transparent border-transparent text-[var(--label-3)]'}`}
                >
                  خیر
                </button>
                <button
                  type="button"
                  onClick={() => setHasInjuries(true)}
                  className={`px-6 py-2 rounded-xl text-[13px] font-black cursor-pointer border ${hasInjuries ? 'bg-[#0284C7]/20 border-[#0284C7] text-[#0284C7] shadow-sm' : 'bg-transparent border-transparent text-[var(--label-3)]'}`}
                >
                  بله
                </button>
              </div>

              {/* 9 Injury Cards Grid (گردن، مچ پا، مچ دست، لگن، ستون فقرات، شانه، زانو، آرنج، سایر، مطابق عکس ۴) */}
              {hasInjuries && (
                <div className="grid grid-cols-3 gap-2 pt-2">
                  {INJURY_BODY_CARDS.map(card => {
                    const sel = injuryZones.includes(card.id)
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => toggleMultiItem(injuryZones, setInjuryZones, card.id)}
                        className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all ${
                          sel ? 'bg-red-500/15 border-red-500 text-red-500 font-black shadow-xs' : 'bg-[var(--surface-2)] border-transparent text-[var(--label)]'
                        }`}
                      >
                        <Icon name={card.icon} style={{ fontSize: 16 }} className={sel ? 'text-red-500' : 'text-[var(--label-3)]'} />
                        <span className="text-[12px] font-black">{card.labelFa}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* STEP 18 / 18: مکمل‌ها و ذخیره پرونده جامع */}
          {step === 17 && (
            <motion.div key="s17" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                مکمل‌ها و تغذیه ورزشی
              </h2>
              <div className="grid grid-cols-2 gap-2 pt-2">
                {SUPPLEMENT_OPTIONS.map(s => {
                  const sel = supplements.includes(s.id)
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggleMultiItem(supplements, setSupplements, s.id)}
                      className={`p-2.5 rounded-xl border text-start flex items-center gap-2 cursor-pointer ${
                        sel ? 'bg-[#0284C7]/15 border-[#0284C7] text-[#0284C7]' : 'bg-[var(--surface-2)] border-transparent'
                      }`}
                    >
                      <Icon name={s.icon || 'sparkles'} style={{ fontSize: 13 }} />
                      <span className="text-[11.5px] font-black">{s.labelFa}</span>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 3. Action Footer (دکمه ادامه) */}
      <footer className="pt-2 border-t border-black/5 dark:border-white/10">
        {!isLastStep ? (
          <div className="flex items-center gap-2">
            {DEFERRED_STEPS[step] && (
              <button
                type="button"
                onClick={handleNext}
                className="flex-1 h-12 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] text-[11.5px] font-black flex items-center justify-center gap-1 transition-all cursor-pointer border border-black/5 dark:border-white/5 truncate px-2"
              >
                <span>تکمیل بعداً در {DEFERRED_STEPS[step].name}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              className={`${DEFERRED_STEPS[step] ? 'flex-1' : 'w-full'} h-12 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-[14px] font-black flex items-center justify-center gap-2 shadow-sm hover:brightness-105 active:scale-[0.99] cursor-pointer transition-all`}
            >
              <span>ادامه</span>
              <Icon name="chevronRight" style={{ fontSize: 13 }} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleComplete}
            className="w-full h-12 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-[14px] font-black flex items-center justify-center gap-2 shadow-md hover:brightness-105 active:scale-[0.99] cursor-pointer"
          >
            <Icon name="check" style={{ fontSize: 15 }} />
            <span>تکمیل و ثبت پرونده بیومتریک جامع</span>
          </button>
        )}
      </footer>
    </div>
  )
}
