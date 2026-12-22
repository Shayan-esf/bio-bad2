import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  profileOf,
  withProfileUpdated,
  calculateBMI,
  calculateBMR,
  SPECIALTY_OPTIONS,
  SPECIALTY_SPORTS,
} from '@shared/lib/profile/profile-model.js'
import { getAvatarCharacter } from '@domains/companion/index.js'
import { buildTailoredTrialPlan, applyTrialPlanToStore } from '@domains/workout/lib/trial-plan.js'
import { applyWorkoutLocationEquipment } from '@domains/exercises/lib/equipment.js'
import {
  computeProgressPercent,
  buildOnboardingProfileUpdates,
  personalFieldErrors,
} from '../lib/questionnaire-steps.js'
import { toNumber } from '@shared/lib/validation/fields.js'
import QuestionnaireStepSpecialty from './onboarding/QuestionnaireStepSpecialty.jsx'
import QuestionnaireStepSports from './onboarding/QuestionnaireStepSports.jsx'
import QuestionnaireStepPersonalInfo from './onboarding/QuestionnaireStepPersonalInfo.jsx'
import QuestionnaireStepHealth from './onboarding/QuestionnaireStepHealth.jsx'
import QuestionnaireAvatarModal from './onboarding/QuestionnaireAvatarModal.jsx'

/**
 * Onboarding Intake Questionnaire (پرسش‌نامه اول لاگین برای شناخت کاربر)
 * 3-step intake flow shown on first registration or guest entry,
 * automatically populates user's profile upon completion with biometrics,
 * character avatar identity, fitness goals, and starter routines.
 */
