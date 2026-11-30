import { describe, it, expect } from 'vitest'
import {
  MEDICAL_CONDITION_OPTIONS,
  MEDICATION_OPTIONS,
  formatConditionsSummary,
  formatMedicationsSummary,
} from '@shared/lib/profile/health-options.js'

describe('health-options', () => {
  it('contains none option as first item for medical conditions', () => {
    expect(MEDICAL_CONDITION_OPTIONS[0].id).toBe('none')
    expect(MEDICAL_CONDITION_OPTIONS[0].labelFa).toBe('هیچکدام')
  })

  it('contains other option as last item for medical conditions', () => {
    const last = MEDICAL_CONDITION_OPTIONS[MEDICAL_CONDITION_OPTIONS.length - 1]
    expect(last.id).toBe('other')
    expect(last.labelFa).toBe('مورد دیگر')
  })

  it('contains all required medical conditions from user spec', () => {
    const ids = MEDICAL_CONDITION_OPTIONS.map(o => o.id)
    expect(ids).toContain('diabetes')
    expect(ids).toContain('hypertension')
    expect(ids).toContain('heart')
    expect(ids).toContain('kidney')
    expect(ids).toContain('liver')
    expect(ids).toContain('gallbladder')
    expect(ids).toContain('digestive')
    expect(ids).toContain('hypothyroidism')
    expect(ids).toContain('bariatric_surgery')
    expect(ids).toContain('food_allergy')
    expect(ids).toContain('sleep_issue')
  })

  it('contains none option as first item for medications', () => {
    expect(MEDICATION_OPTIONS[0].id).toBe('none')
    expect(MEDICATION_OPTIONS[0].labelFa).toBe('دارویی مصرف نمی‌کنم')
  })

  it('contains other option as last item for medications', () => {
    const last = MEDICATION_OPTIONS[MEDICATION_OPTIONS.length - 1]
    expect(last.id).toBe('other')
    expect(last.labelFa).toBe('داروی دیگر')
  })

  it('contains required medications from user spec', () => {
    const ids = MEDICATION_OPTIONS.map(o => o.id)
    expect(ids).toContain('tirzepatide')
    expect(ids).toContain('semaglutide')
    expect(ids).toContain('metformin')
    expect(ids).toContain('insulin')
    expect(ids).toContain('levothyroxine')
    expect(ids).toContain('atorvastatin')
    expect(ids).toContain('rosuvastatin')
    expect(ids).toContain('losartan')
    expect(ids).toContain('amlodipine')
    expect(ids).toContain('aspirin')
    expect(ids).toContain('omeprazole')
    expect(ids).toContain('pantoprazole')
    expect(ids).toContain('sertraline')
    expect(ids).toContain('fluoxetine')
    expect(ids).toContain('contraceptive')
    expect(ids).toContain('iron')
    expect(ids).toContain('vitamin_d')
  })

  it('formats conditions summary correctly', () => {
    expect(formatConditionsSummary([], '')).toBe('ثبت نشده')
    expect(formatConditionsSummary(['none'], '')).toBe('بدون بیماری (هیچکدام)')
    expect(formatConditionsSummary(['diabetes', 'hypertension'], '')).toBe('دیابت / قند خون بالا، پرفشاری خون')
    expect(formatConditionsSummary(['other'], 'میگرن مزمن')).toBe('میگرن مزمن')
    expect(formatConditionsSummary(['diabetes', 'other'], 'میگرن')).toBe('دیابت / قند خون بالا، میگرن')
  })

  it('formats medications summary correctly', () => {
    expect(formatMedicationsSummary([], '')).toBe('ثبت نشده')
    expect(formatMedicationsSummary(['none'], '')).toBe('بدون دارو')
    expect(formatMedicationsSummary(['metformin'], '')).toBe('متفورمین / Metformin')
    expect(formatMedicationsSummary(['other'], 'ریتالین')).toBe('ریتالین')
  })
})
