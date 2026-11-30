import { describe, it, expect } from 'vitest'
import { generateMealFeedback, QUICK_FOOD_PRESETS } from './glp1-feedback.js'

describe('glp1-feedback', () => {
  it('identifies meals needing protein on low-protein entries', () => {
    const feedback = generateMealFeedback({
      description: 'سالاد کاهو با کمی سوپ',
      portion: 'small',
      proteinGrams: 5,
      phase: 'peak',
      symptoms: { nausea: 1 },
      totalDailyProtein: 20,
      targetProtein: 120,
    })
    expect(feedback.rating).toBe('needs_protein')
    expect(feedback.nextStepAdviceFa).toContain('پروتئین')
  })

  it('gives peak-phase digestive comfort advice when nausea is present', () => {
    const feedback = generateMealFeedback({
      description: 'سینه مرغ گریل',
      portion: 'medium',
      proteinGrams: 35,
      phase: 'peak',
      symptoms: { nausea: 2 },
      totalDailyProtein: 80,
      targetProtein: 120,
    })
    expect(feedback.rating).toBe('optimal')
    expect(feedback.messageFa).toContain('پروتئین عالی')
    expect(feedback.nextStepAdviceFa).toContain('آب')
  })

  it('exports quick food presets with valid protein and fiber tags', () => {
    expect(QUICK_FOOD_PRESETS.length).toBeGreaterThan(5)
    expect(QUICK_FOOD_PRESETS[0]).toHaveProperty('nameFa')
    expect(QUICK_FOOD_PRESETS[0]).toHaveProperty('defaultProtein')
  })
})
