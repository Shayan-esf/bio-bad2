import { describe, expect, it } from 'vitest'
import {
  goalToTag,
  emptyDietMeals,
  normalizeTemplateMeals,
  dietMealsToTemplateMeals,
  dietCardFromTemplate,
  dietDraftFromTemplate,
  dietTemplateFromDraft,
  dietCardFromRecord,
  dietDraftFromRecord,
  supplementCardFromStack,
  supplementDraftFromStack,
  supplementStackFromDraft,
  supplementCardFromRecord,
  supplementDraftFromRecord,
  fallbackPublicDietItems,
  fallbackPublicSupplementItems,
} from './public-program-bank.js'

const serverTemplate = {
  id: 'tmpl_1',
  title: 'رژیم عمومی حجم',
  goal: 'hypertrophy',
  goalLabel: 'حجم خشک',
  level: 'intermediate',
  levelLabel: 'سطح متوسط',
  author: 'ادمین تست',
  authorRole: 'admin',
  targetCalories: 2600,
  proteinGrams: 180,
  carbsGrams: 280,
  fatsGrams: 70,
  generalNotes: 'پروتکل هفت‌روزه',
  published: true,
  meals: [
    { id: 'slot_breakfast', key: 'breakfast', label: 'صبحانه', items: [{ id: 'f1', name: 'تخم مرغ', amount: '۳ عدد', kcal: 210, protein: 18, carbs: 2, fat: 14 }] },
    { id: 'slot_snack1', key: 'snack1', label: 'میان‌وعده ۱', items: [{ id: 'f2', name: 'موز', amount: '۱ عدد', kcal: 105, protein: 1, carbs: 27, fat: 0 }] },
    { id: 'slot_snack2', key: 'snack2', label: 'میان‌وعده ۲', items: [{ id: 'f3', name: 'بادام', amount: '۲۰ گرم', kcal: 120, protein: 4, carbs: 4, fat: 10 }] },
  ],
}

describe('public-program-bank diet mapping', () => {
  it('maps a server template into a card with a working 7-day plan', () => {
    const card = dietCardFromTemplate(serverTemplate)
    expect(card.nameFa).toBe('رژیم عمومی حجم')
    expect(card.isPublic).toBe(true)
    expect(card.author).toBe('ادمین تست')
    expect(card.targetKcalAvg).toBe(2600)

    const plan = card.generatePlan('مربی تست')
    expect(Object.keys(plan.weeklyDays)).toHaveLength(7)
    const day = plan.weeklyDays[0]
    expect(day.meals.breakfast[0].name).toBe('تخم مرغ')
    expect(day.targetKcal).toBeGreaterThan(0)
  })

  it('merges the server’s snack1/snack2 slots into the single snack slot', () => {
    const meals = normalizeTemplateMeals(serverTemplate.meals)
    expect(meals.breakfast).toHaveLength(1)
    expect(meals.snack.map(item => item.name)).toEqual(['موز', 'بادام'])
    expect(meals.lunch).toEqual([])
  })

  it('round-trips a designer draft back into the server payload shape', () => {
    const draft = dietDraftFromTemplate(serverTemplate)
    expect(draft.id).toBe('tmpl_1')
    expect(draft.meals.snack).toHaveLength(2)

    const payload = dietTemplateFromDraft({ ...draft, title: '  رژیم ویرایش‌شده  ' }, serverTemplate)
    expect(payload.id).toBe('tmpl_1')
    expect(payload.title).toBe('رژیم ویرایش‌شده')
    expect(payload.goal).toBe('hypertrophy')
    expect(payload.targetCalories).toBe(2600)
    expect(payload.published).toBe(true)
    expect(payload.meals.map(meal => meal.key)).toEqual(['breakfast', 'snack'])
    expect(payload.meals[1].items).toHaveLength(2)
  })

  it('drops empty slots and unnamed items when building template meals', () => {
    const meals = {
      ...emptyDietMeals(),
      breakfast: [{ name: '  ' }, { name: 'جو دوسر', amount: '۸۰ گرم', kcal: 300 }],
    }
    const built = dietMealsToTemplateMeals(meals)
    expect(built).toHaveLength(1)
    expect(built[0].key).toBe('breakfast')
    expect(built[0].items).toHaveLength(1)
  })

  it('maps goal strings onto the four bank tags', () => {
    expect(goalToTag('fat_loss')).toBe('cutting')
    expect(goalToTag('keto')).toBe('keto')
    expect(goalToTag('vegan')).toBe('vegan')
    expect(goalToTag('maintenance')).toBe('hypertrophy')
    expect(goalToTag(undefined)).toBe('hypertrophy')
  })

  it('keeps an unpublished template out of the public card flag', () => {
    expect(dietCardFromTemplate({ ...serverTemplate, published: false }).published).toBe(false)
    expect(dietDraftFromTemplate({ ...serverTemplate, published: false }).published).toBe(false)
    expect(dietTemplateFromDraft({ ...dietDraftFromTemplate(serverTemplate), published: false }).published).toBe(false)
  })
})

