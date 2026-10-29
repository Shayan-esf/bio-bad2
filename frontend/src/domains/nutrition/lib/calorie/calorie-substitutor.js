/**
 * Smart Macro Equivalent Food Substitutor
 * Calculates exact substitute portions maintaining target protein while tracking calorie differential.
 */

import HIGH_PROTEIN_FOODS from '../../features/calories/high_protein_foods.json'
import { fetchFoods } from './calorie-api.js'

/**
 * Calculates equivalent portion of candidate food to match source food's protein.
 * @param {Object} sourceFood - Current item { nameFa, protein, kcal, grams, ... }
 * @param {Object} candidateFood - Food from high_protein_foods dataset
 * @returns {Object} substitute details with exact target grams, calories, delta
 */
export function calculatePortionMatch(sourceFood, candidateFood) {
  const sourceProtein = Number(sourceFood.protein || 0)
  const candidateProtein100g = Number(candidateFood.proteinPer100g || 0)
  if (candidateProtein100g <= 0 || sourceProtein <= 0) return null

  // targetGrams to reach equal protein
  const targetGrams = Math.round((sourceProtein / candidateProtein100g) * 100)
  if (targetGrams <= 0) return null

  const multiplier = targetGrams / 100
  const candidateKcal = Math.round((candidateFood.kcalPer100g || 0) * multiplier)
  const candidateCarbs = Math.round((candidateFood.carbsPer100g || 0) * multiplier * 10) / 10
  const candidateFat = Math.round((candidateFood.fatPer100g || 0) * multiplier * 10) / 10
  const candidateProtein = Math.round(candidateProtein100g * multiplier * 10) / 10

  const kcalDelta = candidateKcal - Math.round(sourceFood.kcal || 0)

  // Find best matching human-friendly unit
  let matchedUnit = null
  let matchedAmount = targetGrams
  if (Array.isArray(candidateFood.units) && candidateFood.units.length > 0) {
    // Prefer non-gram units if close enough
    const nonGramUnits = candidateFood.units.filter(u => u.id !== 'grams' && (u.gramEquivalent || 0) > 0)
    for (const u of nonGramUnits) {
      const equiv = u.gramEquivalent
      const count = targetGrams / equiv
      // Check if reasonably round (e.g. 1, 1.5, 2, 2.5, 3)
      const roundedHalf = Math.round(count * 2) / 2
      if (Math.abs(count - roundedHalf) <= 0.18 && roundedHalf > 0) {
        matchedUnit = u
        matchedAmount = roundedHalf
        break
      }
    }
  }

  return {
    food: candidateFood,
    targetGrams,
    matchedUnit,
    matchedAmount,
    protein: candidateProtein,
    kcal: candidateKcal,
    carbs: candidateCarbs,
    fat: candidateFat,
    kcalDelta,
    percentEnergy: candidateFood.percentEnergy || 0,
    proteinSource: candidateFood.proteinSource || 'other',
  }
}

/**
 * Get sorted list of substitutes for a food item across protein sources
 * @param {Object} sourceFood
 * @param {Object} options { candidates?: Array, sourceFilter?: string, maxResults?: number }
 */
export function getFoodSubstitutes(sourceFood, { candidates = null, sourceFilter = 'all', maxResults = 12 } = {}) {
  if (!sourceFood) return []

  const sourceProtein = Number(sourceFood.protein || 0)
  if (sourceProtein < 4) {
    // If food is not protein-centric, cannot reliably find protein-equivalent swap
    return []
  }

  const pool = Array.isArray(candidates) && candidates.length > 0 ? candidates : HIGH_PROTEIN_FOODS
  let filtered = pool.filter(f => f.id !== sourceFood.id && f.nameFa !== sourceFood.nameFa)

  if (sourceFilter && sourceFilter !== 'all') {
    filtered = filtered.filter(f => f.proteinSource === sourceFilter)
  }

  const results = []
  for (const candidate of filtered) {
    const match = calculatePortionMatch(sourceFood, candidate)
    if (match) {
      results.push(match)
    }
  }

  // Sort by smallest calorie difference first (closest macro equivalent)
  results.sort((a, b) => Math.abs(a.kcalDelta) - Math.abs(b.kcalDelta))

  return results.slice(0, maxResults)
}

/**
 * Async fetch substitutes leveraging full 15,000+ foods database
 */
export async function fetchFoodSubstitutes(sourceFood, { sourceFilter = 'all', maxResults = 14 } = {}) {
  if (!sourceFood) return []
  try {
    const res = await fetchFoods({
      onlyHighProtein: true,
      minProtein: 10,
      proteinSource: sourceFilter !== 'all' ? sourceFilter : 'all',
      sortBy: 'protein_desc',
      limit: 120
    })
    const candidates = res?.foods?.length ? res.foods : HIGH_PROTEIN_FOODS
    return getFoodSubstitutes(sourceFood, { candidates, sourceFilter, maxResults })
  } catch {
    return getFoodSubstitutes(sourceFood, { sourceFilter, maxResults })
  }
}

/**
 * Format substitute item into a human-readable Persian note string
 */
export function formatSubstituteNote(substitute) {
  if (!substitute) return ''
  const g = substitute.targetGrams
  const unitDesc = substitute.matchedUnit
    ? ` (${substitute.matchedAmount} ${substitute.matchedUnit.labelFa})`
    : ''
  const deltaStr = substitute.kcalDelta > 0
    ? `+${substitute.kcalDelta} کالری`
    : substitute.kcalDelta < 0
    ? `${substitute.kcalDelta} کالری`
    : 'کالری برابر'
  return `${substitute.food.nameFa}: ${g} گرم${unitDesc} [${deltaStr}]`
}
