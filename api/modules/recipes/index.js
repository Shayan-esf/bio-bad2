/* Indexed, memoized catalog loader and fast search/filter engine for Recipes.
 *
 * Performance characteristics:
 * - Catalog is parsed, nutrition-computed, and text-normalized ONCE per process.
 * - O(1) catalog lookup by id via Map.
 * - Precomputed ETag for HTTP 304 caching on public catalog reads.
 * - Lean list projection (summary cards) vs full detail projection (steps + batch totals).
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCompleteFoodDatabase } from '../calories/csv-parse.js';
import { normalizePersian } from '../calories/food-index.js';
import { computeRecipeNutrition } from './engine.js';
import { log } from '../../kernel/log.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CATALOG_FILE = path.join(__dirname, 'recipes-catalog.json');
const STEPS_FILE = path.join(__dirname, 'recipes-steps.json');

let cachedCatalog = null;

function buildSearchMeta(recipe) {
  const ingredientNames = (recipe.ingredients || []).map(i => i.nameFa || '').join(' ');
  const tagsText = (recipe.dietTags || []).join(' ');
  const normFa = normalizePersian(`${recipe.titleFa || ''} ${recipe.descriptionFa || ''} ${ingredientNames}`);
  const normEn = `${recipe.titleEn || ''} ${tagsText}`.toLowerCase();
  const totalMinutes = (Number(recipe.prepMinutes) || 0) + (Number(recipe.cookMinutes) || 0);
  const allergenSet = new Set((recipe.allergens || []).map(a => String(a).toLowerCase()));
  const tagSet = new Set((recipe.dietTags || []).map(t => String(t).toLowerCase()));
  return { normFa, normEn, totalMinutes, allergenSet, tagSet };
}

export function loadRecipeCatalog() {
  if (cachedCatalog) return cachedCatalog;

  const { map: foodMap } = loadCompleteFoodDatabase();
  const list = [];
  const byId = new Map();

  if (fs.existsSync(CATALOG_FILE)) {
    try {
      const rawText = fs.readFileSync(CATALOG_FILE, 'utf8');
      const stepsText = fs.existsSync(STEPS_FILE) ? fs.readFileSync(STEPS_FILE, 'utf8') : '';
      const stepsMap = stepsText ? JSON.parse(stepsText) : {};
      const rawItems = JSON.parse(rawText);
      const etag = `"rec-${crypto.createHash('sha1').update(rawText).update(stepsText).digest('hex').slice(0, 12)}"`;

      for (const raw of rawItems) {
        const stepsFa = Array.isArray(raw.stepsFa) && raw.stepsFa.length > 0
          ? raw.stepsFa
          : (Array.isArray(stepsMap[raw.id]) ? stepsMap[raw.id] : []);
        const computed = computeRecipeNutrition({ ...raw, stepsFa, owner: 'catalog' }, foodMap);
        const meta = buildSearchMeta(computed);
        const indexed = { ...computed, _meta: meta };
        list.push(indexed);
        byId.set(indexed.id, indexed);
      }

      cachedCatalog = { list, byId, etag };
      return cachedCatalog;
    } catch (err) {
      log.error('[recipes-index] Failed to load recipes-catalog.json:', err);
    }
  }

  cachedCatalog = { list: [], byId: new Map(), etag: '"rec-empty"' };
  return cachedCatalog;
}

/** Strip internal `_meta` and return a lightweight summary card for list endpoints. */
export function toRecipeSummary(recipe, favoriteIds = null) {
  const { _meta, stepsFa, nutrition, ...rest } = recipe;
  return {
    ...rest,
    totalMinutes: _meta ? _meta.totalMinutes : (Number(recipe.prepMinutes) || 0) + (Number(recipe.cookMinutes) || 0),
    hasSteps: Array.isArray(stepsFa) && stepsFa.length > 0,
    isFavorite: favoriteIds ? favoriteIds.has(recipe.id) : false,
    perServing: nutrition.perServing,
    per100g: nutrition.per100g
  };
}

/** Strip internal `_meta` and return the complete recipe payload (including steps & batch totals). */
export function toRecipeDetail(recipe, favoriteIds = null) {
  const { _meta, ...rest } = recipe;
  return {
    ...rest,
    totalMinutes: _meta ? _meta.totalMinutes : (Number(recipe.prepMinutes) || 0) + (Number(recipe.cookMinutes) || 0),
    hasSteps: Array.isArray(recipe.stepsFa) && recipe.stepsFa.length > 0,
    isFavorite: favoriteIds ? favoriteIds.has(recipe.id) : false
  };
}

export function attachSearchMeta(computedRecipe) {
  return { ...computedRecipe, _meta: buildSearchMeta(computedRecipe) };
}

export function getRecipeById(id, userRecipes = []) {
  const key = String(id || '').trim();
  if (!key) return null;
  const catalog = loadRecipeCatalog();
  const catHit = catalog.byId.get(key);
  if (catHit) return catHit;
  for (const r of userRecipes) {
    if (r.id === key) return r._meta ? r : attachSearchMeta(r);
  }
  return null;
}

