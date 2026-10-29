import { describe, it, expect } from 'vitest'
import {
  DIETARY_RESTRICTIONS,
  checkFoodConflicts,
} from './constants/dietary-restrictions.js'
import { normalizeWeeklyDays } from '../../../nutrition/lib/diet/diet-service.js'

describe('Dietary Restrictions and Allergen Conflict Detection', () => {
  it('has all 11 required dietary restrictions defined', () => {
    expect(DIETARY_RESTRICTIONS.length).toBe(11)
    const ids = DIETARY_RESTRICTIONS.map(r => r.id)
    expect(ids).toContain('none')
    expect(ids).toContain('vegetarian')
    expect(ids).toContain('vegan')
    expect(ids).toContain('celiac')
    expect(ids).toContain('lactose')
    expect(ids).toContain('gout')
    expect(ids).toContain('low_carb')
    expect(ids).toContain('keto')
    expect(ids).toContain('fasting')
    expect(ids).toContain('pro_athlete')
    expect(ids).toContain('contest_prep')
  })

  it('detects gluten conflicts for celiac condition', () => {
    const breadItem = { nameFa: 'نان بربری سبوس‌دار', categoryFa: 'نان و غلات' }
    const conflicts = checkFoodConflicts(breadItem, ['celiac'])
    expect(conflicts.length).toBeGreaterThan(0)
    expect(conflicts[0].restrictionId).toBe('celiac')
  })

  it('detects dairy conflicts for lactose intolerance', () => {
    const milkItem = { nameFa: 'شیر کم‌چرب پاستوریزه', categoryFa: 'لبنیات' }
    const conflicts = checkFoodConflicts(milkItem, ['lactose'])
    expect(conflicts.length).toBeGreaterThan(0)
    expect(conflicts[0].restrictionId).toBe('lactose')
  })

  it('detects meat/chicken conflicts for vegetarian and vegan', () => {
    const chickenItem = { nameFa: 'سینه مرغ گریل شده', categoryFa: 'گوشت و مرغ' }
    const vegConflicts = checkFoodConflicts(chickenItem, ['vegetarian'])
    expect(vegConflicts.length).toBeGreaterThan(0)

    const eggItem = { nameFa: 'تخم‌مرغ آب‌پز', categoryFa: 'صبحانه' }
    const veganConflicts = checkFoodConflicts(eggItem, ['vegan'])
    expect(veganConflicts.length).toBeGreaterThan(0)
  })

  it('detects high carbs for keto diet', () => {
    const riceItem = { nameFa: 'برنج کته زعفرانی', carbsPer100g: 45 }
    const conflicts = checkFoodConflicts(riceItem, ['keto'])
    expect(conflicts.length).toBeGreaterThan(0)
    expect(conflicts[0].restrictionId).toBe('keto')
  })

  it('returns no conflicts when restriction is none', () => {
    const item = { nameFa: 'شیر و نان سنگک و فیله مرغ' }
    const conflicts = checkFoodConflicts(item, ['none'])
    expect(conflicts.length).toBe(0)
  })
})

describe('Diet Service normalizeWeeklyDays with Meal Notes', () => {
  it('normalizes mealNotes structure correctly for all 7 days', () => {
    const customDays = {
      0: {
        targetKcal: 2600,
        mealNotes: {
          breakfast: 'همراه با ۲ لیوان آب',
          lunch: '۴۵ دقیقه قبل تمرین',
        },
      },
    }
    const normalized = normalizeWeeklyDays(customDays)
    expect(normalized[0].mealNotes.breakfast).toBe('همراه با ۲ لیوان آب')
    expect(normalized[0].mealNotes.lunch).toBe('۴۵ دقیقه قبل تمرین')
    expect(normalized[0].mealNotes.dinner).toBe('')
    expect(normalized[0].mealNotes.snack).toBe('')

    // Day 1 has default empty notes
    expect(normalized[1].mealNotes).toBeDefined()
    expect(normalized[1].mealNotes.breakfast).toBe('')
  })
})
