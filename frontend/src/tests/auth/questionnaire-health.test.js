import { describe, it, expect } from 'vitest'
import {
  ONBOARDING_STEPS,
  computeProgressPercent,
  buildOnboardingProfileUpdates,
} from '@domains/auth/lib/questionnaire-steps.js'

describe('questionnaire-steps health integration', () => {
  it('has 4 steps including health step', () => {
    expect(ONBOARDING_STEPS.length).toBe(4)
    expect(ONBOARDING_STEPS[3].id).toBe('health')
    expect(ONBOARDING_STEPS[3].title).toContain('سلامت')
  })

  it('computes progress correctly for 4 steps', () => {
    expect(computeProgressPercent(0)).toBe(25)
    expect(computeProgressPercent(1)).toBe(50)
    expect(computeProgressPercent(2)).toBe(75)
    expect(computeProgressPercent(3)).toBe(100)
  })

  it('builds profile updates with medical conditions and medications', () => {
    const updates = buildOnboardingProfileUpdates({
      firstName: 'علی',
      lastName: 'رضایی',
      medicalConditions: ['diabetes', 'hypertension', 'other'],
      medicalConditionsOther: 'آسم مزمن',
      medications: ['metformin', 'other'],
      medicationsOther: 'اسپری سالبوتامول',
    })

    expect(updates.medicalConditions).toEqual(['diabetes', 'hypertension', 'other'])
    expect(updates.medicalConditionsOther).toBe('آسم مزمن')
    expect(updates.medications).toEqual(['metformin', 'other'])
    expect(updates.medicationsOther).toBe('اسپری سالبوتامول')
  })

  it('handles empty or none health conditions cleanly', () => {
    const updates = buildOnboardingProfileUpdates({
      firstName: 'سارا',
      medicalConditions: ['none'],
      medications: ['none'],
    })

    expect(updates.medicalConditions).toEqual(['none'])
    expect(updates.medicalConditionsOther).toBe('')
    expect(updates.medications).toEqual(['none'])
    expect(updates.medicationsOther).toBe('')
  })
})
