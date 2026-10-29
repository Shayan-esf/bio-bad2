/**
 * Smart Meal Macro Auto-Balancer
 * Solves two-variable meal composition for exact target protein & calories
 */

import HIGH_PROTEIN_FOODS from '../../features/calories/high_protein_foods.json'

// Wholesome carb & staple foods to pair with high-protein staples
const CARBO_STAPLES = [
  {
    id: 'carb_jasmine_rice',
    nameFa: 'برنج سفید پخته (کته کم‌روغن)',
    kcalPer100g: 130,
    proteinPer100g: 2.7,
    carbsPer100g: 28.2,
    fatPer100g: 0.3,
    icon: '🍚',
    category: 'stews_rice'
  },
  {
    id: 'carb_brown_rice',
    nameFa: 'برنج قهوه‌ای پخته',
    kcalPer100g: 111,
    proteinPer100g: 2.6,
    carbsPer100g: 23.0,
    fatPer100g: 0.9,
    icon: '🍚',
    category: 'stews_rice'
  },
  {
    id: 'carb_potato_boiled',
    nameFa: 'سیب‌زمینی آب‌پز یا تنوری',
    kcalPer100g: 87,
    proteinPer100g: 1.9,
    carbsPer100g: 20.1,
    fatPer100g: 0.1,
    icon: '🥔',
    category: 'bread_grains'
  },
  {
    id: 'carb_oats',
    nameFa: 'جو دو سر پرک (خام)',
    kcalPer100g: 389,
    proteinPer100g: 14.6,
    carbsPer100g: 67.4,
    fatPer100g: 6.4,
    icon: '🥣',
    category: 'bread_grains'
  },
  {
    id: 'carb_sangak',
    nameFa: 'نان سنگک برشته',
    kcalPer100g: 250,
    proteinPer100g: 9.0,
    carbsPer100g: 50.0,
    fatPer100g: 1.5,
    icon: '🥖',
    category: 'bread_grains'
  }
]

/**
 * Solve linear system for 2 foods:
 * g1 * p1 + g2 * p2 = targetProtein
 * g1 * k1 + g2 * k2 = targetKcal
 */
function solvePortions(food1, food2, targetProtein, targetKcal) {
  const p1 = (food1.proteinPer100g || 0) / 100
  const k1 = (food1.kcalPer100g || 0) / 100
  const p2 = (food2.proteinPer100g || 0) / 100
  const k2 = (food2.kcalPer100g || 0) / 100

  // Determinant: p1 * k2 - p2 * k1
  const det = p1 * k2 - p2 * k1
  if (Math.abs(det) < 0.0001) return null // parallel or identical ratio

  const g1 = (targetProtein * k2 - p2 * targetKcal) / det
  const g2 = (p1 * targetKcal - targetProtein * k1) / det

  if (g1 < 25 || g2 < 20) return null // impractical tiny or negative portions
  if (g1 > 600 || g2 > 600) return null // unrealistic huge portions

  const finalG1 = Math.round(g1 / 5) * 5
  const finalG2 = Math.round(g2 / 5) * 5

  const actualProtein = Math.round((finalG1 * p1 + finalG2 * p2) * 10) / 10
  const actualKcal = Math.round(finalG1 * k1 + finalG2 * k2)

  return {
    food1: {
      ...food1,
      grams: finalG1,
      protein: Math.round(finalG1 * p1 * 10) / 10,
      kcal: Math.round(finalG1 * k1),
      carbs: Math.round((finalG1 * ((food1.carbsPer100g || 0) / 100)) * 10) / 10,
      fat: Math.round((finalG1 * ((food1.fatPer100g || 0) / 100)) * 10) / 10,
    },
    food2: {
      ...food2,
      grams: finalG2,
      protein: Math.round(finalG2 * p2 * 10) / 10,
      kcal: Math.round(finalG2 * k2),
      carbs: Math.round((finalG2 * ((food2.carbsPer100g || 0) / 100)) * 10) / 10,
      fat: Math.round((finalG2 * ((food2.fatPer100g || 0) / 100)) * 10) / 10,
    },
    actualProtein,
    actualKcal,
    proteinDiff: Math.round(actualProtein - targetProtein),
    kcalDiff: Math.round(actualKcal - targetKcal),
    score: Math.abs(actualProtein - targetProtein) * 2 + Math.abs(actualKcal - targetKcal) * 0.1
  }
}

/**
 * Auto balance a meal based on target protein and target calories
 * @param {Object} params
 * @param {number} params.targetProtein
 * @param {number} params.targetKcal
 * @param {string} params.strategy 'lean_cut' | 'clean_bulk' | 'plant_powered' | 'keto'
 * @param {Array} params.customProteinCandidates
 * @param {Array} params.customCarbCandidates
 */
export function autoBalanceMeal({
  targetProtein = 40,
  targetKcal = 500,
  strategy = 'clean_bulk',
  customProteinCandidates = null,
  customCarbCandidates = null
} = {}) {
  const proteinsPool = Array.isArray(customProteinCandidates) && customProteinCandidates.length > 0
    ? customProteinCandidates
    : HIGH_PROTEIN_FOODS

  const carbsPool = Array.isArray(customCarbCandidates) && customCarbCandidates.length > 0
    ? customCarbCandidates
    : CARBO_STAPLES

  let proteinCandidates = []
  let carbCandidates = []

  if (strategy === 'lean_cut') {
    proteinCandidates = proteinsPool.filter(f => (f.percentEnergy || 0) >= 0.55 || (f.proteinPer100g || 0) >= 20)
    carbCandidates = carbsPool.filter(c => c.id === 'carb_potato_boiled' || c.id === 'carb_brown_rice' || (c.fatPer100g || 0) <= 2)
  } else if (strategy === 'plant_powered') {
    proteinCandidates = proteinsPool.filter(f => f.dietType === 'vegan' || f.proteinSource === 'plant_vegan')
    carbCandidates = carbsPool.filter(c => c.id === 'carb_oats' || c.id === 'carb_brown_rice' || (c.fiberPer100g || 0) >= 2)
  } else if (strategy === 'keto') {
    proteinCandidates = proteinsPool.filter(f => (f.carbsPer100g || 0) <= 3)
    // In keto, second item is high fat / high protein dairy or nuts
    carbCandidates = proteinsPool.filter(f => f.id === 'hp_parmesan' || f.id === 'hp_peanuts' || f.id === 'hp_almonds' || (f.fatPer100g || 0) >= 15)
  } else {
    // clean_bulk
    proteinCandidates = proteinsPool.filter(f => (f.proteinPer100g || 0) >= 16)
    carbCandidates = carbsPool
  }

  const combinations = []
  for (const pFood of proteinCandidates) {
    for (const cFood of carbCandidates) {
      if (pFood.id === cFood.id) continue
      const solution = solvePortions(pFood, cFood, targetProtein, targetKcal)
      if (solution) {
        combinations.push(solution)
      }
    }
  }

  combinations.sort((a, b) => a.score - b.score)

  return combinations.slice(0, 5)
}
