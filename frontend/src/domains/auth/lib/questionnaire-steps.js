// Pure data and helpers for onboarding questionnaire flow

export const ONBOARDING_STEPS = [
  { id: 'specialty', title: 'تخصص شما چیست؟', hint: 'نقش و حوزه‌های فعالیت خود را انتخاب کنید؛ چند مورد با هم هم مجاز است، اما نه همه.' },
  { id: 'sports', title: 'ورزش‌های تخصصی شما', hint: 'ورزش‌هایی که در آن تخصص یا فعالیت دارید را انتخاب کنید.' },
  { id: 'personal', title: 'مشخصات فردی و فیزیولوژیک', hint: 'تنظیم هویت کاراکتر، ابعاد بدنی و هدف تمرینی جهت کالیبراسیون هوش مصنوعی.' },
]

export function computeProgressPercent(step, total = 3) {
  return Math.round(((step + 1) / total) * 100)
}

export function buildOnboardingProfileUpdates({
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
}) {
  const fName = (firstName || '').trim()
  const lName = (lastName || '').trim()
  const combinedFullName = [fName, lName].filter(Boolean).join(' ') || currentProfile?.fullName || (user?.name && user.name !== 'Guest' ? user.name : '')
  const expNum = parseInt(experienceYears, 10)

  return {
    onboardingDone: true,
    onboardingSkipped: false,
    onboardingCompletedAt: Date.now(),
    specialty: specialty || '',
    specialties: Array.isArray(specialties) ? specialties : [],
    specialtyOther: (specialties || []).includes('other') ? (specialtyOther || '').trim() : '',
    sports: Array.isArray(sports) ? sports : [],
    firstName: fName,
    lastName: lName,
    fullName: combinedFullName,
    experienceYears: Number.isFinite(expNum) && expNum >= 0 ? expNum : 0,
    country: (country || '').trim() || 'ایران',
    city: (city || '').trim(),
    gender: gender || 'male',
    birthDate: (birthDate || '').trim(),
    avatarId: avatarId || 'gym_titan',
    heightCm: numHeight > 0 ? numHeight : null,
    weightKg: numWeight > 0 ? numWeight : null,
    bloodType: bloodType || currentProfile?.bloodType || '',
    goal: goal || '',
    workoutDaysPerWeek: Number(workoutDaysPerWeek) || 3,
  }
}
