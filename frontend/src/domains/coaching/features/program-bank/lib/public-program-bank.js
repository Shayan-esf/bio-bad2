/* The public bank's shared contract: server records (admin-published diet templates and
 * supplement stacks), the coach's own bank records, and the shipped seed fallbacks all map into
 * the same card shapes the bank tabs already render and the assign flow already consumes.
 * generatePlan is attached here at read time — a function can never ride a persisted payload. */

import { SPORTS_DIET_PRESETS, buildWeeklyPlan } from '@domains/nutrition/lib/diet/sports-diet-presets.js'
import { SUPPLEMENT_STACKS } from '@domains/nutrition/lib/supplements/supplement-catalog.js'

export const DIET_MEAL_SLOTS = [
  { id: 'breakfast', label: 'صبحانه' },
  { id: 'lunch', label: 'ناهار' },
  { id: 'dinner', label: 'شام' },
  { id: 'snack', label: 'میان‌وعده' },
]

export const DIET_GOAL_TAGS = [
  { id: 'hypertrophy', label: 'حجم خشک' },
  { id: 'cutting', label: 'کات و چربی‌سوزی' },
  { id: 'vegan', label: 'گیاهی' },
  { id: 'keto', label: 'کتوژنیک' },
]

const num = value => Number(value) || 0
const clone = value => JSON.parse(JSON.stringify(value ?? null))

export function goalToTag(goal) {
  const g = String(goal || '').toLowerCase()
  if (g.includes('cut') || g.includes('fat') || g.includes('shred')) return 'cutting'
  if (g.includes('keto')) return 'keto'
  if (g.includes('vegan') || g.includes('plant')) return 'vegan'
  return 'hypertrophy'
}

export const emptyDietMeals = () => ({ breakfast: [], lunch: [], dinner: [], snack: [] })

/* Server templates slot meals as breakfast/snack1/lunch/snack2/dinner; the bank's preview and
 * plan builder speak the four-slot shape. Anything unrecognized lands in snack rather than vanish. */
export function normalizeTemplateMeals(meals) {
  const slots = emptyDietMeals()
  for (const meal of Array.isArray(meals) ? meals : []) {
    const key = String(meal?.key || '').toLowerCase()
    const slot = key.startsWith('snack') ? 'snack' : slots[key] ? key : 'snack'
    for (const item of Array.isArray(meal?.items) ? meal.items : []) {
      if (!item?.name) continue
      slots[slot].push({
        id: item.id || `food_${slot}_${slots[slot].length}`,
        name: String(item.name),
        amount: String(item.amount || ''),
        kcal: num(item.kcal),
        protein: num(item.protein),
        carbs: num(item.carbs),
        fat: num(item.fat),
      })
    }
  }
  return slots
}

export function dietMealsToTemplateMeals(meals) {
  return DIET_MEAL_SLOTS
    .map(slot => ({
      id: `slot_${slot.id}`,
      key: slot.id,
      label: slot.label,
      items: (meals?.[slot.id] || []).filter(item => item?.name?.trim()),
    }))
    .filter(meal => meal.items.length > 0)
}

const withDietPlan = card => ({
  ...card,
  generatePlan: (coachName = 'مربی بیوپاد') =>
    buildWeeklyPlan({
      title: card.nameFa,
      coachName,
      baseKcal: card.targetKcalAvg,
      baseProtein: card.proteinAvg,
      baseCarbs: card.carbsAvg,
      baseFat: card.fatAvg,
      dailyMealsFactory: () => ({
        meals: clone(card.meals || emptyDietMeals()),
        coachNotes: card.descriptionFa || '',
      }),
    }),
})

/* ---- diet: server template <-> card <-> designer draft ---- */

export function dietCardFromTemplate(template) {
  return withDietPlan({
    id: template.id,
    nameFa: template.title || 'رژیم عمومی',
    badgeFa: template.goalLabel || 'رژیم عمومی',
    tag: goalToTag(template.goal),
    tags: [template.levelLabel, template.goalLabel].filter(Boolean),
    descriptionFa: template.generalNotes || template.goalLabel || '',
    targetKcalAvg: num(template.targetCalories),
    proteinAvg: num(template.proteinGrams),
    carbsAvg: num(template.carbsGrams),
    fatAvg: num(template.fatsGrams),
    meals: normalizeTemplateMeals(template.meals),
    isPublic: true,
    author: template.author || 'ادمین بیوپاد',
    published: template.published !== false,
  })
}