export function searchRecipes(
  {
    q = '',
    category = 'all',
    subcatFa = '',
    dietTag = '',
    hasSteps = false,
    favoritesOnly = false,
    maxMinutes = null,
    maxKcal = null,
    minProtein = 0,
    excludeAllergens = [],
    includeIngredients = [],
    scope = 'all',
    sortBy = '',
    limit = 50,
    offset = 0
  } = {},
  userRecipes = [],
  favoriteIds = null
) {
  const catalog = loadRecipeCatalog();

  let pool;
  if (scope === 'mine') {
    pool = userRecipes.map(r => (r._meta ? r : attachSearchMeta(r)));
  } else if (scope === 'catalog') {
    pool = catalog.list;
  } else {
    const wrappedUser = userRecipes.map(r => (r._meta ? r : attachSearchMeta(r)));
    pool = wrappedUser.length > 0 ? [...wrappedUser, ...catalog.list] : catalog.list;
  }

  let filtered = pool;

  if (favoritesOnly) {
    filtered = favoriteIds && favoriteIds.size > 0
      ? filtered.filter(r => favoriteIds.has(r.id))
      : [];
  }

  if (hasSteps) {
    filtered = filtered.filter(r => Array.isArray(r.stepsFa) && r.stepsFa.length > 0);
  }

  if (category && category !== 'all') {
    filtered = filtered.filter(r => r.category === category);
  }

  if (subcatFa) {
    const normSub = normalizePersian(subcatFa);
    filtered = filtered.filter(r => r.subcatFa && normalizePersian(r.subcatFa).includes(normSub));
  }

  if (dietTag) {
    const tagLower = String(dietTag).trim().toLowerCase();
    filtered = filtered.filter(r => r._meta.tagSet.has(tagLower));
  }

  if (maxMinutes != null && Number.isFinite(maxMinutes) && maxMinutes > 0) {
    filtered = filtered.filter(r => r._meta.totalMinutes <= maxMinutes);
  }

  if (maxKcal != null && Number.isFinite(maxKcal) && maxKcal > 0) {
    filtered = filtered.filter(r => (r.nutrition.perServing.kcal || 0) <= maxKcal);
  }

  if (minProtein > 0) {
    filtered = filtered.filter(r => (r.nutrition.perServing.protein || 0) >= minProtein);
  }

  if (Array.isArray(excludeAllergens) && excludeAllergens.length > 0) {
    const excluded = excludeAllergens.map(a => String(a).trim().toLowerCase()).filter(Boolean);
    if (excluded.length > 0) {
      filtered = filtered.filter(r => excluded.every(a => !r._meta.allergenSet.has(a)));
    }
  }

  if (Array.isArray(includeIngredients) && includeIngredients.length > 0) {
    const reqTokens = includeIngredients.map(t => normalizePersian(t)).filter(Boolean);
    if (reqTokens.length > 0) {
      filtered = filtered.filter(r => reqTokens.every(tok => r._meta.normFa.includes(tok)));
    }
  }

  const rawQ = (q || '').trim();
  if (rawQ) {
    const normQ = normalizePersian(rawQ);
    const tokens = normQ.split(' ').filter(Boolean);
    filtered = filtered.filter(r => {
      if (tokens.every(t => r._meta.normFa.includes(t))) return true;
      if (tokens.every(t => r._meta.normEn.includes(t))) return true;
      return false;
    });
  }

  // Copy before sorting so cached catalog array is never mutated
  const sorted = filtered === pool ? [...filtered] : filtered;
  if (sortBy === 'protein_desc') {
    sorted.sort((a, b) => (b.nutrition.perServing.protein || 0) - (a.nutrition.perServing.protein || 0));
  } else if (sortBy === 'kcal_asc') {
    sorted.sort((a, b) => (a.nutrition.perServing.kcal || 0) - (b.nutrition.perServing.kcal || 0));
  } else if (sortBy === 'time_asc') {
    sorted.sort((a, b) => a._meta.totalMinutes - b._meta.totalMinutes);
  } else if (sortBy === 'protein_density_desc') {
    sorted.sort((a, b) => (b.proteinEnergyRatio || 0) - (a.proteinEnergyRatio || 0));
  } else if (rawQ) {
    const normQ = normalizePersian(rawQ);
    sorted.sort((a, b) => {
      const aStarts = normalizePersian(a.titleFa).startsWith(normQ) ? 1 : 0;
      const bStarts = normalizePersian(b.titleFa).startsWith(normQ) ? 1 : 0;
      return bStarts - aStarts;
    });
  }

  const total = sorted.length;
  const page = sorted.slice(offset, offset + limit).map(r => toRecipeSummary(r, favoriteIds));

  return {
    total,
    count: page.length,
    etag: scope === 'catalog' || (userRecipes.length === 0 && (!favoriteIds || favoriteIds.size === 0)) ? catalog.etag : null,
    recipes: page
  };
}
