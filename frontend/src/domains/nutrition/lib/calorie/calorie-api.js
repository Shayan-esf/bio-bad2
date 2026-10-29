/**
 * Frontend API client for Calorie Counter Food Database (/api/calorie/*)
 * Sourced from FigFit & Delband Databases with local fallback
 */

import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import { appBase } from '@shared/api/app-base.js'

// Where this copy of the app is served from, e.g. '' at the site root or '/gym' under a subpath
// (shared/api/app-base.js). A bare '/api/...' reached the reverse proxy's own root instead of the
// app's API, so every calorie call 404'd on a subpath deployment.
const base = () => appBase().replace(/\/$/, '')

let memCache = null

export function normalizePersian(str) {
  if (!str) return ''
  return String(str)
    .toLowerCase()
    .replace(/[‌​‎‏]/g, ' ')
    .replace(/[ي]/g, 'ی')
    .replace(/[ك]/g, 'ک')
    .replace(/[آأإ]/g, 'ا')
    .replace(/[ة]/g, 'ه')
    .replace(/[ً-ٟ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Fetch foods list from backend with search, category, athletic filters and pagination
 */
export async function fetchFoods({
  q = '',
  category = 'all',
  onlyHighProtein = false,
  minProtein = 0,
  maxFat = null,
  maxCarbs = null,
  minProteinRatio = 0,
  proteinSource = 'all',
  sortBy = '',
  limit = 100,
  offset = 0
} = {}) {
  try {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (category && category !== 'all') params.set('category', category)
    if (onlyHighProtein) params.set('onlyHighProtein', 'true')
    if (minProtein > 0) params.set('minProtein', String(minProtein))
    if (maxFat !== null && !isNaN(maxFat)) params.set('maxFat', String(maxFat))
    if (maxCarbs !== null && !isNaN(maxCarbs)) params.set('maxCarbs', String(maxCarbs))
    if (minProteinRatio > 0) params.set('minProteinRatio', String(minProteinRatio))
    if (proteinSource && proteinSource !== 'all') params.set('proteinSource', proteinSource)
    if (sortBy) params.set('sortBy', sortBy)
    if (limit) params.set('limit', String(limit))
    if (offset) params.set('offset', String(offset))

    const url = `${base()}/api/calorie/foods?${params.toString()}`
    const res = await fetch(url, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    })

    if (res.ok) {
      const data = await res.json()
      if (data.ok && Array.isArray(data.foods)) {
        if (!q && (!category || category === 'all') && !onlyHighProtein && offset === 0) {
          memCache = data.foods
        }
        return {
          ok: true,
          foods: data.foods,
          total: data.total || data.foods.length,
          fromApi: true,
        }
      }
    }
  } catch (err) {
    console.warn('[calorie-api] fetchFoods failed, using local fallback:', err.message)
  }

  // Fallback to local database
  let list = memCache || FOOD_DATABASE
  if (category && category !== 'all') {
    if (category === 'fitness_protein') {
      list = list.filter(f => f.category === 'fitness_protein' || (f.proteinPer100g || 0) >= 12 || f.isHighProtein)
    } else {
      list = list.filter(f => f.category === category)
    }
  }
  if (onlyHighProtein) {
    list = list.filter(f => (f.proteinPer100g || 0) >= 12 || (f.percentEnergy || 0) >= 0.25 || f.isHighProtein)
  }
  if (minProtein > 0) {
    list = list.filter(f => (f.proteinPer100g || 0) >= minProtein)
  }
  if (maxFat !== null && !isNaN(maxFat)) {
    list = list.filter(f => (f.fatPer100g || 0) <= maxFat)
  }
  if (maxCarbs !== null && !isNaN(maxCarbs)) {
    list = list.filter(f => (f.carbsPer100g || 0) <= maxCarbs)
  }
  if (minProteinRatio > 0) {
    list = list.filter(f => (f.percentEnergy || 0) >= minProteinRatio)
  }
  if (proteinSource && proteinSource !== 'all') {
    list = list.filter(f => f.proteinSource === proteinSource)
  }
  if (q) {
    const normQ = normalizePersian(q)
    const tokens = normQ.split(' ').filter(Boolean)
    list = list.filter(f => {
      const normFa = normalizePersian(f.nameFa)
      const normEn = (f.nameEn || '').toLowerCase()
      const matchFa = tokens.every(t => normFa.includes(t))
      if (matchFa) return true
      if (normEn && tokens.every(t => normEn.includes(t))) return true
      return false
    })
  }

  if (sortBy === 'protein_desc') {
    list.sort((a, b) => (b.proteinPer100g || 0) - (a.proteinPer100g || 0))
  } else if (sortBy === 'protein_ratio_desc') {
    list.sort((a, b) => (b.percentEnergy || 0) - (a.percentEnergy || 0))
  } else if (onlyHighProtein || minProtein > 0) {
    list.sort((a, b) => (b.proteinPer100g || 0) - (a.proteinPer100g || 0))
  }

  const paginated = list.slice(offset, offset + limit)
  return {
    ok: true,
    foods: paginated,
    total: list.length,
    fromApi: false,
  }
}

/**
 * Fetch a single food item by ID
 */
export async function fetchFoodById(foodId) {
  if (!foodId) return { ok: false, error: 'شناسه غذا الزامی است' }

  try {
    const res = await fetch(`${base()}/api/calorie/foods/${encodeURIComponent(foodId)}`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    })
    if (res.ok) {
      const data = await res.json()
      if (data.ok && data.food) {
        return { ok: true, food: data.food }
      }
    }
  } catch (err) {
    console.warn('[calorie-api] fetchFoodById failed, checking local:', err.message)
  }

  const local = (memCache || FOOD_DATABASE).find(f => f.id === foodId)
  if (local) {
    return { ok: true, food: local }
  }

  return { ok: false, error: 'غذا یافت نشد' }
}

/**
 * Fetch food categories list
 */
export async function fetchFoodCategories() {
  try {
    const res = await fetch(`${base()}/api/calorie/categories`)
    if (res.ok) {
      const data = await res.json()
      if (data.ok && Array.isArray(data.categories)) {
        return { ok: true, categories: data.categories }
      }
    }
  } catch (err) {
    console.warn('[calorie-api] fetchFoodCategories failed:', err.message)
  }

  return {
    ok: true,
    categories: [
      { id: 'all', labelFa: 'همه غذاها', icon: 'utensils' },
      { id: 'stews_rice', labelFa: 'خورش و پلو', icon: 'bowl-rice' },
      { id: 'traditional', labelFa: 'سنتی و آش', icon: 'pot-food' },
      { id: 'bread_grains', labelFa: 'نان و غلات', icon: 'wheat-awn' },
      { id: 'dairy_breakfast', labelFa: 'لبنیات و صبحانه', icon: 'cheese' },
      { id: 'fruits_salads', labelFa: 'میوه و سالاد', icon: 'leaf' },
      { id: 'fitness_protein', labelFa: 'پروتئین فیتنس', icon: 'dumbbell' },
      { id: 'fast_food', labelFa: 'فست‌فود', icon: 'burger' },
    ]
  }
}