describe('public-program-bank coach records', () => {
  const dietRecord = {
    id: 'cbank_diet_1',
    kind: 'diet',
    title: 'رژیم مربی',
    subtitle: 'توضیح',
    payload: {
      badgeFa: 'حجم',
      tag: 'cutting',
      descriptionFa: 'پروتکل مربی',
      targetKcalAvg: 2100,
      proteinAvg: 170,
      carbsAvg: 180,
      fatAvg: 65,
      meals: { breakfast: [{ id: 'f1', name: 'پنیر', amount: '۵۰ گرم', kcal: 150, protein: 10, carbs: 2, fat: 11 }], lunch: [], dinner: [], snack: [] },
    },
  }

  it('maps a coach diet record into an assignable card with a plan', () => {
    const card = dietCardFromRecord(dietRecord)
    expect(card.isCustom).toBe(true)
    expect(card.nameFa).toBe('رژیم مربی')
    expect(card.tag).toBe('cutting')
    expect(card.generatePlan('مربی').weeklyDays[3].meals.breakfast[0].name).toBe('پنیر')
  })

  it('builds an edit draft that carries the record id', () => {
    const draft = dietDraftFromRecord(dietRecord)
    expect(draft.id).toBe('cbank_diet_1')
    expect(draft.title).toBe('رژیم مربی')
    expect(draft.meals.breakfast[0].name).toBe('پنیر')
    draft.meals.breakfast[0].name = 'تغییر'
    expect(dietRecord.payload.meals.breakfast[0].name).toBe('پنیر')
  })

  it('maps a coach supplement record and draft without leaking references', () => {
    const record = {
      id: 'cbank_sup_1',
      kind: 'supplement',
      title: 'استک مربی',
      subtitle: 'ترکیب',
      payload: { desc: 'ترکیب', target: 'ریکاوری', supplements: [{ name: 'گلوتامین', dosage: '۵ گرم', timing: 'بعد تمرین', method: 'با آب' }] },
    }
    const card = supplementCardFromRecord(record)
    expect(card.isCustom).toBe(true)
    expect(card.name).toBe('استک مربی')
    expect(card.supplements).toHaveLength(1)

    const draft = supplementDraftFromRecord(record)
    expect(draft.id).toBe('cbank_sup_1')
    draft.supplements[0].name = 'تغییر'
    expect(record.payload.supplements[0].name).toBe('گلوتامین')
  })
})

describe('public-program-bank supplement mapping', () => {
  const stack = {
    id: 'stack_1',
    name: 'استک عمومی',
    desc: 'ترکیب',
    target: 'حجم',
    author: 'ادمین تست',
    published: true,
    supplements: [{ name: 'کراتین', dosage: '۵ گرم', timing: 'بعد تمرین', method: 'با آب' }],
  }

  it('maps a server stack into a public card and back through a draft', () => {
    const card = supplementCardFromStack(stack)
    expect(card.isPublic).toBe(true)
    expect(card.author).toBe('ادمین تست')

    const draft = supplementDraftFromStack(stack)
    expect(draft.title).toBe('استک عمومی')
    const payload = supplementStackFromDraft(
      { ...draft, title: ' استک ویرایش‌شده ', supplements: [...draft.supplements, { name: '  ' }, { name: 'بتا آلانین', dosage: '۳ گرم' }] },
      stack
    )
    expect(payload.id).toBe('stack_1')
    expect(payload.name).toBe('استک ویرایش‌شده')
    expect(payload.supplements).toHaveLength(2)
    expect(payload.supplements[1]).toEqual({ name: 'بتا آلانین', dosage: '۳ گرم', timing: '', method: '' })
    expect(payload.published).toBe(true)
  })

  it('keeps draft status through the stack round-trip', () => {
    const draft = supplementDraftFromStack({ ...stack, published: false })
    expect(draft.published).toBe(false)
    expect(supplementStackFromDraft(draft).published).toBe(false)
    expect(supplementCardFromStack({ ...stack, published: false }).published).toBe(false)
  })
})

describe('offline fallbacks', () => {
  it('marks the shipped seeds as public admin content', () => {
    const diets = fallbackPublicDietItems()
    const stacks = fallbackPublicSupplementItems()
    expect(diets.length).toBeGreaterThan(0)
    expect(stacks.length).toBeGreaterThan(0)
    expect(diets.every(item => item.isPublic && item.author === 'ادمین بیوپاد')).toBe(true)
    expect(stacks.every(item => item.isPublic && item.author === 'ادمین بیوپاد')).toBe(true)
    expect(typeof diets[0].generatePlan).toBe('function')
  })
})