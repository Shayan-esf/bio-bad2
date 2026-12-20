import { describe, it, expect } from 'vitest'
import {
  DEFAULT_PROFILE,
  calculateBMI,
  calculateBMR,
  calculateProfileCompletion,
  getQuestionnaireStats,
  getFirstIncompleteStep,
  TOTAL_QUESTIONNAIRE_QUESTIONS,
  profileOf,
  withProfileUpdated,
  toggleCappedChoice,
  isChoiceLocked,
  ensureHydratedProfileOnImport,
  FITNESS_GOALS,
  SPECIALTY_OPTIONS,
  SPECIALTY_SPORTS,
} from './profile-model.js'

describe('profile-model', () => {
  describe('calculateBMI', () => {
    it('handles invalid or zero values', () => {
      expect(calculateBMI(0, 0).category).toBe('unknown')
      expect(calculateBMI(null, 70).category).toBe('unknown')
      expect(calculateBMI(180, null).category).toBe('unknown')
    })

    it('classifies underweight BMI (< 18.5)', () => {
      const res = calculateBMI(180, 55) // 55 / 1.8^2 = 16.98 -> 17.0
      expect(res.bmi).toBe(17.0)
      expect(res.category).toBe('underweight')
      expect(res.color).toBe('#0EA5E9')
    })

    it('classifies normal healthy BMI (18.5 - 24.9)', () => {
      const res = calculateBMI(178, 72) // 72 / 1.78^2 = 22.7
      expect(res.bmi).toBe(22.7)
      expect(res.category).toBe('normal')
      expect(res.color).toBe('#10B981')
    })

    it('classifies overweight BMI (25.0 - 29.9)', () => {
      const res = calculateBMI(175, 82) // 82 / 1.75^2 = 26.8
      expect(res.bmi).toBe(26.8)
      expect(res.category).toBe('overweight')
      expect(res.color).toBe('#F59E0B')
    })

    it('classifies obese BMI (>= 30)', () => {
      const res = calculateBMI(170, 95) // 95 / 1.7^2 = 32.9
      expect(res.bmi).toBe(32.9)
      expect(res.category).toBe('obese')
      expect(res.color).toBe('#EF4444')
    })
  })

  describe('calculateBMR', () => {
    it('returns 0 for zero or invalid values', () => {
      expect(calculateBMR(0, 0)).toBe(0)
      expect(calculateBMR(null, 70)).toBe(0)
      expect(calculateBMR(180, null)).toBe(0)
    })

    it('calculates male BMR accurately using Mifflin-St Jeor formula', () => {
      // 10 * 80 + 6.25 * 180 - 5 * 25 + 5 = 800 + 1125 - 125 + 5 = 1805 kcal
      const bmr = calculateBMR(180, 80, 'male', 25)
      expect(bmr).toBe(1805)
    })

    it('calculates female BMR accurately using Mifflin-St Jeor formula', () => {
      // 10 * 60 + 6.25 * 165 - 5 * 30 - 161 = 600 + 1031.25 - 150 - 161 = 1320.25 -> 1320 kcal
      const bmr = calculateBMR(165, 60, 'female', 30)
      expect(bmr).toBe(1320)
    })
  })

  describe('calculateProfileCompletion', () => {
    it('scores empty or default profiles accurately', () => {
      expect(calculateProfileCompletion(null)).toBe(0)
      expect(calculateProfileCompletion({})).toBe(0)
      expect(calculateProfileCompletion(DEFAULT_PROFILE)).toBe(0)
    })

    it('calculates base 70% when all 8 base identity fields are complete', () => {
      const baseOnly = {
        fullName: 'شایان',
        phone: '۰۹۱۲۳۴۵۶۷۸۹',
        email: 'test@biopod.local',
        birthDate: '۱۳۷۵/۰۱/۰۱',
        gender: 'male',
        bloodType: 'O+',
        goal: 'hypertrophy',
        heightCm: 180,
        weightKg: 80,
        deepProfileDone: false,
      }
      expect(calculateProfileCompletion(baseOnly)).toBe(70)
    })

    it('calculates 100% when deep questionnaire is completed', () => {
      const full = {
        fullName: 'شایان',
        phone: '۰۹۱۲۳۴۵۶۷۸۹',
        email: 'test@biopod.local',
        birthDate: '۱۳۷۵/۰۱/۰۱',
        gender: 'male',
        bloodType: 'O+',
        goal: 'hypertrophy',
        heightCm: 180,
        weightKg: 80,
        deepProfileDone: true,
      }
      expect(calculateProfileCompletion(full)).toBe(100)
    })

    it('scales partially completed base fields proportionally', () => {
      const partial = {
        fullName: 'شایان',
        phone: '۰۹۱۲۳۴۵۶۷۸۹',
        email: '',
        birthDate: '',
        gender: 'male',
        bloodType: '',
        goal: 'hypertrophy',
        heightCm: 180,
        weightKg: 80,
        deepProfileDone: false,
      }
      // 5 completed out of 8 = Math.round((5/8) * 70) = Math.round(43.75) = 44
      expect(calculateProfileCompletion(partial)).toBe(44)
    })

    it('increases completion score progressively as deep questionnaire questions are answered', () => {
      const withDeepAnswers = {
        fullName: 'شایان',
        phone: '۰۹۱۲۳۴۵۶۷۸۹',
        email: 'test@biopod.local',
        birthDate: '۱۳۷۵/۰۱/۰۱',
        gender: 'male',
        bloodType: 'O+',
        goal: 'hypertrophy',
        heightCm: 180,
        weightKg: 80,
        deepProfileDone: false,
        specialty: 'athlete',
        sports: ['بدنسازی'],
        biggestChallenge: 'consistency',
        trainingExperienceRange: '1_to_2y',
        dailyActivityIntensity: 'moderate',
      }
      // 8 base fields = 70. 5 out of 15 deep fields = Math.round((5/15) * 30) = 10. Total = 80.
      expect(calculateProfileCompletion(withDeepAnswers)).toBe(80)
    })
  })

  describe('getQuestionnaireStats & getFirstIncompleteStep', () => {
    it('does not count body measurements as a questionnaire step', () => {
      const base = { workActivityType: 'sitting', fullName: 'کاربر', biggestChallenge: 'time' }
      const before = getQuestionnaireStats(base)
      const after = getQuestionnaireStats({ ...base, bodyMeasurements: { waist: 80 } })
      expect(before.total).toBe(16)
      expect(after.completedCount).toBe(before.completedCount)
      expect(before.firstIncompleteStep).toBe(3)
    })
    it('accurately evaluates an empty profile', () => {
      const stats = getQuestionnaireStats({})
      expect(stats.total).toBe(TOTAL_QUESTIONNAIRE_QUESTIONS)
      expect(stats.total).toBe(18)
      expect(stats.completedCount).toBe(0)
      expect(stats.remainingCount).toBe(18)
      expect(stats.percent).toBe(0)
      expect(stats.isComplete).toBe(false)
      expect(stats.firstIncompleteStep).toBe(0)
    })

    it('accurately tracks partially completed steps and identifies the first incomplete step', () => {
      const partialProfile = {
        specialty: 'athlete', // Step 0 done
        sports: ['بدنسازی'], // Step 1 done
        fullName: 'شایان', // Step 2 done
        // biggestChallenge missing -> Step 3 incomplete
        trainingExperienceRange: '1_to_2y',
      }
      const stats = getQuestionnaireStats(partialProfile)
      expect(stats.completedCount).toBe(4)
      expect(stats.remainingCount).toBe(14)
      expect(stats.firstIncompleteStep).toBe(3)
      expect(getFirstIncompleteStep(partialProfile)).toBe(3)
    })

    it('marks complete when deepProfileDone or fullAnalysisDone is true', () => {
      const doneProfile = { deepProfileDone: true }
      const stats = getQuestionnaireStats(doneProfile)
      expect(stats.completedCount).toBe(18)
      expect(stats.remainingCount).toBe(0)
      expect(stats.isComplete).toBe(true)
      expect(stats.percent).toBe(100)
    })
  })

  describe('profileOf', () => {
    it('returns DEFAULT_PROFILE when state has no profile', () => {
      const p = profileOf({})
      expect(p.fullName).toBe('')
      expect(p.weightKg).toBe(null)
    })

    it('merges stored state onto DEFAULT_PROFILE', () => {
      const p = profileOf({ profile: { fullName: 'سارا', heightCm: 165 } })
      expect(p.fullName).toBe('سارا')
      expect(p.heightCm).toBe(165)
      expect(p.weightKg).toBe(null)
    })

    it('uses logged in user name when profile fullName is empty', () => {
      const p = profileOf({}, { id: 'usr_1', name: 'رضا کمالی' })
      expect(p.fullName).toBe('رضا کمالی')
    })

    it('cleanses legacy mock data if non-admin user has old default admin mock profile', () => {
      const legacyMockState = {
        profile: {
          fullName: 'شایان (مدیر)',
          email: 'admin@biopod.local',
          phone: '۰۹۱۲۳۴۵۶۷۸۹',
          heightCm: 178,
          weightKg: 76,
        },
      }
      const p = profileOf(legacyMockState, { id: 'usr_2', name: 'مهدی' })
      expect(p.fullName).toBe('مهدی')
      expect(p.email).toBe('')
      expect(p.phone).toBe('')
      expect(p.heightCm).toBe(null)
      expect(calculateProfileCompletion(p)).toBe(9) // Only name is 1 out of 8 fields (~9%)
    })
  })

  describe('withProfileUpdated & Cross-Domain Synchronizations', () => {
    it('updates profile fields and sets timestamp', () => {
      const S = { profile: { ...DEFAULT_PROFILE } }
      const next = withProfileUpdated(S, { fullName: 'علی رضایی' })
      expect(next.profile.fullName).toBe('علی رضایی')
      expect(typeof next.profile._ts).toBe('number')
    })

    it('synchronizes wake/sleep circadian times to caffeine settings window', () => {
      const S = {
        profile: { ...DEFAULT_PROFILE },
        caffeine: {
          settings: {
            wakeTime: 420, // 07:00
            bedtime: 1410, // 23:30
          },
        },
      }

      // Wake at 06:30 (390 mins), Sleep at 23:00 (1380 mins)
      const next = withProfileUpdated(S, { wakeTime: '06:30', sleepTime: '23:00' })
      expect(next.caffeine.settings.wakeTime).toBe(390)
      expect(next.caffeine.settings.bedtime).toBe(1380)
    })

    it('synchronizes body weight change to smart nutrition protein target', () => {
      const S = {
        profile: { ...DEFAULT_PROFILE, weightKg: 70 },
        nutrition: {
          targets: {
            mode: 'smart',
            proteinPerKg: 2.2,
            manualProtein: 154,
          },
        },
      }

      const next = withProfileUpdated(S, { weightKg: 85 })
      // 85 * 2.2 = 187g protein
      expect(next.nutrition.targets.manualProtein).toBe(187)
    })

    it('updates onboarding intake questionnaire fields properly', () => {
      const S = { profile: { ...DEFAULT_PROFILE } }
      const intakeData = {
        onboardingDone: true,
        specialty: 'gym_coach',
        sports: ['بدنسازی', 'تمرینات قدرتی', 'کراس‌فیت'],
        experienceYears: 7,
        country: 'ایران',
        city: 'تهران',
        firstName: 'سامان',
        lastName: 'نیکزاد',
        fullName: 'سامان نیکزاد',
        gender: 'male',
        birthDate: '۱۳۷۳/۰۵/۲۰',
      }
      const next = withProfileUpdated(S, intakeData)
      expect(next.profile.onboardingDone).toBe(true)
      expect(next.profile.specialty).toBe('gym_coach')
      expect(next.profile.sports).toEqual(['بدنسازی', 'تمرینات قدرتی', 'کراس‌فیت'])
      expect(next.profile.experienceYears).toBe(7)
      expect(next.profile.city).toBe('تهران')
      expect(next.profile.fullName).toBe('سامان نیکزاد')
    })
  })

  describe('Capped multi-select helpers', () => {
    it('adds picks one by one but reserves the last remaining option', () => {
      expect(toggleCappedChoice([], 'a', 3)).toEqual(['a'])
      expect(toggleCappedChoice(['a'], 'b', 3)).toEqual(['a', 'b'])
      // Third pick would select everything, so it is ignored
      expect(toggleCappedChoice(['a', 'b'], 'c', 3)).toEqual(['a', 'b'])
      // Deselecting is always allowed
      expect(toggleCappedChoice(['a', 'b'], 'b', 3)).toEqual(['a'])
    })

    it('reports the last unselected option as locked and keeps chosen ones clickable', () => {
      expect(isChoiceLocked([], 'a', 3)).toBe(false)
      expect(isChoiceLocked(['a'], 'c', 3)).toBe(false)
      expect(isChoiceLocked(['a', 'b'], 'c', 3)).toBe(true)
      expect(isChoiceLocked(['a', 'b'], 'a', 3)).toBe(false)
    })

    it('mirrors plural answers to the scalar field and back', () => {
      const S = { profile: { ...DEFAULT_PROFILE, goals: [], goal: '' } }
      const withPlural = withProfileUpdated(S, { goals: ['fat_loss', 'hypertrophy'] })
      expect(withPlural.profile.goals).toEqual(['fat_loss', 'hypertrophy'])
      expect(withPlural.profile.goal).toBe('fat_loss')

      const withScalar = withProfileUpdated(withPlural, { biggestChallenge: 'consistency' })
      expect(withScalar.profile.biggestChallenges).toEqual(['consistency'])
      expect(withScalar.profile.biggestChallenge).toBe('consistency')
    })

    it('derives plural lists from legacy scalar profiles', () => {
      const p = profileOf({
        profile: { occupation: 'student', biggestChallenge: 'time' },
      })
      expect(p.occupations).toEqual(['student'])
      expect(p.biggestChallenges).toEqual(['time'])
      expect(profileOf({ profile: { goal: 'fat_loss' } }).goals).toEqual(['fat_loss'])
    })
  })

  describe('Onboarding Specialty Options & Sports Taxonomy', () => {
    it('contains all required specialties', () => {
      const labels = SPECIALTY_OPTIONS.map(o => o.labelFa)
      expect(labels).toContain('مربی باشگاه')
      expect(labels).toContain('مربی خصوصی')
      expect(labels).toContain('متخصص تغذیه')
      expect(labels).toContain('فیزیوتراپیست')
      expect(labels).toContain('پزشک')
      expect(labels).toContain('کایروپراکتور')
      expect(labels).toContain('متخصص حرکات اصلاحی')
      expect(labels).toContain('سایر')
    })

    it('contains all 29 sports from the intake questionnaire', () => {
      expect(SPECIALTY_SPORTS.length).toBe(29)
      const expectedSports = [
        'تمرینات فانکشنال',
        'فیتنس',
        'تی‌آر‌ایکس',
        'بدنسازی',
        'تمرینات قدرتی',
        'کراس‌فیت',
        'کالیستنیکس',
        'بادی پامپ',
        'فیتنس گروهی',
        'زومبا',
        'اسپینینگ',
        'پیلاتس',
        'یوگا',
        'بوکس',
        'کیک‌بوکسینگ',
        'موای‌تای',
        'ام‌ام‌ای',
        'تکواندو',
        'کاراته',
        'جودو',
        'کشتی',
        'پاورلیفتینگ',
        'وزنه‌برداری',
        'دویدن',
        'دوچرخه‌سواری',
        'شنا',
        'فوتبال',
        'بسکتبال',
        'والیبال',
      ]
      for (const sport of expectedSports) {
        expect(SPECIALTY_SPORTS).toContain(sport)
      }
    })
  })

  describe('ensureHydratedProfileOnImport', () => {
    it('marks onboarding as completed and dismisses trial program upon importing state', () => {
      const rawState = {
        workouts: [{ id: 'w1', name: 'سینه' }],
        routines: [{ id: 'r1', name: 'تمرین الف' }, { id: 'r2', name: 'تمرین ب' }],
        bodyweight: [{ d: '2026-10-25', w: 79.5 }],
        profile: {
          fullName: 'شایان اصفهانی‌زاده',
        },
      }
      const hydrated = ensureHydratedProfileOnImport(rawState)
      expect(hydrated.profile.onboardingDone).toBe(true)
      expect(hydrated.profile.onboardingSkipped).toBe(false)
      expect(typeof hydrated.profile.onboardingCompletedAt).toBe('number')
      expect(hydrated.profile.fullName).toBe('شایان اصفهانی‌زاده')
      expect(hydrated.profile.firstName).toBe('شایان')
      expect(hydrated.profile.lastName).toBe('اصفهانی‌زاده')
      expect(hydrated.profile.weightKg).toBe(79.5)
      expect(hydrated.profile.workoutDaysPerWeek).toBe(2)
      expect(hydrated.profile.specialty).toBe('athlete')
      expect(hydrated.profile.sports).toEqual(['بدنسازی'])
      expect(hydrated.trialPlanAdopted).toBe(true)
      expect(hydrated.trialPlanDismissed).toBe(true)
    })

    it('handles raw profile payload without nested profile key', () => {
      const rawProfilePayload = {
        fullName: 'مهسا راد',
        heightCm: 168,
        weightKg: 58,
        goal: 'fat_loss',
        specialty: 'athlete',
        sports: ['پیلاتس', 'دویدن'],
      }
      const hydrated = ensureHydratedProfileOnImport(rawProfilePayload)
      expect(hydrated.profile.onboardingDone).toBe(true)
      expect(hydrated.profile.fullName).toBe('مهسا راد')
      expect(hydrated.profile.heightCm).toBe(168)
      expect(hydrated.profile.weightKg).toBe(58)
      expect(hydrated.profile.sports).toEqual(['پیلاتس', 'دویدن'])
      expect(hydrated.profile.goal).toBe('fat_loss')
    })
  })
})
