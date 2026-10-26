/**
 * Calorie Counter Favorites and Recents Cache Service
 * Persists user's frequent and starred food items locally
 */

const FAVORITES_KEY = 'delband_calorie_favorites'
const RECENTS_KEY = 'delband_calorie_recents'
const MAX_RECENTS = 25

export function getFavoriteFoods() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (err) {
    console.warn('[calorie-cache] Failed to read favorites:', err)
    return []
  }
}

export function isFoodFavorite(foodId) {
  if (!foodId) return false
  const favs = getFavoriteFoods()
  return favs.some(f => f.id === foodId || f.rawId === foodId)
}

export function toggleFavoriteFood(food) {
  if (!food?.id) return []
  try {
    const favs = getFavoriteFoods()
    const idx = favs.findIndex(f => f.id === food.id || (food.rawId && f.rawId === food.rawId))
    let updated
    if (idx >= 0) {
      updated = favs.filter((_, i) => i !== idx)
    } else {
      // Save compact representation
      const compact = {
        id: food.id,
        rawId: food.rawId,
        nameFa: food.nameFa,
        category: food.category,
        categoryFa: food.categoryFa,
        kcalPer100g: food.kcalPer100g,
        proteinPer100g: food.proteinPer100g,
        carbsPer100g: food.carbsPer100g,
        fatPer100g: food.fatPer100g,
        fiberPer100g: food.fiberPer100g,
        defaultUnit: food.defaultUnit,
        defaultAmount: food.defaultAmount,
        units: food.units,
        icon: food.icon,
        image: food.image,
      }
      updated = [compact, ...favs]
    }
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated))
    return updated
  } catch (err) {
    console.warn('[calorie-cache] Failed to toggle favorite:', err)
    return []
  }
}

export function getRecentFoods() {
  try {
    const raw = localStorage.getItem(RECENTS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (err) {
    console.warn('[calorie-cache] Failed to read recents:', err)
    return []
  }
}

export function addRecentFood(food) {
  if (!food?.id) return
  try {
    const recents = getRecentFoods()
    const filtered = recents.filter(f => f.id !== food.id && (!food.rawId || f.rawId !== food.rawId))
    const compact = {
      id: food.id,
      rawId: food.rawId,
      nameFa: food.nameFa,
      category: food.category,
      categoryFa: food.categoryFa,
      kcalPer100g: food.kcalPer100g,
      proteinPer100g: food.proteinPer100g,
      carbsPer100g: food.carbsPer100g,
      fatPer100g: food.fatPer100g,
      fiberPer100g: food.fiberPer100g,
      defaultUnit: food.defaultUnit,
      defaultAmount: food.defaultAmount,
      units: food.units,
      icon: food.icon,
      image: food.image,
      lastUsedAt: Date.now(),
    }
    const updated = [compact, ...filtered].slice(0, MAX_RECENTS)
    localStorage.setItem(RECENTS_KEY, JSON.stringify(updated))
  } catch (err) {
    console.warn('[calorie-cache] Failed to add recent:', err)
  }
}
