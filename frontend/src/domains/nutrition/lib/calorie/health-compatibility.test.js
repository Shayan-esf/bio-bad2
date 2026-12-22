import { describe, it, expect } from 'vitest'
import { evaluateFoodCompatibility, extractUserHealthProfile } from './health-compatibility.js'
import { formatFoodAllergiesSummary, formatDrugAllergiesSummary } from '@shared/lib/profile/health-options.js'

describe('health-compatibility client engine', () => {
  it('extracts health profile safely from store state', () => {
    const hp = extractUserHealthProfile({
      profile: {
        medicalConditions: ['diabetes'],
        foodAllergies: ['lactose'],
        drugAllergies: ['penicillin'],
        medications: ['metformin'],
      },
    })
    expect(hp.medicalConditions).toEqual(['diabetes'])
    expect(hp.foodAllergies).toEqual(['lactose'])
    expect(hp.drugAllergies).toEqual(['penicillin'])
    expect(hp.medications).toEqual(['metformin'])
  })

  it('detects lactose allergy and GLP-1 high fat warning', () => {
    const res = evaluateFoodCompatibility(
      {
        productNameFa: 'پنیر خامه‌ای پرچرب',
        ingredientsRaw: ['شیر پاستوریزه', 'خامه', 'نمک'],
        nutrientsPer100g: { fat: 28, sugars: 2, sodiumMg: 320 },
      },
      {
        foodAllergies: ['lactose'],
        medications: ['tirzepatide'],
      },
    )
    expect(res.verdict).toBe('avoid')
    expect(res.flags.some(f => f.id === 'allergy_lactose')).toBe(true)
    expect(res.flags.some(f => f.id === 'drug_glp1_rich_food')).toBe(true)
  })

  it('formats Persian allergy summaries cleanly', () => {
    expect(formatFoodAllergiesSummary(['none'])).toBe('بدون حساسیت غذایی')
    expect(formatFoodAllergiesSummary(['gluten', 'other'], 'کیوی')).toContain('گلوتن')
    expect(formatFoodAllergiesSummary(['gluten', 'other'], 'کیوی')).toContain('کیوی')
    expect(formatDrugAllergiesSummary(['penicillin'])).toBe('پنی‌سیلین‌ها')
  })

  it('escalates trace warning to avoid when foodAllergySeverity is severe', () => {
    const product = {
      productNameFa: 'بیسکویت ساده',
      ingredientsRaw: ['آرد برنج', 'شکر'],
      tracesRaw: ['ممکن است حاوی ردی از بادام‌زمینی باشد'],
    }
    const res = evaluateFoodCompatibility(product, {
      foodAllergies: ['peanuts'],
      foodAllergySeverity: { peanuts: 'severe' },
    })
    expect(res.verdict).toBe('avoid')
    expect(res.flags[0].severity).toBe('high')
  })
})
