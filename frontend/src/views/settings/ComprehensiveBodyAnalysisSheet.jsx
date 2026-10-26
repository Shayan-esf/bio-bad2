import React, { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import {
  profileOf,
  withProfileUpdated,
  calculateBMI,
  calculateBMR,
  FITNESS_GOALS,
  SPECIALTY_OPTIONS,
  SPECIALTY_SPORTS,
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
} from '../../lib/profile/profile-model.js'
import { CharacterAvatar, AVATAR_CHARACTERS } from '../../lib/profile/avatar-bank.jsx'
import { useStore } from '../../store/core/useStore.js'
import { buildTailoredTrialPlan, applyTrialPlanToStore } from '../../lib/workout/trial-plan.js'

// Steps that can be deferred with just-in-time unlocking in their dedicated views
export const DEFERRED_STEPS = {
  8: { name: 'اندازه‌گیری ابعاد بدن', path: '/measurements' },
  9: { name: 'پایشگر خواب و ریکاوری', path: '/sleep' },
  10: { name: 'برنامه رژیم غذایی', path: '/diet-plan' },
  15: { name: 'نقشه عضلات و تقارن', path: '/muscles' },
  16: { name: 'پرونده سلامت و پیشگیری از آسیب', path: '/health' },
  17: { name: 'مکمل‌ها و تغذیه ورزشی', path: '/nutrition' },
}

/**
 * Returns the 0-indexed step number of the first incomplete profile field.
 */
export function getFirstIncompleteStep(profile = {}) {
  const p = profile || {}
  if (!p.specialty || !String(p.specialty).trim()) return 0
  if (!Array.isArray(p.sports) || p.sports.length === 0) return 1
  if (!p.fullName || !String(p.fullName).trim()) return 2
  if (!p.biggestChallenge || !String(p.biggestChallenge).trim()) return 3
  if (!p.trainingExperienceRange && !p.trainingExperience && p.experienceYears == null) return 4
  if (!p.dailyActivityIntensity && !p.dailyActivityLevel && !p.dailyActivity) return 5
  if (!p.goal || !String(p.goal).trim()) return 6
  if (!p.heightCm || !p.weightKg || Number(p.heightCm) <= 0 || Number(p.weightKg) <= 0) return 7
  if (!p.wakeTime || !p.sleepTime) return 9
  if (!p.dietaryStyle || !String(p.dietaryStyle).trim()) return 10
  if (!p.workoutLocation && !p.workoutEnvironment) return 11
  if (!Array.isArray(p.accessibleEquipment) || p.accessibleEquipment.length === 0) return 12
  if (p.workoutDaysPerWeek == null || Number(p.workoutDaysPerWeek) <= 0) return 13
  if (!p.sessionDurationMinutes && !p.sessionDuration) return 14
  if (!Array.isArray(p.focusMuscles) || p.focusMuscles.length === 0) return 15
  if (p.hasInjuries === undefined || p.hasInjuries === null) return 16
  if (!Array.isArray(p.supplements) || p.supplements.length === 0) return 17
  if (!p.bodyMeasurements || Object.keys(p.bodyMeasurements).length === 0) return 8
  return 0
}

/**
 * Comprehensive 18-step Body & Fitness Analysis Flow (آنالیز جامع ۱۸ مرحله‌ای فیتنس و فیزیولوژی)
 * Accessible on-demand for deep physical modeling and AI routine prescription.
 */
export default function ComprehensiveBodyAnalysisSheet({ S, update, toast, close, isFa = true, startAtStep = null }) {
  const user = useStore(s => s.user)
  const currentProfile = useMemo(() => profileOf(S, user), [S, user])

  // Current Step: 0 to 17 (display 1 to 18) - Auto resume to first unfilled step if startAtStep is null/undefined
  const initialStep = useMemo(() => {
    if (typeof startAtStep === 'number' && startAtStep >= 0 && startAtStep < 18) {
      return startAtStep
    }
    return getFirstIncompleteStep(currentProfile)
  }, [startAtStep, currentProfile])

  const [step, setStep] = useState(initialStep)

  // 1. Specialty & Role
  const [specialty, setSpecialty] = useState(currentProfile.specialty || 'athlete')

  // 2. Specialty Sports
  const [sports, setSports] = useState(Array.isArray(currentProfile.sports) ? currentProfile.sports : ['بدنسازی'])

  // 3. Identity & Character Avatar
  const [fullName, setFullName] = useState(currentProfile.fullName || '')
  const [gender, setGender] = useState(currentProfile.gender || 'male')
  const [avatarId, setAvatarId] = useState(currentProfile.avatarId || 'gym_titan')
  const [birthDate, setBirthDate] = useState(currentProfile.birthDate || '1375/01/01')
  const [bloodType, setBloodType] = useState(currentProfile.bloodType || '')

  // 4. Biggest Challenge
  const [biggestChallenge, setBiggestChallenge] = useState(currentProfile.biggestChallenge || 'consistency')

  // 5. Training Experience
  const [trainingExperience, setTrainingExperience] = useState(currentProfile.trainingExperienceRange || '1_to_2y')

  // 6. Daily Activity Intensity
  const [dailyActivity, setDailyActivity] = useState(currentProfile.dailyActivityIntensity || 'moderate')

  // 7. Fitness Goal
  const [goal, setGoal] = useState(currentProfile.goal || 'hypertrophy')

  // 8. Height, Weight, Target Weight & Unit Mode
  const [heightUnit, setHeightUnit] = useState('metric') // 'metric' | 'imperial'
  const [heightCm, setHeightCm] = useState(currentProfile.heightCm || 178)
  const [weightKg, setWeightKg] = useState(currentProfile.weightKg || 76)
  const [targetWeightKg, setTargetWeightKg] = useState(currentProfile.targetWeightKg || currentProfile.weightKg || 78)

  // 9. Body Measurements (Optional)
  const [measurements, setMeasurements] = useState(currentProfile.bodyMeasurements || {})
  const [activeBodyPoint, setActiveBodyPoint] = useState(null)

  // 10. Circadian Rhythm & Sleep
  const [wakeTime, setWakeTime] = useState(currentProfile.wakeTime || '07:00')
  const [sleepTime, setSleepTime] = useState(currentProfile.sleepTime || '23:00')

  // 11. Dietary Style
  const [dietaryStyle, setDietaryStyle] = useState(currentProfile.dietaryStyle || 'none')

  // 12. Workout Location
  const [workoutLocation, setWorkoutLocation] = useState(currentProfile.workoutLocation || 'commercial_gym')

  // 13. Accessible Equipment
  const [equipment, setEquipment] = useState(
    Array.isArray(currentProfile.accessibleEquipment) && currentProfile.accessibleEquipment.length
      ? currentProfile.accessibleEquipment
      : ['barbell', 'dumbbell', 'machines']
  )

  // 14. Weekly Workout Days (1 to 7)
  const [workoutDays, setWorkoutDays] = useState(currentProfile.workoutDaysPerWeek || 4)

  // 15. Workout Duration per Session
  const [sessionDuration, setSessionDuration] = useState(currentProfile.sessionDurationMinutes || currentProfile.sessionDuration || 60)

  // 16. Target Muscle Focus (Front & Back View)
  const [muscleView, setMuscleView] = useState('front') // 'front' | 'back'
  const [focusMuscles, setFocusMuscles] = useState(
    Array.isArray(currentProfile.focusMuscles) && currentProfile.focusMuscles.length
      ? currentProfile.focusMuscles
      : ['chest', 'shoulders']
  )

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

  const TOTAL_STEPS = 18
  const currentStepNum = step + 1
  const progressPercent = Math.round((currentStepNum / TOTAL_STEPS) * 100)

  const toggleMultiItem = (list, setList, id) => {
    setList(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  // Synchronize filled data to store immediately so settings and biometrics reflect changes in real-time
  const syncCurrentDataToStore = (overrides = {}) => {
    if (!update) return
    const fName = String(fullName || '').trim() || currentProfile.fullName || ''
    const updates = {
      specialty,
      specialtyOther: currentProfile.specialtyOther || '',
      sports,
      fullName: fName,
      gender,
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
    setStep(0)
  }

  const handlePrev = () => {
    syncCurrentDataToStore()
    setStep(s => Math.max(0, s - 1))
  }

  const handleNext = () => {
    syncCurrentDataToStore()
    setStep(s => Math.min(TOTAL_STEPS - 1, s + 1))
  }

  // Handle Final Submit
  const handleComplete = () => {
    const finalUpdates = {
      fullAnalysisDone: true,
      deepProfileDone: true,
    }
    syncCurrentDataToStore(finalUpdates)

    update(s => {
      // Auto load fitting trial plan if user has no routines
      if (!Array.isArray(s.routines) || s.routines.length === 0) {
        const trialPlan = buildTailoredTrialPlan({
          specialty,
          sports,
          fullName: String(fullName || '').trim() || currentProfile.fullName,
          gender,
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
      toast(isFa ? 'آنالیز ۱۸ مرحله‌ای با موفقیت ذخیره شد و پرونده بیومتریک تکمیل گردید!' : '18-step fitness analysis completed successfully!')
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
        <div className="flex items-center justify-between">
          {/* Close Button on Right (Start in RTL) */}
          <button
            type="button"
            onClick={handleClose}
            aria-label="بستن"
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)] flex items-center justify-center cursor-pointer text-sm font-bold transition-colors"
          >
            ✕
          </button>

          {/* Brand Blue Step Badge (e.g. 1 / 18) - Clickable to jump to Step 1 / start editing from beginning */}
          <button
            type="button"
            onClick={handleResetToStart}
            title="ویرایش از ابتدا (شروع از مرحله ۱)"
            className="px-3.5 py-1 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] active:scale-95 text-white font-black text-[13px] shadow-sm tabular-nums tracking-wide flex items-center justify-center gap-1.5 cursor-pointer transition-all"
          >
            <span dir="ltr">
              {currentStepNum} / {TOTAL_STEPS}
            </span>
            {step > 0 && (
              <span className="text-[10px] font-bold opacity-90 border-r border-white/30 pr-1.5 mr-0.5 flex items-center gap-0.5">
                <span>از ابتدا</span>
                <Icon name="refresh" style={{ fontSize: 10 }} />
              </span>
            )}
          </button>

          {/* Chevron Nav on Left (End in RTL) - Explicit LTR with clean directional arrows */}
          <div className="flex items-center gap-1.5" dir="ltr">
            {/* Left Button (<): always PREVIOUS / مرحله قبل */}
            <button
              type="button"
              disabled={step === 0}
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
              disabled={step === TOTAL_STEPS - 1}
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
          {/* STEP 1 / 18: تخصص شما چیست؟ */}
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

              <h2 className="text-[18px] font-black text-[var(--label)] text-center">تخصص و نقش ورزشی شما</h2>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {SPECIALTY_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSpecialty(opt.id)}
                    className={`p-3 rounded-2xl border text-start flex items-center gap-2.5 cursor-pointer ${
                      specialty === opt.id ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7]' : 'bg-[var(--surface-2)] border-transparent'
                    }`}
                  >
                    <Icon name={opt.icon || 'figureStrength'} style={{ fontSize: 16 }} className={specialty === opt.id ? 'text-[#0284C7]' : 'text-[var(--label-2)]'} />
                    <span className="text-[12.5px] font-black">{opt.labelFa}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 2 / 18: ورزش‌های تخصصی */}
          {step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center">رشته‌های ورزشی شما</h2>
              <div className="flex flex-wrap gap-2 max-h-[50vh] overflow-y-auto pt-2">
                {SPECIALTY_SPORTS.map(s => {
                  const sel = sports.includes(s)
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleMultiItem(sports, setSports, s)}
                      className={`px-3 py-1.5 rounded-xl text-[12px] font-black cursor-pointer ${
                        sel ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                      }`}
                    >
                      {s}
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 3 / 18: مشخصات فردی و کاراکتر آواتار */}
          {step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4 text-center">
              <h2 className="text-[18px] font-black text-[var(--label)]">هویت و کاراکتر ورزشی</h2>
              <div className="flex justify-center py-2">
                <CharacterAvatar id={avatarId} size={84} ring={true} />
              </div>

              {/* Avatar Selector Grid */}
              <div className="space-y-1.5 max-w-sm mx-auto">
                <div className="text-[11px] font-bold text-[var(--label-3)] text-start">انتخاب کاراکتر ورزشی شما</div>
                <div className="flex items-center gap-2 overflow-x-auto py-2 px-1 no-scrollbar">
                  {AVATAR_CHARACTERS.map(c => {
                    const isSelected = avatarId === c.id
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setAvatarId(c.id)}
                        className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all cursor-pointer shrink-0 ${
                          isSelected
                            ? 'bg-[#0284C7]/20 ring-2 ring-[#0284C7] scale-105'
                            : 'bg-[var(--surface-2)] opacity-70 hover:opacity-100'
                        }`}
                        title={c.nameFa}
                      >
                        <CharacterAvatar id={c.id} size={44} />
                        <span className="text-[10px] font-black text-[var(--label)] truncate max-w-[60px]">{c.nameFa}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-3 text-start max-w-sm mx-auto">
                <div>
                  <label className="text-[11px] font-bold text-[var(--label-3)]">نام و نام خانوادگی</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="نام کامل"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] text-[13px] font-bold text-[var(--label)] mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-[var(--label-3)]">تاریخ تولد</label>
                  <input
                    type="text"
                    value={birthDate}
                    onChange={e => setBirthDate(e.target.value)}
                    placeholder="1375/01/01"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] text-[13px] font-bold text-[var(--label)] mt-1 font-mono text-center"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGender('male')}
                    className={`py-2 rounded-xl text-[12px] font-black cursor-pointer ${gender === 'male' ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-2)]'}`}
                  >
                    مرد
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender('female')}
                    className={`py-2 rounded-xl text-[12px] font-black cursor-pointer ${gender === 'female' ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-2)]'}`}
                  >
                    زن
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4 / 18: بزرگترین چالش برای رسیدن به هدفتان */}
          {step === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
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

          {/* STEP 5 / 18: چقدر تجربه تمرین دارید؟ */}
          {step === 4 && (
            <motion.div key="s4" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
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

          {/* STEP 6 / 18: شدت فعالیت روزانه شما چقدر است؟ */}
          {step === 5 && (
            <motion.div key="s5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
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

          {/* STEP 7 / 18: هدف اصلی تمرین */}
          {step === 6 && (
            <motion.div key="s6" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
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

          {/* STEP 8 / 18: قد و وزن و وزن هدف + پیش‌نمایش BMI (مطابق عکس ۱) */}
          {step === 7 && (
            <motion.div key="s7" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
              <h2 className="text-[19px] font-black text-[var(--label)] text-center">قد و وزن</h2>

              {/* Unit Switcher: متریک / امپریال */}
              <div className="flex justify-center">
                <div className="flex bg-[var(--surface-2)] p-1 rounded-xl text-[11px] font-black border border-black/5 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => setHeightUnit('metric')}
                    className={`px-3 py-1 rounded-lg cursor-pointer ${heightUnit === 'metric' ? 'bg-[var(--surface-card)] text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'}`}
                  >
                    متریک (کیلوگرم/سانتی‌متر)
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeightUnit('imperial')}
                    className={`px-3 py-1 rounded-lg cursor-pointer ${heightUnit === 'imperial' ? 'bg-[var(--surface-card)] text-[var(--label)] shadow-xs' : 'text-[var(--label-3)]'}`}
                  >
                    امپریال (پوند/اینچ)
                  </button>
                </div>
              </div>

              {/* Stepper Columns: قد فعلی و وزن فعلی */}
              <div className="grid grid-cols-2 gap-3 text-center">
                {/* Height Picker Column */}
                <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-1">
                  <div className="text-[11px] font-bold text-[var(--label-3)]">قد فعلی خود را انتخاب کنید</div>
                  <div className="text-[11px] text-[var(--label-3)] opacity-40 font-mono">170 cm</div>
                  <div className="text-[18px] font-black text-[var(--label)] font-mono py-1 border-y border-[#0284C7]">
                    {heightCm} cm
                  </div>
                  <div className="text-[11px] text-[var(--label-3)] opacity-40 font-mono">172 cm</div>
                  <div className="flex justify-center gap-1.5 pt-2">
                    <button type="button" onClick={() => setHeightCm(h => Math.max(120, h - 1))} className="w-8 h-8 rounded-lg bg-[var(--surface-3)] font-bold text-sm cursor-pointer">-</button>
                    <button type="button" onClick={() => setHeightCm(h => Math.min(230, h + 1))} className="w-8 h-8 rounded-lg bg-[var(--surface-3)] font-bold text-sm cursor-pointer">+</button>
                  </div>
                </div>

                {/* Weight Picker Column */}
                <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-1">
                  <div className="text-[11px] font-bold text-[var(--label-3)]">وزن فعلی خود را انتخاب کنید</div>
                  <div className="text-[11px] text-[var(--label-3)] opacity-40 font-mono">69 kg</div>
                  <div className="text-[18px] font-black text-[var(--label)] font-mono py-1 border-y border-[#0284C7]">
                    {weightKg} kg
                  </div>
                  <div className="text-[11px] text-[var(--label-3)] opacity-40 font-mono">71 kg</div>
                  <div className="flex justify-center gap-1.5 pt-2">
                    <button type="button" onClick={() => setWeightKg(w => Math.max(35, w - 1))} className="w-8 h-8 rounded-lg bg-[var(--surface-3)] font-bold text-sm cursor-pointer">-</button>
                    <button type="button" onClick={() => setWeightKg(w => Math.min(220, w + 1))} className="w-8 h-8 rounded-lg bg-[var(--surface-3)] font-bold text-sm cursor-pointer">+</button>
                  </div>
                </div>
              </div>

              {/* Target Weight Selector (وزن هدف خود را انتخاب کنید) */}
              <div className="p-3 rounded-2xl bg-[var(--surface-2)] text-center border border-black/5 dark:border-white/5 space-y-1 max-w-xs mx-auto">
                <div className="text-[11px] font-bold text-[var(--label-3)]">وزن هدف خود را انتخاب کنید</div>
                <div className="text-[17px] font-black text-[#0284C7] font-mono py-1 border-y border-[#0284C7]/50">
                  {targetWeightKg} kg
                </div>
                <div className="flex justify-center gap-2 pt-1">
                  <button type="button" onClick={() => setTargetWeightKg(w => Math.max(35, w - 1))} className="px-3 py-1 rounded-lg bg-[var(--surface-3)] font-bold text-xs cursor-pointer">-1</button>
                  <button type="button" onClick={() => setTargetWeightKg(w => Math.min(220, w + 1))} className="px-3 py-1 rounded-lg bg-[var(--surface-3)] font-bold text-xs cursor-pointer">+1</button>
                </div>
              </div>

              {/* Blood Type Selector (گروه خونی) */}
              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2 max-w-xs mx-auto">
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

              {/* Live BMI Preview Card (سبز با کارت مشخصات، مطابق عکس ۱) */}
              <div className="p-3.5 rounded-3xl bg-emerald-500/10 border border-emerald-500/25 space-y-2 text-center">
                <div className="text-[12px] font-black text-emerald-600 dark:text-emerald-400">
                  پیش‌نمایش شاخص توده بدنی (BMI)
                </div>
                <div className="inline-flex items-center gap-3 bg-[var(--surface-card)] px-5 py-2.5 rounded-2xl shadow-sm border border-emerald-500/30">
                  <div className="text-start">
                    <div className="text-[13px] font-black text-emerald-600 dark:text-emerald-400">{bmiInfo.labelFa}</div>
                    <div className="text-[10px] text-[var(--label-3)]">دسته‌بندی</div>
                  </div>
                  <div className="text-[24px] font-black font-mono text-emerald-500 tabular-nums">
                    {bmiInfo.bmi}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 9 / 18: اندازه‌گیری اعضای بدن (اختیاری، مطابق عکس ۲) */}
          {step === 8 && (
            <motion.div key="s8" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3 text-center">
              <h2 className="text-[18px] font-black text-[var(--label)]">اندازه‌گیری اعضای بدن (اختیاری)</h2>
              <p className="text-[11px] text-[var(--label-3)]">برای ثبت دقیق سایز عضلات، روی هر بخش کلیک کنید.</p>

              {/* Athletic Silhouette with Interactive Measurement Points */}
              <div className="relative mx-auto w-64 h-80 rounded-2xl bg-[var(--surface-2)] flex items-center justify-center overflow-hidden border border-black/5 dark:border-white/5">
                <Icon name="figureStrength" style={{ fontSize: 180 }} className="text-[var(--label-3)] opacity-20" />

                {/* Orange Dot Interactive Points (مطابق عکس ۲) */}
                {[
                  { id: 'chest', label: 'سینه', top: '28%', left: '50%' },
                  { id: 'arm_left', label: 'بازوی چپ', top: '34%', left: '74%' },
                  { id: 'arm_right', label: 'بازوی راست', top: '34%', left: '26%' },
                  { id: 'waist', label: 'کمر', top: '48%', left: '50%' },
                  { id: 'thigh_left', label: 'ران چپ', top: '65%', left: '60%' },
                  { id: 'thigh_right', label: 'ران راست', top: '65%', left: '40%' },
                  { id: 'calf', label: 'ساق', top: '82%', left: '50%' },
                ].map(pt => {
                  const val = measurements[pt.id]
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => {
                        const input = typeof window !== 'undefined' && typeof window.prompt === 'function'
                          ? window.prompt(`اندازه ${pt.label} (سانتی‌متر):`, val || '35')
                          : null
                        if (input) setMeasurements(prev => ({ ...prev, [pt.id]: Number(input) || 0 }))
                      }}
                      style={{ top: pt.top, left: pt.left, transform: 'translate(-50%, -50%)' }}
                      className="absolute flex items-center gap-1 cursor-pointer"
                    >
                      <span className="w-5 h-5 rounded-full bg-orange-500 shadow-md ring-2 ring-white flex items-center justify-center animate-pulse" />
                      {val > 0 && (
                        <span className="text-[9.5px] font-black bg-emerald-500 text-white px-1.5 py-0.5 rounded-md shadow-xs">
                          {val}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 10 / 18: ریتم خواب و بیداری */}
          {step === 9 && (
            <motion.div key="s9" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center">زمان خواب و بیداری روزانه</h2>
              <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                <div className="p-3 rounded-2xl bg-[var(--surface-2)] text-center">
                  <Icon name="sun" style={{ fontSize: 16 }} className="text-amber-500 mx-auto mb-1" />
                  <label className="text-[11px] font-bold text-[var(--label-3)]">ساعت بیداری</label>
                  <input
                    type="time"
                    value={wakeTime}
                    onChange={e => setWakeTime(e.target.value)}
                    className="w-full text-center text-[15px] font-mono font-black text-[var(--label)] mt-1 bg-transparent"
                  />
                </div>
                <div className="p-3 rounded-2xl bg-[var(--surface-2)] text-center">
                  <Icon name="moon" style={{ fontSize: 16 }} className="text-indigo-400 mx-auto mb-1" />
                  <label className="text-[11px] font-bold text-[var(--label-3)]">ساعت خواب</label>
                  <input
                    type="time"
                    value={sleepTime}
                    onChange={e => setSleepTime(e.target.value)}
                    className="w-full text-center text-[15px] font-mono font-black text-[var(--label)] mt-1 bg-transparent"
                  />
                </div>
              </div>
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

          {/* STEP 13 / 18: به کدام وسایل در محل تمرین دسترسی دارید؟ */}
          {step === 12 && (
            <motion.div key="s12" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                به کدام وسایل در محل تمرین دسترسی دارید؟
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                {ACCESSIBLE_EQUIPMENT_OPTIONS.map(opt => {
                  const sel = equipment.includes(opt.id)
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleMultiItem(equipment, setEquipment, opt.id)}
                      className={`p-3 rounded-2xl border text-start flex items-center justify-between cursor-pointer ${
                        sel ? 'bg-[#0284C7]/15 border-[#0284C7] text-[#0284C7]' : 'bg-[var(--surface-2)] border-transparent text-[var(--label)]'
                      }`}
                    >
                      <span className="text-[12.5px] font-black">{opt.labelFa}</span>
                      <div className={`w-4 h-4 rounded-md border flex items-center justify-center ${sel ? 'bg-[#0284C7] border-[#0284C7] text-white' : 'border-black/20 dark:border-white/20'}`}>
                        {sel && <Icon name="check" style={{ fontSize: 10 }} />}
                      </div>
                    </button>
                  )
                })}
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

          {/* STEP 15 / 18: مدت زمان هر جلسه تمرین */}
          {step === 14 && (
            <motion.div key="s14" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
              <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                مدت زمان هر جلسه تمرین شما چقدر باشد؟
              </h2>
              <div className="grid grid-cols-2 gap-2.5 pt-3">
                {[30, 45, 60, 90].map(mins => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setSessionDuration(mins)}
                    className={`p-4 rounded-2xl border text-center cursor-pointer ${
                      sessionDuration === mins ? 'bg-[#0284C7] text-white font-black' : 'bg-[var(--surface-2)] border-transparent'
                    }`}
                  >
                    <span className="text-[17px] font-mono font-black">{toPersianDigits(mins)}</span>
                    <span className="text-[11px] block mt-0.5">دقیقه</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* STEP 16 / 18: کدام عضلات تمرکز اصلی شماست؟ (با سوییچ نمای پشت/جلو، مطابق عکس ۳) */}
          {step === 15 && (
            <motion.div key="s15" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3 text-center">
              <h2 className="text-[18px] font-black text-[var(--label)]">کدام عضلات تمرکز اصلی شماست؟</h2>

              {/* View Toggle: نمای جلو / نمای پشت */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setMuscleView(v => (v === 'front' ? 'back' : 'front'))}
                  className="px-5 py-2 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-black text-[12.5px] flex items-center gap-2 shadow-sm cursor-pointer transition-all"
                >
                  <Icon name="refresh" style={{ fontSize: 13 }} />
                  <span>{muscleView === 'front' ? 'نمای پشت' : 'نمای جلو'}</span>
                </button>
              </div>

              {/* Muscle Selection Cards Grid */}
              <div className="grid grid-cols-2 gap-2 pt-2 text-start">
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

              <div className="text-[11px] text-[var(--label-3)] font-bold pt-2">
                تعداد عضله انتخاب شده: {toPersianDigits(focusMuscles.length)}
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

      {/* 3. Action Footer (دکمه ادامه زرد مطابق عکس‌ها) */}
      <footer className="pt-2 border-t border-black/5 dark:border-white/10">
        {step < TOTAL_STEPS - 1 ? (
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
