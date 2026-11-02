/* Searching the food table.
 *
 * Filters, thresholds, Persian-tolerant matching and the ranking the athlete mode asks for — the
 * judgement a calorie screen is built on, with no path, no file and no response object in it. It
 * takes the database parse.js built and hands back plain objects.
 */
import { loadCompleteFoodDatabase } from './csv-parse.js';

export function normalizePersian(str) {
  if (!str) return '';
  return String(str)
    .toLowerCase()
    .replace(/[‌​‎‏]/g, ' ')
    .replace(/[ي]/g, 'ی')
    .replace(/[ك]/g, 'ک')
    .replace(/[آأإ]/g, 'ا')
    .replace(/[ة]/g, 'ه')
    .replace(/[ً-ٟ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const CATEGORIES = [
  { id: 'all', labelFa: 'همه غذاها', icon: 'utensils' },
  { id: 'stews_rice', labelFa: 'خورش و پلو', icon: 'bowl-rice' },
  { id: 'traditional', labelFa: 'سنتی و آش', icon: 'pot-food' },
  { id: 'bread_grains', labelFa: 'نان و غلات', icon: 'wheat-awn' },
  { id: 'dairy_breakfast', labelFa: 'لبنیات و صبحانه', icon: 'cheese' },
  { id: 'fruits_salads', labelFa: 'میوه و سالاد', icon: 'leaf' },
  { id: 'fitness_protein', labelFa: 'پروتئین فیتنس', icon: 'dumbbell' },
  { id: 'fast_food', labelFa: 'فست‌فود', icon: 'burger' }
];

export function searchFoods({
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
  const { list } = loadCompleteFoodDatabase();
  const rawQ = (q || '').trim();
  const cat = (category || 'all').trim();

  let filtered = list;

  if (cat && cat !== 'all') {
    if (cat === 'fitness_protein') {
      filtered = filtered.filter(f => f.category === 'fitness_protein' || (f.proteinPer100g || 0) >= 12 || f.isHighProtein);
    } else {
      filtered = filtered.filter(f => f.category === cat);
    }
  }

  // Athletic High-Protein Filter
  if (onlyHighProtein) {
    filtered = filtered.filter(f => (f.proteinPer100g || 0) >= 12 || (f.percentEnergy || 0) >= 0.25 || f.isHighProtein);
  }

  // Minimum Protein threshold (e.g. 15g, 20g, 25g per 100g)
  if (minProtein > 0) {
    filtered = filtered.filter(f => (f.proteinPer100g || 0) >= minProtein);
  }

  // Fat restriction (e.g. lean foods during cutting)
  if (maxFat !== null && !isNaN(maxFat)) {
    filtered = filtered.filter(f => (f.fatPer100g || 0) <= maxFat);
  }

  // Carbohydrate restriction (e.g. low-carb or keto)
  if (maxCarbs !== null && !isNaN(maxCarbs)) {
    filtered = filtered.filter(f => (f.carbsPer100g || 0) <= maxCarbs);
  }

  // Minimum percentage of calories from protein (e.g. >= 0.5 for pure protein)
  if (minProteinRatio > 0) {
    filtered = filtered.filter(f => (f.percentEnergy || 0) >= minProteinRatio);
  }

  // Protein Source Filter ('animal', 'seafood', 'plant_vegan', 'dairy')
  if (proteinSource && proteinSource !== 'all') {
    filtered = filtered.filter(f => f.proteinSource === proteinSource);
  }

  if (rawQ) {
    const normQ = normalizePersian(rawQ);
    const tokens = normQ.split(' ').filter(Boolean);

    filtered = filtered.filter(f => {
      const normFa = f._normFa || (f._normFa = normalizePersian(f.nameFa));
      const normEn = f._normEn || (f._normEn = (f.nameEn || '').toLowerCase());

      const faMatch = tokens.every(t => normFa.includes(t));
      if (faMatch) return true;
      if (normEn && tokens.every(t => normEn.includes(t))) return true;
      return false;
    });
  }

  // Sorting
  if (sortBy === 'protein_desc') {
    filtered.sort((a, b) => (b.proteinPer100g || 0) - (a.proteinPer100g || 0));
  } else if (sortBy === 'protein_ratio_desc') {
    filtered.sort((a, b) => (b.percentEnergy || 0) - (a.percentEnergy || 0));
  } else if (sortBy === 'kcal_asc') {
    filtered.sort((a, b) => (a.kcalPer100g || 0) - (b.kcalPer100g || 0));
  } else if (rawQ) {
    const normQ = normalizePersian(rawQ);
    filtered.sort((a, b) => {
      const aStarts = (a._normFa && a._normFa.startsWith(normQ)) ? 1 : 0;
      const bStarts = (b._normFa && b._normFa.startsWith(normQ)) ? 1 : 0;
      if (aStarts !== bStarts) return bStarts - aStarts;

      const aImg = a.image ? 1 : 0;
      const bImg = b.image ? 1 : 0;
      return bImg - aImg;
    });
  } else if (onlyHighProtein || minProtein > 0) {
    // When athlete mode is on, rank highest protein first by default
    filtered.sort((a, b) => (b.proteinPer100g || 0) - (a.proteinPer100g || 0));
  }

  const total = filtered.length;
  const paginated = filtered.slice(offset, offset + limit);

  return {
    total,
    count: paginated.length,
    foods: paginated
  };
}

export function getFoodById(id) {
  if (!id) return null;
  const { map } = loadCompleteFoodDatabase();
  return map.get(id) || null;
}