export default function OnboardingQuestionnaireView({ onComplete, onSkip, isSheet = false, close, createPlan = false }) {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const pushState = useStore(s => s.pushState)
  const toast = useUI(s => s.toast)

  const currentProfile = useMemo(() => profileOf(S, user), [S, user])

  // Derive initial values from existing profile or user name
  const initialFirstName = currentProfile.firstName || (currentProfile.fullName ? currentProfile.fullName.split(' ')[0] : (user?.name && user.name !== 'Guest' ? user.name.split(' ')[0] : ''))
  const initialLastName = currentProfile.lastName || (currentProfile.fullName ? currentProfile.fullName.split(' ').slice(1).join(' ') : (user?.name && user.name !== 'Guest' ? user.name.split(' ').slice(1).join(' ') : ''))

  const [step, setStep] = useState(0) // 0: specialty, 1: sports, 2: personal info, biometrics & character avatar

  // Step 1: Specialty — several roles may be picked, but never all of them, and none is fine.
  const [specialties, setSpecialties] = useState(() => {
    const stored = Array.isArray(currentProfile.specialties) ? currentProfile.specialties.filter(Boolean) : []
    if (stored.length) return stored
    return SPECIALTY_OPTIONS.some(o => o.id === currentProfile.specialty) ? [currentProfile.specialty] : []
  })
  const specialty = specialties[0] || ''
  const [specialtyOther, setSpecialtyOther] = useState(currentProfile.specialtyOther || '')

  // Step 2: Specialty Sports
  const [sports, setSports] = useState(Array.isArray(currentProfile.sports) ? currentProfile.sports : [])
  const [sportsSearch, setSportsSearch] = useState('')

  // Step 3: Character Avatar Identity
  const [avatarId, setAvatarId] = useState(() => getAvatarCharacter(currentProfile.avatarId).id)
  const [showAvatarPickerModal, setShowAvatarPickerModal] = useState(false)

  // Step 3: Personal Information
  const [firstName, setFirstName] = useState(initialFirstName)
  const [lastName, setLastName] = useState(initialLastName)
  const [experienceYears, setExperienceYears] = useState(
    currentProfile.experienceYears !== null && currentProfile.experienceYears !== undefined
      ? String(currentProfile.experienceYears)
      : '۳'
  )
  const [country, setCountry] = useState(currentProfile.country || 'ایران')
  const [city, setCity] = useState(currentProfile.city || '')
  const [gender, setGender] = useState(currentProfile.gender || 'male')
  const [birthDate, setBirthDate] = useState(currentProfile.birthDate || '')

  // Step 3: Biometrics & Goals
  const [heightCm, setHeightCm] = useState(currentProfile.heightCm ? String(currentProfile.heightCm) : '178')
  const [weightKg, setWeightKg] = useState(currentProfile.weightKg ? String(currentProfile.weightKg) : '76')
  const [bloodType, setBloodType] = useState(currentProfile.bloodType || '')
  const [goal, setGoal] = useState(currentProfile.goal || 'hypertrophy')
  const [workoutDaysPerWeek, setWorkoutDaysPerWeek] = useState(currentProfile.workoutDaysPerWeek || 3)
  const [workoutLocation, setWorkoutLocation] = useState(currentProfile.workoutLocation || 'commercial_gym')
  const [availableEquipment, setAvailableEquipment] = useState(null)
  const [autoAssignRoutines, setAutoAssignRoutines] = useState(true)

  // Step 4: Health conditions, medications & allergies
  const [medicalConditions, setMedicalConditions] = useState(() => currentProfile.medicalConditions || [])
  const [medicalConditionsOther, setMedicalConditionsOther] = useState(() => currentProfile.medicalConditionsOther || '')
  const [medications, setMedications] = useState(() => currentProfile.medications || [])
  const [medicationsOther, setMedicationsOther] = useState(() => currentProfile.medicationsOther || '')
  const [foodAllergies, setFoodAllergies] = useState(() => currentProfile.foodAllergies || [])
  const [foodAllergiesOther, setFoodAllergiesOther] = useState(() => currentProfile.foodAllergiesOther || '')
  const [foodAllergySeverity, setFoodAllergySeverity] = useState(() => currentProfile.foodAllergySeverity || {})
  const [drugAllergies, setDrugAllergies] = useState(() => currentProfile.drugAllergies || [])
  const [drugAllergiesOther, setDrugAllergiesOther] = useState(() => currentProfile.drugAllergiesOther || '')

  // Computed Biometrics
  const numHeight = toNumber(heightCm)
  const numWeight = toNumber(weightKg)
  const bmiInfo = useMemo(() => calculateBMI(numHeight, numWeight), [numHeight, numWeight])
  const bmrValue = useMemo(() => calculateBMR(numHeight, numWeight, gender, birthDate), [numHeight, numWeight, gender, birthDate])

  // Every box of the intake that can hold something that is not what it means, worded as it is
  // typed. An empty optional is a choice, not a mistake, so it says nothing.
  const fieldErrors = useMemo(() => personalFieldErrors({
    firstName,
    lastName,
    city,
    country,
    specialtyOther: specialties.includes('other') ? specialtyOther : '',
    experienceYears,
    birthDate,
    heightCm,
    weightKg,
  }), [firstName, lastName, city, country, specialties, specialtyOther, experienceYears, birthDate, heightCm, weightKg])

  // Current Character Details
  const selectedCharacter = getAvatarCharacter(avatarId)

  // Filter sports list by search query
  const filteredSports = useMemo(() => {
    const q = sportsSearch.trim().toLowerCase()
    if (!q) return SPECIALTY_SPORTS
    return SPECIALTY_SPORTS.filter(s => s.toLowerCase().includes(q))
  }, [sportsSearch])

  // Sports toggle
  const toggleSport = sportName => {
    setSports(prev => {
      if (prev.includes(sportName)) {
        return prev.filter(s => s !== sportName)
      }
      return [...prev, sportName]
    })
  }

  // Handle Skip
  const handleSkip = async () => {
    update(s => {
      const next = withProfileUpdated(s, {
        onboardingSkipped: true,
      })
      Object.assign(s, next)
    })
    toast('می‌توانید بعداً از بخش تنظیمات و پروفایل، مشخصات خود را تکمیل کنید.')
    if (onSkip) onSkip()
    if (close) close()
    if (user) {
      try { await pushState() } catch { /* ignore sync errors on skip */ }
    }
  }

  // Handle Complete & Save
  const handleComplete = async () => {
    // A height of 3000 or a birthday in month 13 is stored, read back into the plan and never
    // noticed; the boxes say what is wrong with them, so nothing is saved until they are quiet.
    const firstError = Object.values(fieldErrors)[0]
    if (firstError) { toast(firstError); return }

    const updates = buildOnboardingProfileUpdates({
      firstName,
      lastName,
      currentProfile,
      user,
      experienceYears,
      specialty,
      specialties,
      specialtyOther,
      sports,
      country,
      city,
      gender,
      birthDate,
      avatarId,
      numHeight,
      numWeight,
      bloodType,
      goal,
      workoutDaysPerWeek,
      workoutLocation,
      medicalConditions,
      medicalConditionsOther,
      medications,
      medicationsOther,
      foodAllergies,
      foodAllergiesOther,
      foodAllergySeverity,
      drugAllergies,
      drugAllergiesOther,
    })

    update(s => {
      const next = withProfileUpdated(s, { ...updates, workoutLocation })
      Object.assign(s, next)
      applyWorkoutLocationEquipment(s, workoutLocation, availableEquipment)

      // Auto-assign starter routines if requested and user has no existing routines
      if (createPlan || (autoAssignRoutines && (!Array.isArray(s.routines) || s.routines.length === 0))) {
        const equipment = s.equipProfiles?.find(item => item.id === s.activeEquipId)?.equipment
        const trialPlan = buildTailoredTrialPlan({ ...currentProfile, ...updates, accessibleEquipment: equipment }, s)
        if (trialPlan) {
          // The third slot is the toast, not an options object — the save below already says its
          // own line, so this one stays quiet.
          applyTrialPlanToStore(
            fn => { fn(s) },
            trialPlan,
            null,
            true
          )
        }
      }
    })

    toast('اطلاعات کاربری با موفقیت ثبت شد!')
    if (onComplete) onComplete(updates)
    if (close) close()
    if (user) {
      try { await pushState() } catch { /* ignore sync errors on complete */ }
    }
  }

  const stepNumber = step + 1
  const progressPercent = computeProgressPercent(step)

  return (
    <div
      dir="rtl"
      data-nodrag={isSheet ? '' : undefined}
      className={`onboarding-questionnaire w-full flex flex-col justify-between ${
        isSheet
          ? 'min-h-0 h-full max-h-[88vh] px-4 pt-2 pb-6'
          : 'min-h-screen max-w-xl mx-auto px-4 py-6 sm:py-8'
      }`}
    >
      {/* Top Header */}
      <header className="mb-4">
        {/* Step Indicator & Skip Button */}
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2">
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep(s => Math.max(0, s - 1))}
                className="w-8 h-8 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] flex items-center justify-center text-[var(--label-2)] transition-colors cursor-pointer"
                title="مرحله قبل"
              >
                <Icon name="chevronRight" style={{ fontSize: 13 }} />
              </button>
            )}
            <div>
              <span className="text-[11px] font-black tracking-wide text-[#0284C7] bg-[#0284C7]/10 dark:bg-[#0284C7]/20 px-2.5 py-0.5 rounded-full border border-[#0284C7]/25">
                مرحله {toPersianDigits(stepNumber)} از ۴
              </span>
              {!createPlan && <span className="text-[11px] font-bold text-[var(--label-3)] mr-2" dir="ltr">
                {stepNumber} / 4
              </span>}
            </div>
          </div>

          {!createPlan && <button
            type="button"
            onClick={handleSkip}
            className="text-[12px] font-extrabold text-[var(--label-3)] hover:text-[#0284C7] px-2.5 py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer flex items-center gap-1"
          >
            <span>رد کردن</span>
            <Icon name="chevronLeft" style={{ fontSize: 11 }} />
          </button>}
        </div>

        {/* Progress Bar */}
        {createPlan ? <div className="flex w-full gap-1.5" role="progressbar" aria-label="پیشرفت مراحل" aria-valuemin={1} aria-valuemax={4} aria-valuenow={stepNumber}>
          {[0, 1, 2, 3].map(index => <div key={index} className={`h-1.5 flex-1 rounded-full ${index <= step ? 'bg-[#0284C7]' : 'bg-black/5 dark:bg-white/10'}`} />)}
        </div> : <div className="w-full bg-black/5 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-l from-[#0284C7] via-[#38BDF8] to-[#0284C7]"
            initial={{ width: '33%' }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
          />
        </div>}
      </header>

      {/* Main Content Area with Animated Step Transitions */}
      <main className="min-h-0 flex-1 overflow-y-auto pr-0.5 pb-4">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <QuestionnaireStepSpecialty
              specialties={specialties}
              setSpecialties={setSpecialties}
              specialtyOther={specialtyOther}
              setSpecialtyOther={setSpecialtyOther}
              error={fieldErrors.specialtyOther}
            />
          )}

          {step === 1 && (
            <QuestionnaireStepSports
              sports={sports}
              setSports={setSports}
              sportsSearch={sportsSearch}
              setSportsSearch={setSportsSearch}
              filteredSports={filteredSports}
              toggleSport={toggleSport}
            />
          )}

          {step === 2 && (
            <QuestionnaireStepPersonalInfo
              selectedCharacter={selectedCharacter}
              setShowAvatarPickerModal={setShowAvatarPickerModal}
              errors={fieldErrors}
              firstName={firstName}
              setFirstName={setFirstName}
              lastName={lastName}
              setLastName={setLastName}
              experienceYears={experienceYears}
              setExperienceYears={setExperienceYears}
              country={country}
              setCountry={setCountry}
              city={city}
              setCity={setCity}
              gender={gender}
              setGender={setGender}
              birthDate={birthDate}
              setBirthDate={setBirthDate}
              heightCm={heightCm}
              setHeightCm={setHeightCm}
              weightKg={weightKg}
              setWeightKg={setWeightKg}
              bmiInfo={bmiInfo}
              bmrValue={bmrValue}
              bloodType={bloodType}
              setBloodType={setBloodType}
              goal={goal}
              setGoal={setGoal}
              workoutDaysPerWeek={workoutDaysPerWeek}
              setWorkoutDaysPerWeek={setWorkoutDaysPerWeek}
              workoutLocation={workoutLocation}
              setWorkoutLocation={setWorkoutLocation}
              availableEquipment={availableEquipment}
              setAvailableEquipment={setAvailableEquipment}
              createPlan={createPlan}
              autoAssignRoutines={autoAssignRoutines}
              setAutoAssignRoutines={setAutoAssignRoutines}
            />
          )}

          {step === 3 && (
            <QuestionnaireStepHealth
              medicalConditions={medicalConditions}
              setMedicalConditions={setMedicalConditions}
              medicalConditionsOther={medicalConditionsOther}
              setMedicalConditionsOther={setMedicalConditionsOther}
              medications={medications}
              setMedications={setMedications}
              medicationsOther={medicationsOther}
              setMedicationsOther={setMedicationsOther}
              foodAllergies={foodAllergies}
              setFoodAllergies={setFoodAllergies}
              foodAllergiesOther={foodAllergiesOther}
              setFoodAllergiesOther={setFoodAllergiesOther}
              foodAllergySeverity={foodAllergySeverity}
              setFoodAllergySeverity={setFoodAllergySeverity}
              drugAllergies={drugAllergies}
              setDrugAllergies={setDrugAllergies}
              drugAllergiesOther={drugAllergiesOther}
              setDrugAllergiesOther={setDrugAllergiesOther}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Action Footer */}
      <footer className="pt-3 border-t border-black/5 dark:border-white/10 space-y-2">
        {step < 3 ? (
          <button
            type="button"
            onClick={() => {
              if (step === 2) {
                const firstError = Object.values(fieldErrors)[0]
                if (firstError) { toast(firstError); return }
              }
              setStep(s => Math.min(3, s + 1))
            }}
            className="w-full h-12 rounded-2xl text-[14px] font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md bg-gradient-to-r from-[#0284C7] to-[#38BDF8] text-white hover:brightness-105 active:scale-[0.99] shadow-sky-500/20"
          >
            <span>مرحله بعد</span>
            <Icon name="chevronLeft" style={{ fontSize: 13 }} />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleComplete}
            className="w-full h-12 rounded-2xl text-[14px] font-black flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-500 text-white hover:brightness-105 active:scale-[0.99] shadow-md shadow-emerald-500/20 cursor-pointer"
          >
            <Icon name="check" style={{ fontSize: 14 }} />
            <span>{createPlan ? 'تکمیل و ساخت برنامه' : 'تکمیل پروفایل و شروع در بیوپاد'}</span>
          </button>
        )}
      </footer>

      {/* Avatar Picker Sheet Modal */}
      <QuestionnaireAvatarModal
        show={showAvatarPickerModal}
        onClose={() => setShowAvatarPickerModal(false)}
        avatarId={avatarId}
        onSelectAvatar={setAvatarId}
      />
    </div>
  )
}
