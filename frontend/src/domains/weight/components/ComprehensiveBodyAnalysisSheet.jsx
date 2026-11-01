import { useState, useMemo, useEffect, useRef, useCallback } from 'react'

import { motion, AnimatePresence } from 'framer-motion'

import { renderStep0, renderStep1, renderStep2, renderStep3, renderStep4, renderStep5 } from './comprehensive/steps-a.jsx'

import { renderStep6, renderStep7, renderStep8, renderStep9, renderStep10, renderStep11 } from './comprehensive/steps-b.jsx'

import { renderStep12, renderStep13, renderStep14, renderStep15, renderStep16 } from './comprehensive/steps-c.jsx'

import Icon from '@shared/ui/Icon.jsx'

import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

import { profileOf, calculateBMI, calculateBMR, GYM_MACHINES_OPTIONS, getFirstIncompleteStep, getQuestionnaireStats } from '@shared/lib/profile/profile-model.js'

import { FOCUS_TO_BODYMAP_SLUGS } from './comprehensive/maps.js'

import { DEFERRED_STEPS, QUICK_STEP_INDICES, STEP_HEADERS, LIST_SELECTION_REACTIONS } from './comprehensive/step-presets.js'

import { PersianBirthDatePicker } from './comprehensive/fields.jsx'

import { useHealthImport } from './comprehensive/health-import.js'

import { syncBodyAnalysisToStore } from './comprehensive/profile-sync.js'

import { useStore } from '@store/core/useStore.js'

import { buildTailoredTrialPlan, applyTrialPlanToStore } from '../../workout/lib/trial-plan.js'

import { grantProfileBonus } from '../../subscription/lib/subscription.js'

import { BodyMeasurementMap } from '../../stats/index.js'

import BodyMap from '@shared/ui/charts/BodyMap.jsx'

import Cute3dMascotSvg from '@shared/ui/Cute3dMascotSvg.jsx'

import { vibrate } from '@app/lib/sound.js'

