import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../components/ui/Icon.jsx'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import {
  profileOf,
  withProfileUpdated,
  calculateBMI,
  calculateBMR,
  SPECIALTY_OPTIONS,
  SPECIALTY_SPORTS,
  FITNESS_GOALS,
  BLOOD_TYPES,
  toggleCappedChoice,
  isChoiceLocked,
} from '../../lib/profile/profile-model.js'
import {
  CharacterAvatar,
  AvatarPickerSheet,
  AVATAR_CHARACTERS,
} from '../../lib/profile/avatar-bank.jsx'
import { buildTailoredTrialPlan, applyTrialPlanToStore } from '../../lib/workout/trial-plan.js'

/**
 * Onboarding Intake Questionnaire (پرسش‌نامه اول لاگین برای شناخت کاربر)
 * 3-step intake flow shown on first registration or guest entry,
 * automatically populates user's profile upon completion with biometrics,
 * character avatar identity, fitness goals, and starter routines.
 */
export default function OnboardingQuestionnaireView({ onComplete, onSkip, isSheet = false, close }) {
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
  const [avatarId, setAvatarId] = useState(currentProfile.avatarId || 'gym_titan')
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
  const [autoAssignRoutines, setAutoAssignRoutines] = useState(true)

  // Computed Biometrics
  const numHeight = Number(heightCm) || 0
  const numWeight = Number(weightKg) || 0
  const bmiInfo = useMemo(() => calculateBMI(numHeight, numWeight), [numHeight, numWeight])
  const bmrValue = useMemo(() => calculateBMR(numHeight, numWeight, gender, birthDate), [numHeight, numWeight, gender, birthDate])

  // Current Character Details
  const selectedCharacter = useMemo(() => AVATAR_CHARACTERS.find(c => c.id === avatarId) || AVATAR_CHARACTERS[1], [avatarId])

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
    // Let the flow leave right away; the sync finishes in the background.
    if (user) {
      try { await pushState() } catch { /* ignore sync errors on skip */ }
    }
  }

  // Handle Complete & Save
  const handleComplete = async () => {
    const fName = firstName.trim()
    const lName = lastName.trim()
    const combinedFullName = [fName, lName].filter(Boolean).join(' ') || currentProfile.fullName || (user?.name && user.name !== 'Guest' ? user.name : '')

    const expNum = parseInt(experienceYears, 10)

    const updates = {
      onboardingDone: true,
      onboardingSkipped: false,
      onboardingCompletedAt: Date.now(),
      specialty,
      specialties,
      specialtyOther: specialties.includes('other') ? specialtyOther.trim() : '',
      sports,
      firstName: fName,
      lastName: lName,
      fullName: combinedFullName,
      experienceYears: Number.isFinite(expNum) && expNum >= 0 ? expNum : 0,
      country: country.trim() || 'ایران',
      city: city.trim(),
      gender: gender || 'male',
      birthDate: birthDate.trim(),
      avatarId: avatarId || 'gym_titan',
      heightCm: numHeight > 0 ? numHeight : null,
      weightKg: numWeight > 0 ? numWeight : null,
      bloodType: bloodType || currentProfile.bloodType || '',
      goal: goal || '',
      workoutDaysPerWeek: Number(workoutDaysPerWeek) || 3,
    }

    update(s => {
      const next = withProfileUpdated(s, updates)
      Object.assign(s, next)

      // Auto-assign starter routines if requested and user has no existing routines
      if (autoAssignRoutines && (!Array.isArray(s.routines) || s.routines.length === 0)) {
        const trialPlan = buildTailoredTrialPlan(updates, s)
        if (trialPlan) {
          applyTrialPlanToStore(
            fn => { fn(s) },
            trialPlan,
            null,
            true
          )
        }
      }
    })

    toast('پروفایل بیومتریک و کاراکتر ورزشی شما با موفقیت فعال شد! خوش آمدید.')
    if (onComplete) onComplete()
    if (close) close()

    // Let the flow leave right away; the sync finishes in the background.
    if (user) {
      try { await pushState() } catch { /* ignore sync error */ }
    }
  }

  // Step names & progress calculation
  const stepNumber = step + 1
  const progressPercent = Math.round((stepNumber / 3) * 100)

  return (
    <div
      dir="rtl"
      className={`w-full ${
        isSheet
          ? 'max-w-[560px] mx-auto p-4 select-none flex flex-col max-h-[88vh]'
          : 'min-h-screen bg-[var(--surface-0)] text-[var(--label)] flex flex-col justify-between p-4 sm:p-6 md:p-8 max-w-xl mx-auto'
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
                مرحله {toPersianDigits(stepNumber)} از ۳
              </span>
              <span className="text-[11px] font-bold text-[var(--label-3)] mr-2" dir="ltr">
                {stepNumber} / 3
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="text-[12px] font-extrabold text-[var(--label-3)] hover:text-[#0284C7] px-2.5 py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer flex items-center gap-1"
          >
            <span>رد کردن</span>
            <Icon name="chevronLeft" style={{ fontSize: 11 }} />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-black/5 dark:bg-white/10 h-1.5 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-l from-[#0284C7] via-[#38BDF8] to-[#0284C7]"
            initial={{ width: '33%' }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
          />
        </div>
      </header>

      {/* Main Content Area with Animated Step Transitions */}
      <main className="flex-1 overflow-y-auto pr-0.5 pb-4">
        <AnimatePresence mode="wait">
          {/* STEP 1: تخصص شما چیست؟ */}
          {step === 0 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <div>
                <h1 className="text-[20px] font-black text-[var(--label)] leading-snug">
                  تخصص شما چیست؟
                </h1>
                <p className="text-[12px] text-[var(--label-3)] mt-1 leading-relaxed">
                  نقش و حوزه‌های فعالیت خود را انتخاب کنید؛ چند مورد با هم هم مجاز است، اما نه همه. می‌توانید هیچ‌کدام را هم انتخاب نکنید.
                </p>
                {specialties.length > 0 && (
                  <span className="inline-flex items-center gap-1 mt-2 text-[11px] font-black text-[#0284C7]">
                    <Icon name="check" style={{ fontSize: 11 }} />
                    {toPersianDigits(specialties.length)} مورد انتخاب شده
                  </span>
                )}
              </div>

              {/* Roles Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {SPECIALTY_OPTIONS.map(opt => {
                  const isSelected = specialties.includes(opt.id)
                  const isLocked = isChoiceLocked(specialties, opt.id, SPECIALTY_OPTIONS.length)
                  const toggle = () => {
                    if (isLocked) return
                    setSpecialties(toggleCappedChoice(specialties, opt.id, SPECIALTY_OPTIONS.length))
                  }
                  return (
                    <div
                      key={opt.id}
                      role="button"
                      tabIndex={0}
                      aria-disabled={isLocked}
                      onClick={toggle}
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          toggle()
                        }
                      }}
                      className={`p-3.5 rounded-2xl border transition-all text-start flex items-center justify-between gap-3 select-none ${
                        isLocked
                          ? 'bg-[var(--surface-card)] border-black/5 dark:border-white/5 opacity-45 cursor-not-allowed'
                          : isSelected
                          ? 'bg-[#0284C7]/10 border-[#0284C7] ring-1 ring-[#0284C7] shadow-sm cursor-pointer'
                          : 'bg-[var(--surface-card)] hover:bg-[var(--surface-2)] border-black/5 dark:border-white/5 cursor-pointer'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#0284C7] text-white'
                              : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                          }`}
                        >
                          <Icon name={opt.icon || 'figureStrength'} style={{ fontSize: 16 }} />
                        </div>
                        <div className="min-w-0">
                          <div className={`text-[13px] font-black truncate ${isSelected ? 'text-[#0284C7]' : 'text-[var(--label)]'}`}>
                            {opt.labelFa}
                          </div>
                          <div className="text-[10.5px] text-[var(--label-3)] font-mono mt-0.5 truncate" dir="ltr">
                            {opt.labelEn}
                          </div>
                        </div>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'border-[#0284C7] bg-[#0284C7] text-white'
                            : 'border-black/20 dark:border-white/20'
                        }`}
                      >
                        {isSelected && <Icon name="check" style={{ fontSize: 11 }} />}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Other Specialty Input */}
              {specialties.includes('other') && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-2xl bg-[var(--surface-card)] border border-black/10 dark:border-white/10"
                >
                  <label className="block text-[11.5px] font-extrabold text-[var(--label-2)] mb-1.5">
                    عنوان تخصص یا نقش خود را وارد کنید:
                  </label>
                  <input
                    type="text"
                    value={specialtyOther}
                    onChange={e => setSpecialtyOther(e.target.value)}
                    placeholder="مثال: روانشناس ورزشی، ماساژور، آنالیزور..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-2)] text-[13px] font-bold text-[var(--label)] border border-black/5 dark:border-white/5 focus:outline-none focus:border-[#0284C7]"
                    autoFocus
                  />
                </motion.div>
              )}
            </motion.div>
          )}

          {/* STEP 2: ورزش‌های تخصصی شما */}
          {step === 1 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <div>
                <h1 className="text-[20px] font-black text-[var(--label)] leading-snug">
                  ورزش‌های تخصصی شما
                </h1>
                <p className="text-[12px] text-[var(--label-3)] mt-1 leading-relaxed">
                  ورزش‌هایی که در آن تخصص یا فعالیت دارید را انتخاب کنید.
                </p>
              </div>

              {/* Counter Badge & Fast Actions */}
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#0284C7] animate-pulse" />
                  <span className="text-[12px] font-black text-[var(--label)]">
                    {toPersianDigits(sports.length)} ورزش انتخاب شده
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[11px] font-bold">
                  {sports.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSports([])}
                      className="text-red-500 hover:underline cursor-pointer"
                    >
                      پاک کردن همه
                    </button>
                  )}
                  {sports.length < SPECIALTY_SPORTS.length && (
                    <button
                      type="button"
                      onClick={() => setSports([...SPECIALTY_SPORTS])}
                      className="text-[#0284C7] hover:underline cursor-pointer"
                    >
                      انتخاب همه ({toPersianDigits(SPECIALTY_SPORTS.length)})
                    </button>
                  )}
                </div>
              </div>

              {/* Sports Search Filter Input */}
              <div className="relative">
                <div className="absolute inset-y-0 start-3 flex items-center pointer-events-none text-[var(--label-3)]">
                  <Icon name="search" style={{ fontSize: 14 }} />
                </div>
                <input
                  type="text"
                  value={sportsSearch}
                  onChange={e => setSportsSearch(e.target.value)}
                  placeholder="جستجوی رشته ورزشی (مثلاً بدنسازی، فیتنس، شنا...)"
                  className="w-full ps-9 pe-8 py-2.5 rounded-xl bg-[var(--surface-card)] text-[12.5px] font-bold text-[var(--label)] border border-black/5 dark:border-white/5 focus:outline-none focus:border-[#0284C7] shadow-2xs"
                />
                {sportsSearch && (
                  <button
                    type="button"
                    onClick={() => setSportsSearch('')}
                    className="absolute inset-y-0 end-2.5 flex items-center text-[var(--label-3)] hover:text-[var(--label)]"
                  >
                    <Icon name="xmark" style={{ fontSize: 13 }} />
                  </button>
                )}
              </div>

              {/* Sports Chips Multi-Select Grid */}
              <div className="flex flex-wrap gap-2 pt-1 max-h-[46vh] overflow-y-auto pr-1">
                {filteredSports.map(sport => {
                  const isSelected = sports.includes(sport)
                  return (
                    <button
                      key={sport}
                      type="button"
                      onClick={() => toggleSport(sport)}
                      className={`px-3.5 py-2 rounded-xl text-[12.5px] font-extrabold transition-all cursor-pointer flex items-center gap-1.5 select-none ${
                        isSelected
                          ? 'bg-[#0284C7] text-white shadow-sm scale-[1.02]'
                          : 'bg-[var(--surface-card)] hover:bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5'
                      }`}
                    >
                      {isSelected ? (
                        <Icon name="check" style={{ fontSize: 12 }} />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-black/20 dark:bg-white/20" />
                      )}
                      <span>{sport}</span>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* STEP 3: اطلاعات شخصی، بیومتریک و انتخاب کاراکتر */}
          {step === 2 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <div>
                <h1 className="text-[20px] font-black text-[var(--label)] leading-snug">
                  اطلاعات شخصی و بیومتریک
                </h1>
                <p className="text-[12px] text-[var(--label-3)] mt-1 leading-relaxed">
                  کاراکتر، شاخص‌های آناتومیک و اهداف خود را مشخص کنید تا برنامه اختصاصی آماده شود.
                </p>
              </div>

              {/* 1. Character Avatar Hero Selector */}
              <div className="p-3.5 rounded-3xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-black text-[var(--label)] flex items-center gap-1.5">
                    <Icon name="sparkles" style={{ fontSize: 12 }} className="text-amber-500" />
                    <span>بانک کاراکترهای ورزشی بیوپاد</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAvatarPickerModal(true)}
                    className="text-[11px] font-extrabold text-[#0284C7] hover:underline cursor-pointer"
                  >
                    مشاهده همه (۱۶ کاراکتر)
                  </button>
                </div>

                {/* Selected Character Preview Banner */}
                <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                  <CharacterAvatar
                    id={selectedCharacter.id}
                    size={64}
                    interactive={true}
                    onClick={() => setShowAvatarPickerModal(true)}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-black text-[var(--label)]">
                        {selectedCharacter.nameFa}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[var(--label-2)]">
                        {selectedCharacter.categoryFa}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--label-3)] mt-0.5 leading-tight truncate">
                      {selectedCharacter.mottoFa}
                    </p>
                  </div>
                </div>

                {/* Horizontal Character Quick Swiper */}
                <div className="flex gap-2 overflow-x-auto pb-1 pt-0.5 no-scrollbar">
                  {AVATAR_CHARACTERS.map(c => {
                    const isCur = c.id === avatarId
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setAvatarId(c.id)}
                        className={`shrink-0 p-1 rounded-2xl transition-all cursor-pointer ${
                          isCur
                            ? 'ring-2 ring-[#0284C7] bg-[#0284C7]/10 scale-105'
                            : 'opacity-70 hover:opacity-100'
                        }`}
                        title={c.nameFa}
                      >
                        <CharacterAvatar id={c.id} size={42} ring={isCur} />
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 2. Personal Identity Fields Container */}
              <div className="rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 divide-y divide-[var(--sep)] shadow-sm overflow-hidden">
                {/* Row: Name & Family Name */}
                <div className="p-3 sm:p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-extrabold text-[var(--label-3)] mb-1">
                      نام
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={e => setFirstName(e.target.value)}
                      placeholder="نام خود را وارد کنید"
                      className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] text-[12.5px] font-bold text-[var(--label)] border border-transparent focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[var(--label-3)] mb-1">
                      نام خانوادگی
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={e => setLastName(e.target.value)}
                      placeholder="نام خانوادگی"
                      className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] text-[12.5px] font-bold text-[var(--label)] border border-transparent focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Row: Experience in Years */}
                <div className="p-3 sm:p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[12.5px] font-bold text-[var(--label)] block">
                      سابقه تجربه به سال
                    </span>
                    <span className="text-[10.5px] text-[var(--label-3)]">
                      مدت زمان فعالیت یا تمرین حرفه‌ای
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setExperienceYears(y => String(Math.max(0, (parseInt(y, 10) || 0) - 1)))}
                      className="w-8 h-8 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] flex items-center justify-center font-bold text-sm cursor-pointer"
                    >
                      -
                    </button>
                    <div className="w-16 text-center">
                      <input
                        type="number"
                        min="0"
                        max="60"
                        value={experienceYears}
                        onChange={e => setExperienceYears(e.target.value)}
                        className="w-full text-center text-[13px] font-mono font-black text-[#0284C7] bg-[var(--surface-2)] py-1.5 rounded-lg border-0 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setExperienceYears(y => String((parseInt(y, 10) || 0) + 1))}
                      className="w-8 h-8 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] flex items-center justify-center font-bold text-sm cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Row: Country & City */}
                <div className="p-3 sm:p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-extrabold text-[var(--label-3)] mb-1">
                      <span>کشور</span>
                      <span className="text-[9.5px] font-normal text-[var(--label-3)] mr-1">(اختیاری)</span>
                    </label>
                    <input
                      type="text"
                      value={country}
                      onChange={e => setCountry(e.target.value)}
                      placeholder="ایران"
                      className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] text-[12.5px] font-bold text-[var(--label)] border border-transparent focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-[var(--label-3)] mb-1">
                      <span>شهر</span>
                      <span className="text-[9.5px] font-normal text-[var(--label-3)] mr-1">(اختیاری)</span>
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={e => setCity(e.target.value)}
                      placeholder="مثال: تهران، مشهد، شیراز..."
                      className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] text-[12.5px] font-bold text-[var(--label)] border border-transparent focus:border-[#0284C7] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Row: Gender */}
                <div className="p-3 sm:p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[12.5px] font-bold text-[var(--label)] block">
                      جنسیت
                    </span>
                    <span className="text-[10.5px] text-[var(--label-3)]">
                      تنظیم الگوهای متابولیک و فیزیولوژیک
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-[var(--surface-2)] p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setGender('male')}
                      className={`px-3.5 py-1.5 rounded-lg text-[12px] font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                        gender === 'male'
                          ? 'bg-[#0284C7] text-white shadow-sm'
                          : 'text-[var(--label-2)] hover:text-[var(--label)]'
                      }`}
                    >
                      <Icon name="figureStrength" style={{ fontSize: 13 }} />
                      <span>مرد</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setGender('female')}
                      className={`px-3.5 py-1.5 rounded-lg text-[12px] font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                        gender === 'female'
                          ? 'bg-[#0284C7] text-white shadow-sm'
                          : 'text-[var(--label-2)] hover:text-[var(--label)]'
                      }`}
                    >
                      <Icon name="figureStrength" style={{ fontSize: 13 }} />
                      <span>زن</span>
                    </button>
                  </div>
                </div>

                {/* Row: Birth Date */}
                <div className="p-3 sm:p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[12.5px] font-bold text-[var(--label)] block">
                      تاریخ تولد
                    </span>
                    <span className="text-[10.5px] text-[var(--label-3)]">
                      محاسبه سن، نرخ سوخت‌وساز و ریکاوری
                    </span>
                  </div>
                  <input
                    type="text"
                    value={birthDate}
                    onChange={e => setBirthDate(e.target.value)}
                    placeholder="مثال: ۱۳۷۵/۰۴/۱۵"
                    dir="ltr"
                    className="text-end text-[12.5px] font-mono font-bold text-[var(--label)] bg-[var(--surface-2)] px-3 py-1.5 rounded-xl border border-transparent focus:border-[#0284C7] focus:outline-none max-w-[140px]"
                  />
                </div>
              </div>

              {/* 3. Biometrics & Instant Calculations (قد، وزن، BMI، BMR) */}
              <div className="p-3.5 rounded-3xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 shadow-sm space-y-3">
                <span className="text-[12px] font-black text-[var(--label)] flex items-center gap-1.5">
                  <Icon name="scale" style={{ fontSize: 13 }} className="text-emerald-500" />
                  <span>شاخص‌های آناتومیک و فیزیولوژیک پایه</span>
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                    <label className="block text-[11px] font-extrabold text-[var(--label-3)] mb-1">
                      قد (سانتی‌متر)
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="100"
                        max="250"
                        value={heightCm}
                        onChange={e => setHeightCm(e.target.value)}
                        placeholder="178"
                        className="w-full text-[15px] font-black font-mono text-[var(--label)] bg-transparent border-0 focus:outline-none"
                      />
                      <span className="text-[11px] text-[var(--label-3)] font-bold">cm</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                    <label className="block text-[11px] font-extrabold text-[var(--label-3)] mb-1">
                      وزن (کیلوگرم)
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="30"
                        max="250"
                        value={weightKg}
                        onChange={e => setWeightKg(e.target.value)}
                        placeholder="76"
                        className="w-full text-[15px] font-black font-mono text-[var(--label)] bg-transparent border-0 focus:outline-none"
                      />
                      <span className="text-[11px] text-[var(--label-3)] font-bold">kg</span>
                    </div>
                  </div>
                </div>

                {/* Instant Physiology Calculation Badges */}
                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  {/* BMI Calculation Card */}
                  <div className="p-2.5 rounded-2xl bg-black/5 dark:bg-white/5 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-3)]">
                      <span>شاخص توده بدنی (BMI)</span>
                      <span className="font-mono font-black text-[13px]" style={{ color: bmiInfo.color }}>
                        {bmiInfo.bmi > 0 ? toPersianDigits(bmiInfo.bmi) : '–'}
                      </span>
                    </div>
                    <div className="text-[10.5px] font-extrabold mt-1 truncate" style={{ color: bmiInfo.color }}>
                      {bmiInfo.labelFa}
                    </div>
                  </div>

                  {/* BMR Basal Metabolic Rate Card */}
                  <div className="p-2.5 rounded-2xl bg-black/5 dark:bg-white/5 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-3)]">
                      <span>کالری پایه استراحت (BMR)</span>
                      <Icon name="flame" style={{ fontSize: 11 }} className="text-orange-500" />
                    </div>
                    <div className="text-[12px] font-black text-[var(--label)] mt-1 font-mono">
                      {bmrValue > 0 ? `${toPersianDigits(bmrValue)} kcal` : '–'}
                    </div>
                  </div>
                </div>

                {/* Blood Type Selector */}
                <div className="pt-2 border-t border-black/5 dark:border-white/5">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-extrabold text-[var(--label-3)]">گروه خونی (اختیاری)</span>
                    {bloodType && (
                      <span className="text-[11px] font-black text-rose-500 font-mono">
                        {bloodType}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                    {(BLOOD_TYPES || ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).map(bt => (
                      <button
                        key={bt}
                        type="button"
                        onClick={() => setBloodType(b => (b === bt ? '' : bt))}
                        className={`py-1.5 rounded-xl text-[11px] font-black font-mono transition-all cursor-pointer ${
                          bloodType === bt
                            ? 'bg-rose-500 text-white shadow-xs'
                            : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                        }`}
                      >
                        {bt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 4. Fitness Goal & Schedule (هدف و روزهای تمرین) */}
              <div className="p-3.5 rounded-3xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 shadow-sm space-y-3">
                <span className="text-[12px] font-black text-[var(--label)] flex items-center gap-1.5">
                  <Icon name="bolt" style={{ fontSize: 13 }} className="text-sky-500" />
                  <span>هدف اصلی و برنامه تمرینی</span>
                </span>

                {/* Goal Selector */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-extrabold text-[var(--label-3)]">
                    هدف ورزشی اولویت شما چیست؟
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {FITNESS_GOALS.map(g => {
                      const isSel = goal === g.id
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setGoal(g.id)}
                          className={`p-2.5 rounded-xl border text-start flex items-center gap-2 cursor-pointer transition-all ${
                            isSel
                              ? 'bg-[#0284C7]/10 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                              : 'bg-[var(--surface-2)] border-transparent text-[var(--label-2)] hover:text-[var(--label)]'
                          }`}
                        >
                          <Icon name={g.icon || 'figureStrength'} style={{ fontSize: 14 }} />
                          <span className="text-[11.5px] font-black truncate">{g.labelFa}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Workout Days Per Week */}
                <div className="pt-2 border-t border-black/5 dark:border-white/5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-extrabold text-[var(--label-3)]">
                      تعداد روزهای تمرین در هفته
                    </span>
                    <span className="text-[12px] font-black text-[#0284C7]">
                      {toPersianDigits(workoutDaysPerWeek)} روز در هفته
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[2, 3, 4, 5, 6].map(days => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setWorkoutDaysPerWeek(days)}
                        className={`py-2 rounded-xl text-[12px] font-black transition-all cursor-pointer ${
                          workoutDaysPerWeek === days
                            ? 'bg-[#0284C7] text-white shadow-sm'
                            : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                        }`}
                      >
                        {toPersianDigits(days)} روز
                      </button>
                    ))}
                  </div>
                </div>

                {/* Starter Routine Auto-Assignment Checkbox & Adaptive Preview */}
                <div className="p-2.5 rounded-2xl bg-[var(--surface-2)]">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setAutoAssignRoutines(v => !v)}
                    className="flex items-center justify-between cursor-pointer select-none"
                  >
                    <div className="flex items-center gap-2 min-w-0 pr-1">
                      <Icon name="calendar" style={{ fontSize: 14 }} className="text-[#0284C7] shrink-0" />
                      <div>
                        <span className="text-[11.5px] font-black text-[var(--label)] block">
                          تنظیم خودکار روتین‌های تمرینی آزمایشی
                        </span>
                        <span className="text-[10px] text-[var(--label-3)] block mt-0.5">
                          پیشنهاد هوشمند برنامه تمرینی سبک و تطبیق‌یافته با هدف شما
                        </span>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        autoAssignRoutines
                          ? 'bg-[#0284C7] border-[#0284C7] text-white'
                          : 'border-black/20 dark:border-white/20'
                      }`}
                    >
                      {autoAssignRoutines && <Icon name="check" style={{ fontSize: 11 }} />}
                    </div>
                  </div>

                  {autoAssignRoutines && (
                    <div className="mt-2 pt-2 border-t border-black/5 dark:border-white/5 flex items-center gap-1.5 text-[10.5px] font-bold text-[#0284C7] dark:text-sky-400">
                      <Icon name="sparkles" style={{ fontSize: 11 }} className="shrink-0" />
                      <span className="truncate">
                        برنامه پیشنهادی:{' '}
                        {Number(workoutDaysPerWeek) === 2
                          ? '۲ روز فول‌بادی آزمایشی'
                          : Number(workoutDaysPerWeek) === 4
                          ? '۴ روز بالاتنه / پایین‌تنه آزمایشی'
                          : Number(workoutDaysPerWeek) >= 5
                          ? '۵ روز پوش / پول / لگز آزمایشی'
                          : '۳ روز فول‌بادی آزمایشی'}{' '}
                        (سبک و شروع روان)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Action Footer */}
      <footer className="pt-3 border-t border-black/5 dark:border-white/10 space-y-2">
        {step < 2 ? (
          <button
            type="button"
            onClick={() => setStep(s => Math.min(2, s + 1))}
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
            <span>تکمیل پروفایل و شروع در بیوپاد</span>
          </button>
        )}
      </footer>

      {/* Avatar Picker Sheet Modal */}
      {showAvatarPickerModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowAvatarPickerModal(false)}
        >
          <div
            className="bg-[var(--surface-1)] border border-black/10 dark:border-white/10 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <AvatarPickerSheet
              selectedId={avatarId}
              onSelect={id => {
                setAvatarId(id)
                setShowAvatarPickerModal(false)
              }}
              close={() => setShowAvatarPickerModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}