export function dietDraftFromTemplate(template) {
  return {
    id: template.id,
    title: template.title || '',
    badgeFa: template.goalLabel || '',
    tag: goalToTag(template.goal),
    descriptionFa: template.generalNotes || '',
    targetKcalAvg: num(template.targetCalories),
    proteinAvg: num(template.proteinGrams),
    carbsAvg: num(template.carbsGrams),
    fatAvg: num(template.fatsGrams),
    meals: normalizeTemplateMeals(template.meals),
    published: template.published !== false,
  }
}

export function dietTemplateFromDraft(draft, existing = null) {
  return {
    ...(existing || {}),
    ...(draft.id ? { id: draft.id } : {}),
    title: draft.title.trim(),
    goal: draft.tag,
    goalLabel: draft.badgeFa.trim() || DIET_GOAL_TAGS.find(t => t.id === draft.tag)?.label || 'رژیم عمومی',
    level: existing?.level || 'intermediate',
    levelLabel: existing?.levelLabel || 'سطح متوسط',
    targetCalories: num(draft.targetKcalAvg),
    proteinGrams: num(draft.proteinAvg),
    carbsGrams: num(draft.carbsAvg),
    fatsGrams: num(draft.fatAvg),
    generalNotes: draft.descriptionFa.trim(),
    meals: dietMealsToTemplateMeals(draft.meals),
    published: draft.published !== false,
  }
}

/* ---- diet: coach bank record ---- */

export function dietCardFromRecord(record) {
  const p = record.payload || {}
  return withDietPlan({
    id: record.id,
    nameFa: record.title,
    badgeFa: p.badgeFa || 'اختصاصی مربی',
    tag: p.tag || 'hypertrophy',
    tags: Array.isArray(p.tags) ? p.tags : [],
    descriptionFa: p.descriptionFa || record.subtitle || 'الگوی رژیم سفارشی مربی',
    targetKcalAvg: num(p.targetKcalAvg),
    proteinAvg: num(p.proteinAvg),
    carbsAvg: num(p.carbsAvg),
    fatAvg: num(p.fatAvg),
    meals: p.meals || emptyDietMeals(),
    isCustom: true,
  })
}

export function dietDraftFromRecord(record) {
  const p = record.payload || {}
  return {
    id: record.id,
    title: record.title || '',
    badgeFa: p.badgeFa || '',
    tag: p.tag || 'hypertrophy',
    descriptionFa: p.descriptionFa || record.subtitle || '',
    targetKcalAvg: num(p.targetKcalAvg),
    proteinAvg: num(p.proteinAvg),
    carbsAvg: num(p.carbsAvg),
    fatAvg: num(p.fatAvg),
    meals: clone(p.meals || emptyDietMeals()),
  }
}

/* ---- supplement stacks ---- */

export function supplementCardFromStack(stack) {
  return {
    ...stack,
    supplements: Array.isArray(stack.supplements) ? stack.supplements : [],
    isPublic: true,
    author: stack.author || 'ادمین بیوپاد',
    published: stack.published !== false,
  }
}

export function supplementDraftFromStack(stack) {
  return {
    id: stack.id,
    title: stack.name || '',
    desc: stack.desc || '',
    target: stack.target || '',
    supplements: clone(stack.supplements || []),
    published: stack.published !== false,
  }
}

export function supplementStackFromDraft(draft, existing = null) {
  return {
    ...(existing || {}),
    ...(draft.id ? { id: draft.id } : {}),
    name: draft.title.trim(),
    desc: draft.desc.trim(),
    target: draft.target.trim(),
    supplements: (draft.supplements || [])
      .filter(s => s?.name?.trim())
      .map(s => ({
        name: s.name.trim(),
        dosage: (s.dosage || '').trim(),
        timing: (s.timing || '').trim(),
        method: (s.method || '').trim(),
      })),
    published: draft.published !== false,
  }
}

export function supplementCardFromRecord(record) {
  const p = record.payload || {}
  return {
    id: record.id,
    name: record.title,
    desc: p.desc || record.subtitle || '',
    target: p.target || 'استک سفارشی مربی',
    supplements: Array.isArray(p.supplements) ? p.supplements : [],
    isCustom: true,
  }
}

export function supplementDraftFromRecord(record) {
  const p = record.payload || {}
  return {
    id: record.id,
    title: record.title || '',
    desc: p.desc || record.subtitle || '',
    target: p.target || '',
    supplements: clone(p.supplements || []),
  }
}

/* ---- shipped seeds: the public bank when the server cannot be reached ---- */

export function fallbackPublicDietItems() {
  return SPORTS_DIET_PRESETS.map(preset => ({
    ...preset,
    isPublic: true,
    author: 'ادمین بیوپاد',
    published: true,
  }))
}

export function fallbackPublicSupplementItems() {
  return SUPPLEMENT_STACKS.map(stack => ({
    ...stack,
    isPublic: true,
    author: 'ادمین بیوپاد',
    published: true,
  }))
}