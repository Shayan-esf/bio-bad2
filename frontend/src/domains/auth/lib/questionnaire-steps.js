import { DEFAULT_AVATAR_ID } from '@shared/lib/profile/profile-model.js'
// Pure data and helpers for onboarding questionnaire flow
import {
  checkBirthDate, checkInt, checkName, checkNumber,
  EXPERIENCE_RANGE, fieldError, HEIGHT_RANGE, toNumber, WEIGHT_RANGE,
} from '@shared/lib/validation/fields.js'

export const ONBOARDING_STEPS = [
  { id: 'specialty', title: 'تخصص شما چیست؟', hint: 'نقش و حوزه‌های فعالیت خود را انتخاب کنید؛ چند مورد با هم هم مجاز است، اما نه همه.' },
  { id: 'sports', title: 'ورزش‌های تخصصی شما', hint: 'ورزش‌هایی که در آن تخصص یا فعالیت دارید را انتخاب کنید.' },
  { id: 'personal', title: 'مشخصات فردی و فیزیولوژیک', hint: 'تنظیم هویت کاراکتر، ابعاد بدنی و هدف تمرینی جهت کالیبراسیون هوش مصنوعی.' },
  { id: 'health', title: 'وضعیت سلامت و داروها', hint: 'ثبت سوابق پزشکی، بیماری‌های زمینه‌ای و داروهای مصرفی جهت تنظیم توصیه‌ها و ملاحظات ایمنی.' },
]

export function computeProgressPercent(step, total = 4) {
  return Math.round(((step + 1) / total) * 100)
}

// The identity and biometric boxes of step 3, as they are typed. Nothing here is required: the
// questionnaire lets a person leave a city or a birthday out, so a field only gets a line when
// something was put in it that it cannot mean. Saving waits for the list to come back empty.
const PERSON_NAME = { min: 2, max: 30 }
const PLACE = { min: 2, max: 40 }

export function personalFieldErrors({
  firstName,
  lastName,
  city,
  country,
  specialtyOther,
  experienceYears,
  birthDate,
  heightCm,
  weightKg,
} = {}) {
  const errors = {}
  const ask = (field, failure) => { if (failure) errors[field] = fieldError(failure) }
  ask('firstName', checkName(firstName, { ...PERSON_NAME, required: false }))
  ask('lastName', checkName(lastName, { ...PERSON_NAME, required: false }))
  ask('city', checkName(city, { ...PLACE, required: false }))
  ask('country', checkName(country, { ...PLACE, required: false }))
  ask('specialtyOther', checkName(specialtyOther, { ...PLACE, required: false }))
  ask('experienceYears', checkInt(experienceYears, { ...EXPERIENCE_RANGE, required: false }))
  ask('birthDate', checkBirthDate(birthDate))
  ask('heightCm', checkNumber(heightCm, { ...HEIGHT_RANGE, required: false }))
  ask('weightKg', checkNumber(weightKg, { ...WEIGHT_RANGE, required: false }))
  return errors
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
  medicalConditions,
  medicalConditionsOther,
  medications,
  medicationsOther,
  foodAllergies,
  foodAllergiesOther,
  foodAllergySeverity,
  drugAllergies,
  drugAllergiesOther,
}) {
  const fName = (firstName || '').trim()
  const lName = (lastName || '').trim()
  const combinedFullName = [fName, lName].filter(Boolean).join(' ') || currentProfile?.fullName || (user?.name && user.name !== 'Guest' ? user.name : '')
  const expNum = toNumber(experienceYears)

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
    avatarId: avatarId || DEFAULT_AVATAR_ID,
    heightCm: numHeight > 0 ? numHeight : null,
    weightKg: numWeight > 0 ? numWeight : null,
    bloodType: bloodType || currentProfile?.bloodType || '',
    goal: goal || '',
    workoutDaysPerWeek: Number(workoutDaysPerWeek) || 3,
    medicalConditions: Array.isArray(medicalConditions) ? medicalConditions : [],
    medicalConditionsOther: (medicalConditions || []).includes('other') ? (medicalConditionsOther || '').trim() : '',
    medications: Array.isArray(medications) ? medications : [],
    medicationsOther: (medications || []).includes('other') ? (medicationsOther || '').trim() : '',
    foodAllergies: Array.isArray(foodAllergies) ? foodAllergies : [],
    foodAllergiesOther: (foodAllergies || []).includes('other') ? (foodAllergiesOther || '').trim() : '',
    foodAllergySeverity: foodAllergySeverity && typeof foodAllergySeverity === 'object' ? foodAllergySeverity : {},
    drugAllergies: Array.isArray(drugAllergies) ? drugAllergies : [],
    drugAllergiesOther: (drugAllergies || []).includes('other') ? (drugAllergiesOther || '').trim() : '',
  }
}