// Steps that can be deferred with just-in-time unlocking in their dedicated views
/**
 * Comprehensive 17-step Body & Fitness Analysis Flow (آنالیز جامع ۱۷ مرحله‌ای فیتنس و فیزیولوژی)
 * Accessible on-demand for deep physical modeling and AI routine prescription.
 * Supports progressive profiling ('quick' mode = 7 day-1 core steps, 'full' mode = 17 comprehensive steps).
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

  const hasCompletedAnalysis = useMemo(() => {
    return Boolean(
      currentProfile?.fullAnalysisDone ||
      currentProfile?.deepProfileDone ||
      getQuestionnaireStats(currentProfile)?.isComplete
    )
  }, [currentProfile])

  const [profilingMode, setProfilingMode] = useState(mode || 'full') // 'quick' | 'full'
  const isQuickMode = profilingMode === 'quick'

  const activeStepsList = useMemo(() => {
    return isQuickMode ? QUICK_STEP_INDICES : Array.from({ length: 17 }, (_, i) => i)
  }, [isQuickMode])

  // Current Step: 0 to 16 (display 1 to 17) - Auto resume to first unfilled step if startAtStep is null/undefined
  const initialStep = useMemo(() => {
    if (typeof startAtStep === 'number' && startAtStep >= 0 && startAtStep < 17) {
      return startAtStep
    }
    const firstIncomplete = getFirstIncompleteStep(currentProfile)
    if (isQuickMode && !QUICK_STEP_INDICES.includes(firstIncomplete)) {
      return QUICK_STEP_INDICES.find(idx => idx >= firstIncomplete) ?? 0
    }
    return firstIncomplete
  }, [startAtStep, currentProfile, isQuickMode])

  const [step, setStep] = useState(initialStep)

  // 1. Occupation & Lifestyle (کارت چیه؟) — several answers allowed, never all of them
  const [occupations, setOccupations] = useState(
    Array.isArray(currentProfile.occupations) && currentProfile.occupations.length
      ? currentProfile.occupations
      : []
  )
  const occupation = occupations[0] || ''

  // 2. Identity & Solar Birth Date
  const [fullName, setFullName] = useState(currentProfile.fullName || '')
  const [gender, setGender] = useState(currentProfile.gender || 'male')
  const [mascotName, setMascotName] = useState(currentProfile.mascotName || 'فندق')
  const [mascotColor, setMascotColor] = useState(currentProfile.mascotColor || 'blue')
  const [avatarId, setAvatarId] = useState(currentProfile.avatarId || 'lion_beast')
  const [birthDate, setBirthDate] = useState(currentProfile.birthDate || '1375/01/01')
  const [bloodType, setBloodType] = useState(currentProfile.bloodType || '')

  // 3. Biggest Challenge — several answers allowed, never all of them
  const [biggestChallenges, setBiggestChallenges] = useState(
    Array.isArray(currentProfile.biggestChallenges) && currentProfile.biggestChallenges.length
      ? currentProfile.biggestChallenges
      : []
  )
  const biggestChallenge = biggestChallenges[0] || ''

  // 4. Training Experience
  const [trainingExperience, setTrainingExperience] = useState(currentProfile.trainingExperienceRange || '1_to_2y')

  // 5. Weekly Workout Days (1 to 7) & Derived Daily Activity
  const [workoutDays, setWorkoutDays] = useState(currentProfile.workoutDaysPerWeek || 4)
  const dailyActivity = useMemo(() => {
    const d = Number(workoutDays) || 4
    if (d <= 2) return 'light'
    if (d <= 4) return 'moderate'
    if (d <= 6) return 'heavy'
    return 'extreme'
  }, [workoutDays])

  // 6. Fitness Goal — several answers allowed, never all of them
  const [goals, setGoals] = useState(
    Array.isArray(currentProfile.goals) && currentProfile.goals.length
      ? currentProfile.goals
      : []
  )
  const goal = goals[0] || ''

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

  // 14. Workout Duration per Session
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

  const currentMeta = STEP_HEADERS[step] || {
    titleFa: isFa ? `مرحله ${toPersianDigits(currentStepNum)}` : `Step ${currentStepNum}`,
    subtitleFa: '',
    category: isFa ? 'آنالیز بدن' : 'Body Analysis',
    icon: 'clipboard',
  }

  const toggleMultiItem = (list, setList, id) => {
    setList(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  const toggleSupplement = (id) => {
    setSupplements(prev => {
      if (id === 'none') {
        return prev.includes('none') ? [] : ['none']
      }
      const filtered = prev.filter(x => x !== 'none')
      return filtered.includes(id) ? filtered.filter(x => x !== id) : [...filtered, id]
    })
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
  const { healthImporting, handleImportAppleHealth } = useHealthImport({
    isFa,
    toast,
    setGender,
    setBirthDate,
    setHeightCm,
    setWeightKg,
    setTrainingExperience,
    setWorkoutDays,
  })

  const syncCurrentDataToStore = (overrides = {}) => syncBodyAnalysisToStore({
    update,
    currentProfile,
    overrides,
    draft: {
      occupation, occupations, preferredMachines, fullName, gender, mascotName, mascotColor, avatarId,
      birthDate, bloodType, biggestChallenge, biggestChallenges, trainingExperience, dailyActivity,
      goal, goals, heightCm, weightKg, targetWeightKg, measurements, wakeTime, sleepTime, dietaryStyle,
      workoutLocation, equipment, workoutDays, sessionDuration, focusMuscles, hasInjuries, injuryZones,
      supplements,
    },
  })

  // Auto-sync whenever user leaves or component unmounts
  useEffect(() => {
    return () => {
      syncCurrentDataToStore()
    }
  }, [
    occupations, preferredMachines, fullName, gender, mascotName, mascotColor, avatarId, birthDate, bloodType, biggestChallenges,
    trainingExperience, dailyActivity, goals, heightCm, weightKg, targetWeightKg,
    measurements, wakeTime, sleepTime, dietaryStyle, workoutLocation, equipment,
    workoutDays, sessionDuration, focusMuscles, hasInjuries, injuryZones, supplements
  ])

  const handleClose = () => {
    vibrate(6)
    syncCurrentDataToStore()
    if (close) close()
  }

  const handleResetToStart = () => {
    vibrate(10)
    syncCurrentDataToStore()
    setStep(activeStepsList[0] || 0)
  }

  const handlePrev = () => {
    vibrate(8)
    syncCurrentDataToStore()
    if (isQuickMode) {
      const prevPos = Math.max(0, currentStepPos - 1)
      setStep(activeStepsList[prevPos])
    } else {
      setStep(s => Math.max(0, s - 1))
    }
  }

  const handleNext = () => {
    vibrate(8)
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
          occupations,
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
          biggestChallenges,
          trainingExperienceRange: trainingExperience,
          dailyActivityIntensity: dailyActivity,
          goal,
          goals,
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
        toast(isFa ? 'آنالیز ۱۷ مرحله‌ای با موفقیت ذخیره شد و پرونده بیومتریک تکمیل گردید!' : '17-step fitness analysis completed successfully!')
      }
    }
    if (close) close()
  }

  // Active automatic character reaction state for list questions
  const [activeReaction, setActiveReaction] = useState(null)
  const reactionTimerRef = useRef(null)
  const handleNextRef = useRef(handleNext)
  handleNextRef.current = handleNext

  const dismissReactionNow = useCallback(() => {
    if (reactionTimerRef.current) {
      clearTimeout(reactionTimerRef.current)
      reactionTimerRef.current = null
    }
    setActiveReaction(null)
    if (handleNextRef.current) {
      handleNextRef.current()
    }
  }, [])

  const handleListSelect = useCallback((field, key, updaterFn) => {
    updaterFn()
    const reactionData = LIST_SELECTION_REACTIONS[field]?.[key]
    if (reactionData) {
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current)
      setActiveReaction(reactionData)
      reactionTimerRef.current = setTimeout(() => {
        setActiveReaction(null)
        if (handleNextRef.current) {
          handleNextRef.current()
        }
      }, 2200)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current)
    }
  }, [])


  const stepScope = { activeMeasurementKey, biggestChallenges, birthDate, bloodType, bmiInfo, bodyMapLoad, dietaryStyle, equipment, focusMuscles, fullName, gender, goals, handleImportAppleHealth, handleListSelect, hasCompletedAnalysis, hasInjuries, healthImporting, heightCm, heightUnit, injuryZones, isFa, measurements, muscleTab, muscleView, occupations, preferredMachines, sessionDuration, setActiveMeasurementKey, setBiggestChallenges, setBirthDate, setBloodType, setDietaryStyle, setEquipment, setFocusMuscles, setFullName, setGender, setGoals, setHasInjuries, setHeightCm, setHeightUnit, setInjuryZones, setMeasurements, setMuscleTab, setMuscleView, setOccupations, setSessionDuration, setSleepTime, setTargetWeightKg, setTrainingExperience, setWakeTime, setWeightKg, setWorkoutDays, setWorkoutLocation, sleepTime, supplements, targetWeightKg, toggleMachine, toggleMultiItem, toggleSupplement, trainingExperience, wakeTime, weightKg, workoutDays, workoutLocation }
  return (
    <div
      dir="rtl"
      className="comprehensive-analysis-sheet w-full max-w-xl mx-auto text-start select-none flex-1 flex flex-col min-h-0 h-full overflow-hidden pt-1 pb-1"
    >
      {/* 1. Header Bar with Step Badge, Nav Chevrons, Quick Jump & Close */}
      <header className="shrink-0 pb-2.5 border-b border-black/5 dark:border-white/10 mb-2 space-y-2">
        {/* Top Control Bar */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Chevron Nav on Right (Start in RTL) - Explicit LTR with clean directional arrows */}
          <div className="flex items-center gap-1" dir="ltr">
               {/* Right Button (>): always NEXT / مرحله بعد */}
            <button
              type="button"
              disabled={isLastStep}
              onClick={handleNext}
              aria-label="مرحله بعد"
              title="مرحله بعد"
              className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)] active:scale-90 disabled:opacity-25 disabled:pointer-events-none cursor-pointer transition-all shadow-2xs"
            >
              <Icon name="chevronRight" className="w-3.5 h-3.5" />
            </button>
            {/* Left Button (<): always PREVIOUS / مرحله قبل */}
            <button
              type="button"
              disabled={isFirstStep}
              onClick={handlePrev}
              aria-label="مرحله قبل"
              title="مرحله قبل"
              className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)] active:scale-90 disabled:opacity-25 disabled:pointer-events-none cursor-pointer transition-all shadow-2xs"
            >
              <Icon name="chevronLeft" className="w-3.5 h-3.5" />
            </button>

          </div>

          {/* Mode Switcher Pill: سریع (۷ مرحله) vs جامع (۱۷ مرحله) */}
          <div className="flex bg-[var(--surface-2)] p-0.5 sm:p-1 rounded-2xl border border-black/5 dark:border-white/10 text-[10.5px] sm:text-[11px] font-bold shadow-inner">
            <button
              type="button"
              onClick={() => {
                vibrate(10)
                setProfilingMode('quick')
                if (!QUICK_STEP_INDICES.includes(step)) {
                  const closest = [...QUICK_STEP_INDICES].reverse().find(i => i <= step) ?? QUICK_STEP_INDICES[0]
                  setStep(closest)
                }
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-xl cursor-pointer transition-all duration-200 flex items-center gap-1 sm:gap-1.5 ${
                isQuickMode
                  ? 'bg-[#0284C7] text-white shadow-xs font-black'
                  : 'text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              <span className="text-amber-300">⚡</span>
              <span>سریع</span>
              <span className={`text-[9px] font-mono px-1 rounded-full ${isQuickMode ? 'bg-white/20 text-white' : 'bg-black/5 dark:bg-white/10 text-[var(--label-3)]'}`}>
                {toPersianDigits(QUICK_STEP_INDICES.length)}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                vibrate(10)
                setProfilingMode('full')
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-xl cursor-pointer transition-all duration-200 flex items-center gap-1 sm:gap-1.5 ${
                !isQuickMode
                  ? 'bg-[var(--surface-card)] text-[#0284C7] dark:text-sky-400 shadow-xs font-black border border-black/5 dark:border-white/10'
                  : 'text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              <span>📋</span>
              <span>جامع</span>
              <span className={`text-[9px] font-mono px-1 rounded-full ${!isQuickMode ? 'bg-sky-500/15 text-[#0284C7] dark:text-sky-300' : 'bg-black/5 dark:bg-white/10 text-[var(--label-3)]'}`}>
                {toPersianDigits(17)}
              </span>
            </button>
          </div>

          {/* Right Section in RTL: Step Badge & Close */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* Step Counter Badge with restart button */}
            <button
              type="button"
              onClick={handleResetToStart}
              title={currentStepNum > 1 ? 'ویرایش از ابتدا (شروع از مرحله ۱)' : 'مرحله فعلی'}
              className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-sky-600 to-[#0284C7] hover:from-sky-700 hover:to-blue-600 active:scale-95 text-white font-black text-[12px] shadow-xs tabular-nums tracking-wide flex items-center justify-center gap-1 cursor-pointer transition-all"
            >
              <span dir="ltr">
                {currentStepNum} / {TOTAL_STEPS}
              </span>
              {currentStepNum > 1 && (
                <Icon name="refresh" className="w-2.5 h-2.5 opacity-80" />
              )}
            </button>

            {/* Close Button on Left (End in RTL) */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="بستن"
              title="بستن"
              className="w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)] active:scale-90 flex items-center justify-center cursor-pointer transition-all shadow-2xs"
            >
              <Icon name="xmark" className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Step Context Banner: Current Step Title, Category & Progress % */}
        <div className="flex items-center justify-between gap-2 px-1 py-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-xl bg-[#0284C7]/10 dark:bg-sky-500/15 text-[#0284C7] dark:text-sky-400 flex items-center justify-center shrink-0 border border-[#0284C7]/20">
              <Icon name={currentMeta.icon} className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[12.5px] font-black text-[var(--label)] truncate">
                  {currentMeta.titleFa}
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--label-3)] text-[9.5px] font-bold shrink-0">
                  {currentMeta.category}
                </span>
              </div>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-500/10 text-[#0284C7] dark:text-sky-400 text-[11px] font-black tabular-nums">
            <span>{toPersianDigits(progressPercent)}٪</span>
            <span className="text-[9.5px] font-normal text-[var(--label-3)]">پیشرفت</span>
          </div>
        </div>

        {/* Interactive Segmented Step Track for Quick Jumping */}
        <div className="w-full pt-0.5">
          <div className="flex items-center gap-1 w-full" dir="rtl">
            {activeStepsList.map((stepIdx, pos) => {
              const isCompleted = pos < currentStepPos
              const isCurrent = pos === currentStepPos
              const meta = STEP_HEADERS[stepIdx] || { titleFa: `مرحله ${pos + 1}` }
              return (
                <button
                  key={stepIdx}
                  type="button"
                  onClick={() => {
                    vibrate(8)
                    syncCurrentDataToStore()
                    setStep(stepIdx)
                  }}
                  title={`${toPersianDigits(pos + 1)}. ${meta.titleFa}`}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-200 cursor-pointer ${
                    isCurrent
                      ? 'bg-[#0284C7] ring-2 ring-[#0284C7]/30 scale-y-125'
                      : isCompleted
                      ? 'bg-[#0284C7]/60 hover:bg-[#0284C7]/80'
                      : 'bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20'
                  }`}
                />
              )
            })}
          </div>
        </div>
      </header>

      {/* 2. Scrollable Body Content */}
      <main className="flex-1 min-h-0 overflow-y-auto px-1 pb-2">
        {/* Deferred step helper alert */}
        {!activeReaction && DEFERRED_STEPS[step] && (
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
          {/* Reaction Screen overlay on list option selection */}
          {activeReaction && (
            <motion.div
              key="active-selection-reaction"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -12 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={dismissReactionNow}
              className="w-full flex-1 min-h-[360px] flex flex-col items-center justify-center text-center p-6 cursor-pointer select-none space-y-4 my-auto"
              dir="rtl"
            >
              {/* Mascot 3D badge */}
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-sky-400/20 via-[#0284C7]/15 to-blue-500/25 border border-[#0284C7]/30 flex items-center justify-center shadow-md relative">
                <Cute3dMascotSvg size={52} mood="happy" idPrefix="choiceReactionMascot" />
                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#0284C7]" />
                </span>
              </div>

              {/* Tag */}
              {activeReaction.tag && (
                <span className="text-[12px] font-black px-3.5 py-1 rounded-full bg-[#0284C7]/15 text-[#0284C7] dark:text-sky-300 border border-[#0284C7]/25 shadow-xs">
                  {activeReaction.tag}
                </span>
              )}

              {/* Title & Subtitle */}
              <div className="space-y-1.5 max-w-sm">
                <h3 className="text-[22px] sm:text-[25px] font-black text-[var(--label)] leading-snug tracking-tight m-0">
                  {activeReaction.title}
                </h3>
                {activeReaction.subtitle && (
                  <div className="text-[15px] sm:text-[16.5px] font-bold text-[var(--label-2)] leading-normal">
                    {activeReaction.subtitle}
                  </div>
                )}
              </div>

              {/* Description */}
              {activeReaction.desc && (
                <p className="text-[12.5px] text-[var(--label-3)] leading-relaxed max-w-xs font-medium m-0">
                  {activeReaction.desc}
                </p>
              )}

              {/* Auto-advance progress indicator */}
              <div className="pt-3 flex flex-col items-center gap-1.5">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#0284C7]/10 text-[11px] text-[#0284C7] dark:text-sky-400 font-black">
                  <span>در حال رفتن به مرحله بعد</span>
                  <Icon name="arrowLeft" style={{ fontSize: 11 }} />
                </div>
                <span className="text-[9.5px] text-[var(--label-3)] opacity-70">
                  (برای عبور سریع روی صفحه ضربه بزنید)
                </span>
              </div>
            </motion.div>
          )}

          {/* STEP 1 / 17: شغل و سبک زندگی شما (کارت چیه؟) */}
          {!activeReaction && step === 0 && renderStep0(stepScope)}

          {/* STEP 2 / 18: مشخصات فردی و هویت */}
          {!activeReaction && step === 1 && renderStep1(stepScope)}

          {/* STEP 3 / 18: بزرگترین چالش برای رسیدن به هدفتان */}
          {!activeReaction && step === 2 && renderStep2(stepScope)}

          {/* STEP 4 / 17: چقدر تجربه تمرین دارید؟ */}
          {!activeReaction && step === 3 && renderStep3(stepScope)}

          {/* STEP 5 / 17: هدف اصلی تمرین */}
          {!activeReaction && step === 4 && renderStep4(stepScope)}

          {/* STEP 6 / 17: قد و استایل بدنی */}
          {!activeReaction && step === 5 && renderStep5(stepScope)}

          {/* STEP 7 / 17: وزن، وزن هدف، گروه خونی و شاخص BMI */}
          {!activeReaction && step === 6 && renderStep6(stepScope)}

          {/* STEP 8 / 17: اندازه‌گیری اعضای بدن (اختیاری) با کامپوننت جامع BodyMeasurementMap */}
          {!activeReaction && step === 7 && renderStep7(stepScope)}

          {/* STEP 9 / 17: ریتم خواب و بیداری با فیلدهای بازشونده و استپر زمان */}
          {!activeReaction && step === 8 && renderStep8(stepScope)}

          {/* STEP 10 / 17: آیا رژیم غذایی خاصی دارید؟ */}
          {!activeReaction && step === 9 && renderStep9(stepScope)}

          {/* STEP 11 / 17: کجا می‌توانید تمرین کنید؟ */}
          {!activeReaction && step === 10 && renderStep10(stepScope)}

          {/* STEP 12 / 17: کدوم دستگاه‌ها کار می‌کنی؟ (با فعال‌سازی خودکار تجهیزات) */}
          {!activeReaction && step === 11 && renderStep11(stepScope)}

          {/* STEP 13 / 17: چند روز در هفته می‌توانید تمرین کنید؟ (۱ تا ۷ روز) */}
          {!activeReaction && step === 12 && renderStep12(stepScope)}

          {/* STEP 14 / 17: مدت زمان هر جلسه تمرین با کرونومتر گردان */}
          {!activeReaction && step === 13 && renderStep13(stepScope)}

          {/* STEP 15 / 17: کدام عضلات تمرکز اصلی شماست؟ (تب‌بندی نقشه تصویری بدن / فهرست عضلات) */}
          {!activeReaction && step === 14 && renderStep14(stepScope)}

          {/* STEP 16 / 17: آیا آسیب دیدگی خاصی دارید؟ (بله/خیر با کارت‌های تصویری، مطابق عکس ۴) */}
          {!activeReaction && step === 15 && renderStep15(stepScope)}

          {/* STEP 17 / 17: مکمل‌ها و ذخیره پرونده جامع */}
          {!activeReaction && step === 16 && renderStep16(stepScope)}
        </AnimatePresence>
      </main>

      {/* 3. Action Footer (دکمه ادامه) */}
      <footer className="shrink-0 pt-2 border-t border-black/5 dark:border-white/10 mt-auto">
        {activeReaction ? (
          <button
            type="button"
            onClick={dismissReactionNow}
            className="w-full h-12 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-[14px] font-black flex items-center justify-center gap-2 shadow-sm hover:brightness-105 active:scale-[0.99] cursor-pointer transition-all"
          >
            <span>عبور سریع به مرحله بعد</span>
            <Icon name="chevronRight" style={{ fontSize: 13 }} />
          </button>
        ) : !isLastStep ? (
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

export { DEFERRED_STEPS, QUICK_STEP_INDICES, STEP_HEADERS, LIST_SELECTION_REACTIONS } from './comprehensive/step-presets.js'
export { PersianBirthDatePicker } from './comprehensive/fields.jsx'
