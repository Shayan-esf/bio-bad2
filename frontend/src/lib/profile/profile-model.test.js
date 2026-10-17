import { describe, it, expect } from 'vitest'
import {
  DEFAULT_PROFILE,
  calculateBMI,
  calculateProfileCompletion,
  profileOf,
  withProfileUpdated,
  FITNESS_GOALS,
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
  })
})
